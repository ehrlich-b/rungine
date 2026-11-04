package tournament

import (
	"context"
	"fmt"
	"sort"
	"testing"
	"time"

	"rungine/internal/uci"
)

type instantEngine struct {
	moves []string
	index int
	best  chan uci.BestMove
	info  chan uci.AnalysisInfo
	trace *overheadTrace
}
type overheadTrace struct {
	last    time.Time
	samples []time.Duration
}

func (e *instantEngine) SetPosition(_ string, _ []string) error { return nil }
func (e *instantEngine) Go(_ uci.GoParams) error {
	now := time.Now()
	if !e.trace.last.IsZero() {
		e.trace.samples = append(e.trace.samples, now.Sub(e.trace.last))
	}
	e.trace.last = time.Now()
	e.best <- uci.BestMove{Move: e.moves[e.index], ReceivedAt: e.trace.last}
	e.index++
	return nil
}
func (e *instantEngine) StopSearch() error                    { return nil }
func (e *instantEngine) BestMoveChannel() <-chan uci.BestMove { return e.best }
func (e *instantEngine) InfoChannel() <-chan uci.AnalysisInfo { return e.info }

func TestMoveOverhead(t *testing.T) {
	trace := &overheadTrace{}
	for i := 0; i < 200; i++ {
		trace.last = time.Time{}
		white := &instantEngine{moves: []string{"f2f3", "g2g4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		black := &instantEngine{moves: []string{"e7e5", "d8h4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		a, err := New(Config{White: white, Black: black, TimeControl: TimeControl{Initial: time.Second}})
		if err != nil {
			t.Fatal(err)
		}
		if _, err = a.Run(context.Background()); err != nil {
			t.Fatal(err)
		}
	}
	sort.Slice(trace.samples, func(i, j int) bool { return trace.samples[i] < trace.samples[j] })
	bins := []time.Duration{100 * time.Microsecond, 250 * time.Microsecond, 500 * time.Microsecond, time.Millisecond, 2 * time.Millisecond}
	for _, bound := range bins {
		n := sort.Search(len(trace.samples), func(i int) bool { return trace.samples[i] > bound })
		t.Logf("<= %s: %d", bound, n)
	}
	p99 := trace.samples[(len(trace.samples)*99+99)/100-1]
	t.Logf("samples=%d p99=%s max=%s", len(trace.samples), p99, trace.samples[len(trace.samples)-1])
	if p99 > 2*time.Millisecond {
		t.Fatal(fmt.Sprintf("p99 %s exceeds 2ms", p99))
	}
}

func TestOpeningPositionSentOnce(t *testing.T) {
	w, b := newScripted(nil), newScripted(nil)
	a, err := New(Config{White: w, Black: b, StartMoves: []string{"e2e4", "e7e5"}})
	if err != nil {
		t.Fatal(err)
	}
	if err = a.broadcastPosition(); err != nil {
		t.Fatal(err)
	}
	for _, e := range []*scripted{w, b} {
		if len(e.positions) != 1 || len(e.positions[0]) != 2 {
			t.Fatalf("positions: %v", e.positions)
		}
	}
}

// A delayed consumer must not charge time after the engine's response.
type delayedReturnEngine struct{ *instantEngine }

func (e *delayedReturnEngine) Go(p uci.GoParams) error {
	if err := e.instantEngine.Go(p); err != nil {
		return err
	}
	time.Sleep(20 * time.Millisecond)
	return nil
}
func TestClockStopsAtBestMoveArrival(t *testing.T) {
	trace := &overheadTrace{}
	w := &delayedReturnEngine{&instantEngine{moves: []string{"f2f3"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}}
	b := newScripted(nil)
	a, err := New(Config{White: w, Black: b, TimeControl: TimeControl{Initial: 10 * time.Millisecond}, MaxPlies: 1})
	if err != nil {
		t.Fatal(err)
	}
	result, err := a.Run(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(result.Moves) != 1 || result.Moves[0].Elapsed >= 10*time.Millisecond {
		t.Fatalf("clock charged after arrival: %+v", result)
	}
}
