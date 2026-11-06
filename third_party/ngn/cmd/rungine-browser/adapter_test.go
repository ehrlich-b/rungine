package main

import (
	"fmt"
	"strings"
	"testing"

	"github.com/ehrlich-b/ngn/engine"
)

func TestMultiPVContinuations(t *testing.T) {
	var lines []string
	a, err := newAdapter(func(line string) { lines = append(lines, line) }, nil)
	if err != nil {
		t.Fatal(err)
	}
	for _, command := range []string{"setoption name MultiPV value 3", "go depth 4"} {
		if err := a.command(command); err != nil {
			t.Fatal(err)
		}
	}
	rows := 0
	for _, line := range lines {
		if !strings.HasPrefix(line, "info depth 4 ") {
			continue
		}
		rows++
		pv := strings.Fields(strings.Split(line, " pv ")[1])
		if len(pv) < 2 {
			t.Fatalf("missing searched continuation: %s", line)
		}
		p := a.position.Copy()
		for _, text := range pv {
			m, err := engine.ParseUCIMove(p, text)
			if err != nil {
				t.Fatalf("illegal PV %s: %v", line, err)
			}
			p.GameMakeMove(m)
		}
	}
	if rows != 3 {
		t.Fatalf("got %d ranked lines: %v", rows, lines)
	}
}

func TestMultiPVThreadedCompletionAndStop(t *testing.T) {
	for _, threads := range []int{1, 2, 4} {
		t.Run(fmt.Sprint(threads), func(t *testing.T) {
			var lines []string
			a, err := newAdapter(func(line string) { lines = append(lines, line) }, nil)
			if err != nil {
				t.Fatal(err)
			}
			command := func(line string) {
				t.Helper()
				if err := a.command(line); err != nil {
					t.Fatal(err)
				}
			}
			command(fmt.Sprintf("setoption name Threads value %d", threads))
			command("setoption name MultiPV value 3")
			// Finish, explicitly stop after depth two, then finish again on the
			// same engine. Helper shutdown must not cancel a root round.
			for _, stop := range []bool{false, true, false} {
				lines = nil
				rounds := 0
				a.yield = func() {
					rounds++
					if stop && rounds == 2 {
						command("stop")
					}
				}
				command("go depth 3")
				wantDepth := 3
				if stop {
					wantDepth = 2
				}
				if rounds != wantDepth {
					t.Fatalf("stop=%v: got %d rounds, want %d: %v", stop, rounds, wantDepth, lines)
				}
				for rank := 1; rank <= 3; rank++ {
					found := false
					for _, line := range lines {
						if strings.HasPrefix(line, fmt.Sprintf("info depth %d ", wantDepth)) && strings.Contains(line, fmt.Sprintf(" multipv %d ", rank)) {
							found = true
						}
					}
					if !found {
						t.Fatalf("missing depth %d rank %d: %v", wantDepth, rank, lines)
					}
				}
				if _, err := engine.ParseUCIMove(a.position, strings.TrimPrefix(lines[len(lines)-1], "bestmove ")); err != nil {
					t.Fatal(err)
				}
			}
		})
	}
}

func TestExhaustedClocksWithLimits(t *testing.T) {
	var lines []string
	a, err := newAdapter(func(line string) { lines = append(lines, line) }, nil)
	if err != nil {
		t.Fatal(err)
	}
	for _, width := range []int{1, 3} {
		for _, position := range []string{"position startpos", "position startpos moves e2e4"} {
			for _, clocks := range []string{"wtime 0 btime 0", "wtime 0 btime 1000", "wtime 1000 btime 0"} {
				// Only the side whose clock is exhausted must return immediately.
				if (strings.HasSuffix(position, "e2e4") && clocks == "wtime 0 btime 1000") ||
					(!strings.HasSuffix(position, "e2e4") && clocks == "wtime 1000 btime 0") {
					continue
				}
				for _, limit := range []string{"depth 10", "nodes 1000000", "movetime 1000 depth 10"} {
					t.Run(fmt.Sprintf("%d/%s/%s/%s", width, position, clocks, limit), func(t *testing.T) {
						lines = nil
						for _, command := range []string{fmt.Sprintf("setoption name MultiPV value %d", width), position, "go " + clocks + " " + limit} {
							if err := a.command(command); err != nil {
								t.Fatal(err)
							}
						}
						if len(lines) != 1 || !strings.HasPrefix(lines[0], "bestmove ") {
							t.Fatalf("exhausted clock searched: %v", lines)
						}
						if _, err := engine.ParseUCIMove(a.position, strings.TrimPrefix(lines[0], "bestmove ")); err != nil {
							t.Fatal(err)
						}
					})
				}
			}
		}
	}
}

