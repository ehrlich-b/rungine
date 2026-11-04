// corpuscheck independently replays the PGN and source moves through internal/chess.
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"rungine/internal/chess"
	"strings"
)

type record struct {
	ID      string
	Opening struct {
		FEN     string
		History []string
	}
	Plies []struct{ Move string }
}

var comments = regexp.MustCompile(`\{[^}]*\}`)
var tags = regexp.MustCompile(`(?m)^\[[^\n]*\]\s*$`)
var numbers = regexp.MustCompile(`^\d+\.$`)
var idtag = regexp.MustCompile(`(?m)^\[GameId "([^"]+)"\]`)

func main() {
	if len(os.Args) != 3 {
		panic("usage: corpuscheck games.pgn source-dir")
	}
	data, e := os.ReadFile(os.Args[1])
	must(e)
	games := strings.Split(strings.TrimSpace(string(data)), "\n\n[Event ")
	for i, s := range games {
		if i > 0 {
			s = "[Event " + s
		}
		m := idtag.FindStringSubmatch(s)
		if m == nil {
			panic("missing game ID")
		}
		b, e := os.ReadFile(filepath.Join(os.Args[2], m[1]+".json"))
		must(e)
		var r record
		must(json.Unmarshal(b, &r))
		source, e := chess.FromFEN(r.Opening.FEN)
		must(e)
		pgn, e := chess.FromFEN(r.Opening.FEN)
		must(e)
		moves := append([]string{}, r.Opening.History...)
		for _, p := range r.Plies {
			moves = append(moves, p.Move)
		}
		text := comments.ReplaceAllString(tags.ReplaceAllString(s, ""), "")
		var sans []string
		for _, t := range strings.Fields(text) {
			if numbers.MatchString(t) || t == "1-0" || t == "0-1" || t == "1/2-1/2" || t == "*" {
				continue
			}
			sans = append(sans, t)
		}
		if len(sans) != len(moves) {
			panic(fmt.Sprintf("%s: move count %d != %d", r.ID, len(sans), len(moves)))
		}
		for i, move := range moves {
			if e = source.PushUCI(move); e != nil {
				panic(fmt.Sprintf("%s ply %d source: %v", r.ID, i+1, e))
			}
			if e = pgn.PushSAN(sans[i]); e != nil {
				panic(fmt.Sprintf("%s ply %d PGN: %v", r.ID, i+1, e))
			}
			if source.FEN() != pgn.FEN() {
				panic(fmt.Sprintf("%s ply %d positions differ", r.ID, i+1))
			}
		}
	}
	fmt.Printf("internal/chess: %d games matched and legal\n", len(games))
}
func must(e error) {
	if e != nil {
		panic(e)
	}
}
