// claim2pgn converts NGN-CLAIM-4 screen records to annotated PGN.
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"

	"rungine/internal/chess"
)

type event struct{ Stream, Line string }
type engine struct{ Events []event }
type ply struct {
	Move, STM, Role    string
	After              [2]int64
	UsedNS             int64
	GoEvent, BestEvent int
}
type record struct {
	ID, Anchor, CandidateColor, StartedUTC, Result, Reason string
	Opening                                                struct {
		FEN     string
		History []string
	}
	Candidate, Opponent engine
	Plies               []ply
}
type entry struct {
	ID     string `json:"id"`
	White  string `json:"white"`
	Black  string `json:"black"`
	Result string `json:"result"`
}

var score = regexp.MustCompile(`(?:^| )score (cp|mate) (-?\d+)(?: |$)`)

func clock(ns int64) string {
	if ns < 0 {
		ns = 0
	}
	ms := ns / 1000000
	return fmt.Sprintf("%d:%02d:%02d.%03d", ms/3600000, ms/60000%60, ms/1000%60, ms%1000)
}
func eval(p ply, events []event) string {
	if p.GoEvent < 0 || p.BestEvent >= len(events) || p.GoEvent >= p.BestEvent {
		return ""
	}
	for i := p.BestEvent - 1; i > p.GoEvent; i-- {
		e := events[i]
		if e.Stream != "stdout" || !strings.HasPrefix(e.Line, "info ") {
			continue
		}
		m := score.FindStringSubmatch(e.Line)
		if m == nil {
			continue
		}
		n, _ := strconv.Atoi(m[2])
		if p.STM == "black" {
			n = -n
		}
		if m[1] == "mate" {
			return fmt.Sprintf("#%d", n)
		}
		return fmt.Sprintf("%.2f", float64(n)/100)
	}
	return ""
}
func name(e engine, fallback string) string {
	for _, v := range e.Events {
		if v.Stream == "stdout" && strings.HasPrefix(v.Line, "id name ") {
			return strings.TrimPrefix(v.Line, "id name ")
		}
	}
	return fallback
}
func main() {
	if len(os.Args) != 3 {
		fmt.Fprintln(os.Stderr, "usage: claim2pgn INPUT_GAMES OUTPUT_DIR")
		os.Exit(2)
	}
	if err := run(os.Args[1], os.Args[2]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
func run(input, output string) error {
	paths, err := filepath.Glob(filepath.Join(input, "*.json"))
	if err != nil {
		return err
	}
	sort.Strings(paths)
	var out strings.Builder
	var index []entry
	for _, path := range paths {
		if filepath.Base(path) == "summary.json" {
			continue
		}
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		var r record
		if err = json.Unmarshal(data, &r); err != nil {
			return err
		}
		moves := append([]string{}, r.Opening.History...)
		for _, p := range r.Plies {
			moves = append(moves, p.Move)
		}
		sans, err := chess.UCIToSAN(r.Opening.FEN, moves)
		if err != nil {
			return fmt.Errorf("%s: %w", r.ID, err)
		}
		candidate := name(r.Candidate, "ngn")
		white, black := candidate, r.Anchor
		if r.CandidateColor == "black" {
			white, black = black, white
		}
		date := strings.ReplaceAll(r.StartedUTC[:10], "-", ".")
		tags := [][2]string{{"Event", "NGN rating screen, 10+0.1"}, {"Site", "?"}, {"Date", date}, {"Round", "?"}, {"White", white}, {"Black", black}, {"Result", r.Result}, {"TimeControl", "10+0.1"}, {"Termination", r.Reason}, {"GameId", r.ID}}
		for _, t := range tags {
			fmt.Fprintf(&out, "[%s %s]\n", t[0], strconv.Quote(t[1]))
		}
		out.WriteByte('\n')
		for i, san := range sans {
			if i%2 == 0 {
				fmt.Fprintf(&out, "%d. ", i/2+1)
			}
			out.WriteString(san)
			if i >= len(r.Opening.History) {
				p := r.Plies[i-len(r.Opening.History)]
				side := 0
				if p.STM == "black" {
					side = 1
				}
				fmt.Fprintf(&out, " { [%%clk %s] [%%emt %s]", clock(p.After[side]), clock(p.UsedNS))
				events := r.Opponent.Events
				if p.Role == "candidate" {
					events = r.Candidate.Events
				}
				if v := eval(p, events); v != "" {
					fmt.Fprintf(&out, " [%%eval %s]", v)
				}
				out.WriteString(" }")
			}
			out.WriteByte(' ')
		}
		fmt.Fprintf(&out, "%s\n\n", r.Result)
		index = append(index, entry{r.ID, white, black, r.Result})
	}
	if err = os.MkdirAll(output, 0755); err != nil {
		return err
	}
	if err = os.WriteFile(filepath.Join(output, "games.pgn"), []byte(strings.TrimRight(out.String(), "\n")+"\n"), 0644); err != nil {
		return err
	}
	b, err := json.MarshalIndent(index, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(output, "index.json"), append(b, '\n'), 0644)
}
