//go:build ignore

// Run from the pinned ngn module: go run /path/to/replay_ngn.go games.pgn.gz.
// This oracle imports no rungine packages and uses ngn's legal-move generator.
package main

import (
	"compress/gzip"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"
	"regexp"
	"strings"

	"github.com/ehrlich-b/ngn/engine"
)

var tagPattern = regexp.MustCompile(`(?m)^\[(\w+) "(.*)"\]$`)
var commentPattern = regexp.MustCompile(`\{[^}]*\}`)
var numberPattern = regexp.MustCompile(`\d+\.(?:\.\.)?`)
var squarePattern = regexp.MustCompile(`[a-h][1-8]`)

func check(ok bool, format string, args ...any) {
	if !ok {
		panic(fmt.Sprintf(format, args...))
	}
}

func main() {
	expectedGames := flag.Int("expect-games", 2000, "required game count")
	flag.Parse()
	check(flag.NArg() == 1, "usage: replay_ngn.go [-expect-games N] games.pgn[.gz]")
	path := flag.Arg(0)
	f, err := os.Open(path)
	if err != nil {
		panic(err)
	}
	defer f.Close()
	var reader io.Reader = f
	if strings.HasSuffix(path, ".gz") {
		gz, err := gzip.NewReader(f)
		if err != nil {
			panic(err)
		}
		defer gz.Close()
		reader = gz
	}
	data, err := io.ReadAll(reader)
	if err != nil {
		panic(err)
	}
	results := map[string]int{}
	wdl := map[string]int{"wins": 0, "draws": 0, "losses": 0}
	games, plies := 0, 0
	for _, section := range strings.Split(string(data), "[Event ")[1:] {
		section = "[Event " + section
		tags := map[string]string{}
		for _, m := range tagPattern.FindAllStringSubmatch(section, -1) {
			tags[m[1]] = m[2]
		}
		body := tagPattern.ReplaceAllString(section, "")
		body = commentPattern.ReplaceAllString(body, "")
		body = numberPattern.ReplaceAllString(body, "")
		tokens := strings.Fields(body)
		check(len(tokens) > 0, "game %d empty", games+1)
		result := tokens[len(tokens)-1]
		check(result == tags["Result"], "game %d result mismatch", games+1)
		fen := tags["FEN"]
		if fen == "" {
			fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
		}
		pos, err := engine.ParseFEN(fen)
		if err != nil {
			panic(err)
		}
		for ply, san := range tokens[:len(tokens)-1] {
			legal := engine.GenerateLegalMoves(pos)
			destinations := squarePattern.FindAllString(san, -1)
			matches := []engine.Move{}
			for _, move := range legal {
				// Filter by destination before asking ngn to produce canonical SAN.
				if len(destinations) > 0 && move.Destination().Name() != destinations[len(destinations)-1] {
					continue
				}
				if engine.MoveToSAN(move, pos) == san {
					matches = append(matches, move)
				}
			}
			check(len(matches) == 1, "game %s ply %d SAN %s: %d legal matches; FEN %s", tags["Round"], ply+1, san, len(matches), engine.GenerateFEN(pos))
			_, _, _, ok := pos.GameMakeMove(matches[0])
			check(ok, "game %s ply %d: MakeMove failed", tags["Round"], ply+1)
			plies++
		}
		legal := engine.GenerateLegalMoves(pos)
		switch tags["Termination"] {
		case "checkmate":
			check(len(legal) == 0 && pos.IsInCheck(), "game %s false checkmate", tags["Round"])
			expected := "1-0"
			if pos.Turn() == engine.White {
				expected = "0-1"
			}
			check(result == expected, "game %s wrong winner", tags["Round"])
		case "stalemate":
			check(len(legal) == 0 && !pos.IsInCheck() && result == "1/2-1/2", "game %s false stalemate", tags["Round"])
		case "threefold repetition":
			check(result == "1/2-1/2" && pos.Positions[pos.Hash()] >= 3, "game %s false repetition", tags["Round"])
		case "fifty-move rule":
			check(result == "1/2-1/2" && pos.HalfMoveClock >= 100, "game %s false fifty-move draw", tags["Round"])
		case "insufficient material":
			check(result == "1/2-1/2" && pos.IsDraw(), "game %s false material draw", tags["Round"])
		case "time forfeit":
			check(result == "1-0" || result == "0-1", "game %s forfeit result mismatch", tags["Round"])
		default:
			panic(fmt.Sprintf("game %s unexpected termination %q", tags["Round"], tags["Termination"]))
		}
		results[result]++
		switch {
		case result == "1/2-1/2":
			wdl["draws"]++
		case (result == "1-0") == (tags["White"] == "ngn-A"):
			wdl["wins"]++
		default:
			wdl["losses"]++
		}
		games++
	}
	check(games == *expectedGames, "got %d games, want %d", games, *expectedGames)
	out := map[string]any{"games": games, "plies": plies, "illegal_moves": 0, "results": results, "ngn_A_wdl": wdl,
		"oracle": "ngn GenerateLegalMoves + MoveToSAN + GameMakeMove; checkmate/stalemate/repetition/fifty-move/material verified"}
	enc := json.NewEncoder(os.Stdout)
	enc.SetIndent("", "  ")
	if err := enc.Encode(out); err != nil {
		panic(err)
	}
}