func TestGameLifetime(t *testing.T) {
	var lines []string
	a, err := newAdapter(func(line string) { lines = append(lines, line) }, nil)
	if err != nil {
		t.Fatal(err)
	}
	searcher, network := a.searcher, a.net
	if err := a.command("go depth 4"); err != nil {
		t.Fatal(err)
	}
	// Probe an actually searched child: NGN does not store the root itself.
	p := a.position.Copy()
	last := lines[len(lines)-1]
	move, err := engine.ParseUCIMove(p, strings.TrimPrefix(last, "bestmove "))
	if err != nil {
		t.Fatal(err)
	}
	p.GameMakeMove(move)
	rootHash := p.Hash()
	if _, _, _, _, found, _ := a.searcher.TTProbe(rootHash); !found {
		t.Fatal("search did not store its PV child")
	}
	for _, command := range []string{"position startpos moves e2e4"} {
		if err := a.command(command); err != nil {
			t.Fatal(err)
		}
	}
	if searcher != a.searcher || network != a.net {
		t.Fatal("position replaced engine or network")
	}
	if _, _, _, _, found, _ := a.searcher.TTProbe(rootHash); !found {
		t.Fatal("position lost previous root hash")
	}
	if err := a.command("go depth 3"); err != nil {
		t.Fatal(err)
	}
	if err := a.command("ucinewgame"); err != nil {
		t.Fatal(err)
	}
	if _, _, _, _, found, _ := a.searcher.TTProbe(rootHash); found {
		t.Fatal("new game kept previous game hash")
	}
	if searcher != a.searcher || network != a.net {
		t.Fatal("new game replaced engine or network")
	}
	if len(lines) == 0 || !strings.HasPrefix(lines[len(lines)-1], "bestmove ") {
		t.Fatal(lines)
	}
}

func TestProtocolLimitsAndOptions(t *testing.T) {
	a, err := newAdapter(func(string) {}, nil)
	if err != nil {
		t.Fatal(err)
	}
	for _, command := range []string{"setoption name Hash value 2", "setoption name Threads value 2", "setoption name MultiPV value 3", "setoption name Move Overhead value 5", "setoption name OwnBook value true", "setoption name UseNNUE value false", "setoption name EvalFile value <embedded>", "setoption name UseNNUE value true"} {
		if err := a.command(command); err != nil {
			t.Fatalf("%s: %v", command, err)
		}
	}
	for _, p := range engine.TunableSearchParams {
		old := *p.Ptr
		if err := a.setOption(strings.Fields("name " + p.Name + " value 999999")); err != nil {
			t.Fatal(err)
		}
		got := *p.Ptr
		*p.Ptr = old
		if got != p.Max {
			t.Fatalf("%s was not clamped", p.Name)
		}
	}
	if a.searcher.HashSize() != 2 || a.searcher.ThreadCount() != 2 || a.multiPV != 3 {
		t.Fatal("options not applied")
	}
	params, err := parseGo(strings.Fields("wtime 1000 btime 2000 winc 10 binc 20 movestogo 15 nodes 12345 depth 9 movetime 250 infinite"))
	if err != nil {
		t.Fatal(err)
	}
	if params.WhiteTime != 1000 || params.BlackTime != 2000 || params.WhiteInc != 10 || params.BlackInc != 20 || params.MovesToGo != 15 || params.Nodes != 12345 || params.Depth != 9 || params.MoveTime != 250 || !params.Infinite {
		t.Fatalf("limits lost: %+v", params)
	}
	for _, bad := range []string{"nodes -1", "depth 0", "depth 1000", "wtime nope", "movetime", "winc 0 garbage 1"} {
		if _, err := parseGo(strings.Fields(bad)); err == nil {
			t.Fatal("accepted invalid go " + bad)
		}
	}
	before := a.position.Hash()
	if err := a.command("position startpos moves e2e4 e7e6 e4e6"); err == nil {
		t.Fatal("accepted illegal move")
	}
	if a.position.Hash() != before {
		t.Fatal("invalid position changed current board")
	}
}
