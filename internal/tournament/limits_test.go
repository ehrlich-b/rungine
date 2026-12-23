package tournament

import (
	"context"
	"strings"
	"testing"
	"time"

	"rungine/internal/uci"
)

type limitEngine struct {
	moves []string
	sent  []uci.GoParams
	best  chan uci.BestMove
	info  chan uci.AnalysisInfo
}

func newLimitEngine(moves ...string) *limitEngine {
	return &limitEngine{moves: moves, best: make(chan uci.BestMove, 4), info: make(chan uci.AnalysisInfo, 8)}
}

func (e *limitEngine) SetPosition(string, []string) error   { return nil }
func (e *limitEngine) StopSearch() error                    { return nil }
func (e *limitEngine) BestMoveChannel() <-chan uci.BestMove { return e.best }
func (e *limitEngine) InfoChannel() <-chan uci.AnalysisInfo { return e.info }
func (e *limitEngine) Go(p uci.GoParams) error {
	cp := 35
	e.info <- uci.AnalysisInfo{Depth: 3, Nodes: 9, NPS: 100, Score: uci.Score{Centipawns: &cp}}
	// A later line without a score must not replace the scored one.
	e.info <- uci.AnalysisInfo{}
	e.best <- uci.BestMove{Move: e.moves[len(e.sent)]}
	e.sent = append(e.sent, p)
	return nil
}

func TestPerSideLimitsAndReproduciblePGN(t *testing.T) {
	play := func(omit bool) (string, *limitEngine, *limitEngine) {
		white, black := newLimitEngine("f2f3", "g2g4"), newLimitEngine("e7e5", "d8h4")
		a, err := New(Config{White: white, Black: black, WhiteName: "w", BlackName: "b", OmitTimes: omit,
			WhiteLimit: &TimeControl{FixedNodes: 111}, BlackLimit: &TimeControl{FixedNodes: 222}})
		if err != nil {
			t.Fatal(err)
		}
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		result, err := a.Run(ctx)
		if err != nil {
			t.Fatal(err)
		}
		return a.AnnotatedPGN(result), white, black
	}
	text, white, black := play(true)
	for _, sent := range white.sent {
		if sent.Nodes != 111 {
			t.Fatalf("white got %+v", sent)
		}
	}
	for _, sent := range black.sent {
		if sent.Nodes != 222 {
			t.Fatalf("black got %+v", sent)
		}
	}
	for _, want := range []string{`[Date "????.??.??"]`, `[WhiteSearchLimit "nodes/111"]`, `[BlackSearchLimit "nodes/222"]`, "[%eval +0.35] [%depth 3] [%nodes 9]"} {
		if !strings.Contains(text, want) {
			t.Fatalf("missing %s in\n%s", want, text)
		}
	}
	for _, banned := range []string{"%clk", "%emt", "%nps"} {
		if strings.Contains(text, banned) {
			t.Fatalf("%s in reproducible PGN\n%s", banned, text)
		}
	}
	if again, _, _ := play(true); again != text {
		t.Fatalf("not reproducible:\n%s\n%s", text, again)
	}
	timed, _, _ := play(false)
	for _, want := range []string{"%emt", "%nps", `[Date "` + time.Now().Format("2006")} {
		if !strings.Contains(timed, want) {
			t.Fatalf("missing %s with times on\n%s", want, timed)
		}
	}
}
