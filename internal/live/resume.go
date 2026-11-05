package live

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	notchess "github.com/notnil/chess"
	"rungine/internal/chess"
	"rungine/internal/pgn"
	"rungine/internal/tournament"
)

// A checkpoint commits before the final feed write. Restore its retained games
// even when the snapshot or index was never published. Older checkpoints store
// only PGN and scalar results, so rebuild move records from that durable PGN.
func (f *Feed) reconcile(completed []tournament.GameOutcome) error {
	// Freeze the retained window before publishing repairs. Game numbers do
	// not describe completion order, and a repair can evict an older snapshot.
	// Repair indexed terminal games first without changing that order, then
	// finish checkpointed games whose indexed snapshots are still running.
	sort.Slice(completed, func(i, j int) bool { return completed[i].Pairing.GameNumber < completed[j].Pairing.GameNumber })
	var terminal, pending, missing []tournament.GameOutcome
	for _, outcome := range completed {
		summary := f.games[outcome.Pairing.GameNumber]
		switch {
		case summary.ID == 0:
			missing = append(missing, outcome)
		case summary.State == "finished" || summary.State == "error":
			terminal = append(terminal, outcome)
		default:
			pending = append(pending, outcome)
		}
	}
	// Legacy checkpoints have no completion order for games absent from the
	// index. Fill only unused retention slots, using the latest game numbers;
	// never resurrect evicted games at the expense of indexed snapshots.
	slots := max(0, RetainedGames-len(f.completed)-len(pending))
	if len(missing) > slots {
		missing = missing[len(missing)-slots:]
	}
	completed = append(terminal, append(missing, pending...)...)
	for i, outcome := range completed {
		id := outcome.Pairing.GameNumber
		final := i >= len(terminal)
		// Keep complete snapshots intact: PGN cannot recover analysis depth,
		// elapsed times, or exact final clocks that were already published.
		var retained Game
		data, readErr := os.ReadFile(filepath.Join(f.dir, fmt.Sprintf("game-%d.json", id)))
		if readErr == nil && json.Unmarshal(data, &retained) == nil && outcome.Result != nil && retained.ID == id && retained.State == "finished" && retained.Result == string(outcome.Result.Outcome) && retained.PGN == outcome.PGN {
			summary := f.games[id]
			if summary.State == retained.State && summary.Result == retained.Result && summary.Plies == len(retained.Moves) {
				continue
			}
			if err := f.publish(retained, final); err != nil {
				return fmt.Errorf("restore live game %d: %w", id, err)
			}
			continue
		}
		g, err := f.checkpointGame(outcome)
		if err != nil {
			return fmt.Errorf("restore live game %d: %w", id, err)
		}
		if !final {
			g.UpdatedAt = f.games[id].UpdatedAt
		}
		if err := f.publish(g, final); err != nil {
			return fmt.Errorf("restore live game %d: %w", id, err)
		}
	}
	return nil
}

func (f *Feed) checkpointGame(outcome tournament.GameOutcome) (Game, error) {
	p := outcome.Pairing
	g := Game{ID: p.GameNumber, White: p.White.Name, Black: p.Black.Name, State: "finished", PGN: outcome.PGN,
		Moves: []tournament.MoveRecord{}, WhiteClock: f.cfg.TimeControl.Initial.Milliseconds(), BlackClock: f.cfg.TimeControl.Initial.Milliseconds(), UpdatedAt: time.Now()}
	if outcome.Result == nil || (outcome.Result.Outcome != chess.WhiteWins && outcome.Result.Outcome != chess.BlackWins && outcome.Result.Outcome != chess.Drawn) {
		return g, fmt.Errorf("checkpoint has no completed result")
	}
	g.Result = string(outcome.Result.Outcome)
	parsed, err := pgn.NewParser(strings.NewReader(outcome.PGN)).ParseGame()
	if err != nil {
		return g, err
	}
	if parsed == nil || parsed.Moves == nil {
		return g, fmt.Errorf("checkpoint has no PGN game")
	}
	start := parsed.Tags["FEN"]
	if start == "" {
		start = p.StartFEN
	}
	position := notchess.StartingPosition()
	if start != "" {
		opt, err := notchess.FEN(start)
		if err != nil {
			return g, err
		}
		position = notchess.NewGame(opt).Position()
	}
	ply := 0
	for node := parsed.Moves.Next; node != nil; node = node.Next {
		ply++
		move, err := notchess.AlgebraicNotation{}.Decode(position, node.Move)
		if err != nil {
			return g, err
		}
		side, sign := chess.White, 1
		if position.Turn() == notchess.Black {
			side, sign = chess.Black, -1
		}
		rec := tournament.MoveRecord{Ply: ply - len(p.StartMoves), Side: side, SAN: node.Move, UCI: notchess.UCINotation{}.Encode(position, move)}
		if node.ClkMs != nil {
			rec.ClockAfter = time.Duration(*node.ClkMs) * time.Millisecond
			if side == chess.White {
				g.WhiteClock = *node.ClkMs
			} else {
				g.BlackClock = *node.ClkMs
			}
		}
		// Feed analysis scores use the mover's POV, while PGN uses White's.
		if node.EvalCp != nil {
			cp := *node.EvalCp * sign
			rec.Info.Score.Centipawns = &cp
			rec.HasInfo = true
		}
		if node.EvalMate != nil {
			mate := *node.EvalMate * sign
			rec.Info.Score.Mate = &mate
			rec.HasInfo = true
		}
		position = position.Update(move)
		rec.Check = strings.HasSuffix(node.Move, "+") || strings.HasSuffix(node.Move, "#")
		if ply > len(p.StartMoves) {
			if len(g.Moves) >= f.cfg.MaxPlies {
				return g, fmt.Errorf("checkpoint exceeds live move capacity")
			}
			g.Moves = append(g.Moves, rec)
		}
	}
	g.FEN = position.String()
	return g, nil
}
