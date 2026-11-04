package uci

import (
	"context"
	"io"
	"log/slog"
	"strings"
	"testing"
	"time"
)

func TestBestMoveArrivalTimestampAndReadyState(t *testing.T) {
	e := NewEngine("instant", "unused")
	e.ctx = context.Background()
	// More output than the control channel can hold must not delay bestmove.
	e.stdout = io.NopCloser(strings.NewReader(strings.Repeat("info depth 1 score cp 0\n", 200) + "bestmove e2e4\n"))
	e.outputCh = make(chan ParsedLine, 1)
	e.infoCh = make(chan AnalysisInfo, 100)
	e.bestMoveCh = make(chan BestMove, 1)
	e.logger = slog.New(slog.NewTextHandler(io.Discard, nil))
	e.state = EngineStateThinking
	before := time.Now()
	e.readLoop()
	after := time.Now()
	bm, ok := <-e.bestMoveCh
	if !ok || bm.Move != "e2e4" || bm.ReceivedAt.Before(before) || bm.ReceivedAt.After(after) || bm.ReceivedAt.IsZero() {
		t.Fatalf("invalid arrival: %+v (%v)", bm, ok)
	}
	if e.State() != EngineStateReady {
		t.Fatalf("bestmove published before ready: %s", e.State())
	}
}
