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

type commandWriter struct{ commands chan string }

func (w commandWriter) Write(p []byte) (int, error) { w.commands <- string(p); return len(p), nil }
func (commandWriter) Close() error                  { return nil }

func TestNewGameWaitsForReady(t *testing.T) {
	e := NewEngine("instant", "unused")
	e.ctx = context.Background()
	e.state = EngineStateReady
	e.outputCh = make(chan ParsedLine, 1)
	commands := make(chan string, 2)
	e.stdin = commandWriter{commands}
	done := make(chan error, 1)
	go func() { done <- e.NewGame(time.Second) }()
	for _, want := range []string{"ucinewgame\n", "isready\n"} {
		select {
		case got := <-commands:
			if got != want {
				t.Fatalf("command %q, want %q", got, want)
			}
		case <-time.After(time.Second):
			t.Fatal("missing setup command")
		}
	}
	select {
	case err := <-done:
		t.Fatalf("setup returned before readyok: %v", err)
	default:
	}
	e.outputCh <- ParsedLine{Type: "readyok"}
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(time.Second):
		t.Fatal("setup ignored readyok")
	}
}

func TestReadinessDoesNotRepublishSearchOutput(t *testing.T) {
	e := NewEngine("instant", "unused")
	e.ctx = context.Background()
	e.state = EngineStateThinking
	e.stdout = io.NopCloser(strings.NewReader("info depth 2 score cp 0\nbestmove e2e4\nreadyok\n"))
	e.outputCh = make(chan ParsedLine, 10)
	e.infoCh = make(chan AnalysisInfo, 10)
	e.bestMoveCh = make(chan BestMove, 10)
	e.logger = slog.New(slog.NewTextHandler(io.Discard, nil))
	e.readLoop()
	if err := e.waitFor("readyok", time.Second); err != nil {
		t.Fatal(err)
	}
	count := 0
	for range e.bestMoveCh {
		count++
	}
	if count != 1 {
		t.Fatalf("readiness republished old bestmove: got %d moves", count)
	}
	count = 0
	for range e.infoCh {
		count++
	}
	if count != 1 {
		t.Fatalf("readiness republished old analysis: got %d updates", count)
	}
}

func TestGoDispatchTimestamp(t *testing.T) {
	e := NewEngine("instant", "unused")
	e.state = EngineStateReady
	e.stdin = &recordingWriteCloser{}
	before := time.Now()
	if err := e.Go(GoParams{WhiteTime: time.Second, BlackTime: time.Second}); err != nil {
		t.Fatal(err)
	}
	after := time.Now()
	started := e.GoStartedAt()
	if started.IsZero() || started.Before(before) || started.After(after) {
		t.Fatalf("invalid go dispatch time %s", started)
	}
	if !strings.HasPrefix(e.stdin.(*recordingWriteCloser).String(), "go wtime 1000 btime 1000\n") {
		t.Fatal("go was not dispatched")
	}
}

// The logger runs after stdout is read and can block longer than a move clock.
type delayedReceiptHandler struct {
	slog.Handler
	enteredAt time.Time
}

func (h *delayedReceiptHandler) Handle(ctx context.Context, record slog.Record) error {
	h.enteredAt = time.Now()
	time.Sleep(80 * time.Millisecond)
	return h.Handler.Handle(ctx, record)
}

func TestBestMoveReceiptPrecedesLoggingDelay(t *testing.T) {
	e := NewEngine("instant", "unused")
	e.ctx = context.Background()
	e.stdout = io.NopCloser(strings.NewReader("bestmove e2e4\n"))
	e.outputCh = make(chan ParsedLine, 1)
	e.infoCh = make(chan AnalysisInfo, 1)
	e.bestMoveCh = make(chan BestMove, 1)
	handler := &delayedReceiptHandler{Handler: slog.NewTextHandler(io.Discard, &slog.HandlerOptions{Level: slog.LevelDebug})}
	e.logger = slog.New(handler)
	e.state = EngineStateThinking
	before := time.Now()
	e.readLoop()
	bm := <-e.bestMoveCh
	if bm.Move != "e2e4" || bm.ReceivedAt.IsZero() || bm.ReceivedAt.Before(before) || bm.ReceivedAt.After(handler.enteredAt) {
		t.Fatalf("receipt %s must precede logging at %s (move %q)", bm.ReceivedAt, handler.enteredAt, bm.Move)
	}
	if delay := time.Since(bm.ReceivedAt); delay < 80*time.Millisecond {
		t.Fatalf("logging delay was not injected: %s", delay)
	}
	t.Logf("receipt preceded the injected 80ms logging delay by %s", handler.enteredAt.Sub(bm.ReceivedAt))
}
