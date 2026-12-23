package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"maps"
	"math"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"text/tabwriter"
	"time"

	"rungine/internal/chess"
	"rungine/internal/pgn"
	"rungine/internal/tournament"
)

const (
	pgnName     = "games.pgn"
	summaryName = "summary.txt"
)

// report rebuilds games.pgn from the database in game order, re-reads it,
// and prints and saves the summary.
func (s *session) report(total, played int, wall time.Duration) error {
	ctx := context.Background()
	games, err := s.db.ListGames(ctx, tournamentID)
	if err != nil {
		return err
	}
	var book strings.Builder
	var outcomes []tournament.GameOutcome
	for i, g := range games {
		if i > 0 {
			book.WriteByte('\n')
		}
		book.WriteString(g.PGN)
		var po tournament.PersistedOutcome
		if err := json.Unmarshal(g.Detail, &po); err != nil {
			return fmt.Errorf("decode game %d: %w", g.GameNumber, err)
		}
		outcomes = append(outcomes, tournament.FromPersistedOutcome(po))
	}
	path := filepath.Join(s.out, pgnName)
	if err := writeAtomic(path, book.String()); err != nil {
		return err
	}
	var summary strings.Builder
	summary.WriteString(summarize(s.spec.Config, outcomes, total))
	verifyErr := verifyPGN(path, total, &summary)
	if err := writeAtomic(filepath.Join(s.out, summaryName), summary.String()); err != nil {
		return err
	}
	io.WriteString(s.stdout, summary.String())
	if played > 0 {
		fmt.Fprintf(s.stdout, "This session: %d games in %s, %.0f games per hour\n",
			played, wall.Round(time.Second), float64(played)/wall.Hours())
	}
	status, message := "finished", ""
	if len(games) < total {
		verifyErr = errors.Join(verifyErr, fmt.Errorf("%d of %d games did not finish; try: tourney resume --out %s", total-len(games), total, s.out))
	}
	if verifyErr != nil {
		status, message = "error", verifyErr.Error()
	}
	now := time.Now().UnixMilli()
	return errors.Join(verifyErr, s.db.UpdateTournamentStatus(ctx, tournamentID, status, message, &now, nil))
}

func writeAtomic(path, content string) error {
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, []byte(content), 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

type record struct{ wins, draws, losses int }

func summarize(cfg Config, outcomes []tournament.GameOutcome, total int) string {
	var b strings.Builder
	order := make([]string, len(cfg.Engines))
	for i, e := range cfg.Engines {
		order[i] = e.Name
	}
	totals := map[string]*record{}
	for _, name := range order {
		totals[name] = &record{}
	}
	endings, forfeits := map[string]int{}, map[string]int{}
	for _, o := range outcomes {
		white, black := totals[o.Pairing.White.Name], totals[o.Pairing.Black.Name]
		switch o.Result.Outcome {
		case chess.WhiteWins:
			white.wins++
			black.losses++
		case chess.BlackWins:
			black.wins++
			white.losses++
		case chess.Drawn:
			white.draws++
			black.draws++
		}
		endings[string(o.Result.Reason)]++
		if o.Result.Fault != "" {
			forfeits[o.Result.Loser]++
		}
	}

	fmt.Fprintf(&b, "%s: %s, %d of %d games\n\n", cfg.Event, cfg.Format, len(outcomes), total)
	w := tabwriter.NewWriter(&b, 0, 0, 2, ' ', 0)
	fmt.Fprintf(w, "Entrant\tLimit\tGames\tW\tD\tL\tPoints\tScore\tvs first W/D/L\tElo vs first\t95%% interval\n")
	relative := map[string]tournament.EntrantElo{}
	for _, e := range tournament.EloAgainstFirst(outcomes, order) {
		relative[e.Name] = e
	}
	for i, e := range cfg.Engines {
		r := totals[e.Name]
		games := r.wins + r.draws + r.losses
		points := float64(r.wins) + float64(r.draws)/2
		score := "-"
		if games > 0 {
			score = fmt.Sprintf("%.1f%%", 100*points/float64(games))
		}
		versus, elo, interval := "-", "0 (reference)", "-"
		if i > 0 {
			rel := relative[e.Name]
			versus = fmt.Sprintf("%d/%d/%d", rel.Wins, rel.Draws, rel.Losses)
			elo, interval = formatElo(rel)
		}
		fmt.Fprintf(w, "%s\t%s\t%d\t%d\t%d\t%d\t%.1f\t%s\t%s\t%s\t%s\n",
			e.Name, limitText(cfg, e), games, r.wins, r.draws, r.losses, points, score, versus, elo, interval)
	}
	w.Flush()
	b.WriteString("\nElo is relative to the first entrant; the 95% interval comes from the win, draw and loss counts.\n\nEndings:\n")
	for _, reason := range slices.Sorted(maps.Keys(endings)) {
		fmt.Fprintf(&b, "  %s: %d\n", reason, endings[reason])
	}
	b.WriteString("Forfeits by engine:")
	if len(forfeits) == 0 {
		b.WriteString(" none")
	}
	b.WriteByte('\n')
	for _, name := range slices.Sorted(maps.Keys(forfeits)) {
		fmt.Fprintf(&b, "  %s: %d\n", name, forfeits[name])
	}
	return b.String()
}

func limitText(cfg Config, e Engine) string {
	switch {
	case cfg.Clock != "":
		return "clock " + cfg.Clock
	case e.Nodes > 0:
		return fmt.Sprintf("%d nodes", e.Nodes)
	case e.Depth > 0:
		return fmt.Sprintf("depth %d", e.Depth)
	}
	return "movetime " + e.Movetime
}

func formatElo(e tournament.EntrantElo) (string, string) {
	number := func(v float64) string {
		if math.IsInf(v, 0) {
			return "unbounded"
		}
		if math.Round(v) == 0 {
			v = 0 // never "-0"
		}
		return fmt.Sprintf("%+.0f", v)
	}
	switch {
	case math.IsNaN(e.Elo):
		return "-", "-"
	case math.IsInf(e.Elo, -1):
		return "below " + number(e.High), "one-sided"
	case math.IsInf(e.Elo, 1):
		return "above " + number(e.Low), "one-sided"
	}
	return number(e.Elo), number(e.Low) + " to " + number(e.High)
}

// verifyPGN re-reads the written file with the repo's own reader and replays
// every move. It prints the counts to w and returns an error on any problem.
func verifyPGN(path string, want int, w io.Writer) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	var problems []string
	add := func(format string, args ...any) { problems = append(problems, fmt.Sprintf(format, args...)) }

	// The parser fills a missing movetext result from the Result tag, so
	// count the movetext results themselves.
	results, tokens := 0, pgn.NewTokenizer(strings.NewReader(string(data)))
	for {
		tok, err := tokens.Next()
		if err != nil {
			add("tokenize: %v", err)
			break
		}
		if tok.Type == pgn.TokenEOF {
			break
		}
		if tok.Type == pgn.TokenResult {
			results++
		}
	}

	games, seen := 0, map[int]bool{}
	parser := pgn.NewParser(strings.NewReader(string(data)))
	for {
		game, err := parser.ParseGame()
		if err == io.EOF {
			break
		}
		if err != nil {
			add("parse game %d: %v", games+1, err)
			break
		}
		if len(game.Tags) == 0 && (game.Moves == nil || game.Moves.Next == nil) {
			break
		}
		games++
		number, err := strconv.Atoi(game.Tags["GameNumber"])
		if err != nil || number < 1 || number > want || seen[number] {
			add("game %d in the file: bad or repeated GameNumber %q", games, game.Tags["GameNumber"])
		}
		seen[number] = true
		if msg := checkGame(game); msg != "" {
			add("game %d: %s", number, msg)
		}
	}
	if games != want {
		add("%d games in the file, want %d", games, want)
	}
	if results != games {
		add("%d movetext results for %d games", results, games)
	}
	for _, p := range problems[:min(len(problems), 20)] {
		fmt.Fprintf(w, "PGN error: %s\n", p)
	}
	fmt.Fprintf(w, "PGN re-read: %d games, %d errors\n", games, len(problems))
	if len(problems) > 0 {
		return fmt.Errorf("%s: %d errors", path, len(problems))
	}
	return nil
}

func checkGame(game *pgn.Game) string {
	result, termination := game.Tags["Result"], game.Tags["Termination"]
	switch result {
	case pgn.ResultWhiteWins, pgn.ResultBlackWins, pgn.ResultDraw:
	default:
		return fmt.Sprintf("Result %q is not a finished game", result)
	}
	if game.Result != result {
		return fmt.Sprintf("Result tag %s, movetext %s", result, game.Result)
	}
	if termination == "" {
		return "no Termination"
	}
	replay, err := chess.NewReplay(game.Tags["FEN"])
	if err != nil {
		return err.Error()
	}
	for node := game.Moves.Next; node != nil; node = node.Next {
		if err := replay.PushSAN(node.Move); err != nil {
			return err.Error()
		}
	}
	final := replay.Reason()
	claimed := chess.Reason(termination)
	if (claimed == chess.ReasonCheckmate || claimed == chess.ReasonStalemate || final == chess.ReasonCheckmate) && claimed != final {
		return fmt.Sprintf("Termination %q, final position says %q", termination, final)
	}
	if final == chess.ReasonCheckmate {
		winner := pgn.ResultWhiteWins
		if fields := strings.Fields(replay.FEN()); len(fields) > 1 && fields[1] == "w" {
			winner = pgn.ResultBlackWins
		}
		if result != winner {
			return fmt.Sprintf("checkmate position, Result %s", result)
		}
	}
	return ""
}
