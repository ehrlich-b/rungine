package live

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/tournament"
	"rungine/internal/uci"
)

func testFeed(t *testing.T, plies int) *Feed {
	t.Helper()
	f, err := New(t.TempDir(), tournament.SchedulerConfig{MaxPlies: plies, Concurrency: 2, TimeControl: tournament.TimeControl{Initial: 5 * time.Second}})
	if err != nil {
		t.Fatal(err)
	}
	return f
}
func pairing(id int) tournament.Pairing {
	return tournament.Pairing{GameNumber: id, White: tournament.EngineSpec{Name: "White"}, Black: tournament.EngineSpec{Name: "Black"}}
}
func readGame(t *testing.T, f *Feed) Game {
	t.Helper()
	var g Game
	data, err := os.ReadFile(filepath.Join(f.dir, "game-1.json"))
	if err != nil {
		t.Fatal(err)
	}
	if err = json.Unmarshal(data, &g); err != nil {
		t.Fatal(err)
	}
	return g
}
func TestSnapshots(t *testing.T) {
	f := testFeed(t, 8)
	p := pairing(1)
	f.Start(p)
	cp := 42
	rec := tournament.MoveRecord{Ply: 1, Side: chess.White, UCI: "e2e4", SAN: "e4", ClockAfter: 4 * time.Second, HasInfo: true, Info: uci.AnalysisInfo{Score: uci.Score{Centipawns: &cp}}, BestMoveAt: time.Now()}
	f.Move(p, rec, "after-e4")
	deadline := time.Now().Add(time.Second)
	for {
		data, err := os.ReadFile(filepath.Join(f.dir, "game-1.json"))
		var g Game
		if err == nil && json.Unmarshal(data, &g) == nil && len(g.Moves) == 1 {
			if g.WhiteClock != 4000 || g.BlackClock != 5000 || g.State != "running" || g.Moves[0].Info.Score.Centipawns == nil {
				t.Fatalf("bad snapshot: %+v", g)
			}
			if g.PGN == "" {
				t.Fatal("missing live PGN")
			}
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("no live update")
		}
		time.Sleep(5 * time.Millisecond)
	}
	final := "[Result \"1-0\"]\n\n1. e4 1-0\n"
	f.Complete(tournament.GameOutcome{Pairing: p, PGN: final, Result: &tournament.Result{Outcome: chess.WhiteWins, WhiteClock: 4 * time.Second, BlackClock: 5 * time.Second}})
	g := readGame(t, f)
	if g.PGN != final || g.State != "finished" || len(g.Moves) != 1 {
		t.Fatalf("bad final: %+v", g)
	}
	if _, ok := f.active.Load(1); ok {
		t.Fatal("mailbox retained")
	}

	if err := f.Err(); err != nil {
		t.Fatal(err)
	}
	// Cancellation and startup failures still flush an error entry and release
	// their writer, even when the arbiter produced no PGN or moves.
	interrupted := pairing(2)
	f.Start(interrupted)
	f.Complete(tournament.GameOutcome{Pairing: interrupted, Err: context.Canceled})
	data, err := os.ReadFile(filepath.Join(f.dir, "game-2.json"))
	if err != nil {
		t.Fatal(err)
	}
	var stopped Game
	if err = json.Unmarshal(data, &stopped); err != nil {
		t.Fatal(err)
	}
	if stopped.State != "error" || stopped.Error != "context canceled" || len(stopped.Moves) != 0 {
		t.Fatalf("bad interruption: %+v", stopped)
	}
	if _, ok := f.active.Load(2); ok {
		t.Fatal("interrupted writer retained")
	}
}
func TestMoveDoesNotWaitForWriter(t *testing.T) {
	f := testFeed(t, MaxPlies)
	p := pairing(1)
	// Stalling the writer's index lock must not stall the arbiter callback.
	f.mu.Lock()
	f.Start(p)
	done := make(chan struct{})
	go func() {
		for i := 0; i < MaxPlies; i++ {
			f.Move(p, tournament.MoveRecord{Ply: i + 1, SAN: "e4"}, "")
		}
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(time.Second):
		f.mu.Unlock()
		t.Fatal("move waited for writer")
	}
	f.mu.Unlock()
	f.Complete(tournament.GameOutcome{Pairing: p})
	if err := f.Err(); err != nil {
		t.Fatal(err)
	}
}
func TestRetentionAndFailures(t *testing.T) {
	f := testFeed(t, 2)
	for i := 1; i <= RetainedGames+2; i++ {
		p := pairing(i)
		f.Start(p)
		f.Complete(tournament.GameOutcome{Pairing: p, PGN: "*"})
	}
	entries, err := os.ReadDir(f.dir)
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != RetainedGames+1 {
		t.Fatalf("retained %d files", len(entries))
	}
	if _, err := os.Stat(filepath.Join(f.dir, "game-1.json")); !os.IsNotExist(err) {
		t.Fatal("old game not retired")
	}
	if _, err := New(f.dir, f.cfg); err == nil {
		t.Fatal("accepted nonempty directory")
	}
	if _, err := New(t.TempDir(), tournament.SchedulerConfig{MaxPlies: MaxPlies + 1}); err == nil {
		t.Fatal("accepted unbounded game")
	}
	// A directory at a snapshot destination makes replacement fail on all hosts.
	bad := testFeed(t, 2)
	if err := os.Mkdir(filepath.Join(bad.dir, "game-1.json"), 0755); err != nil {
		t.Fatal(err)
	}
	p := pairing(1)
	bad.Start(p)
	bad.Complete(tournament.GameOutcome{Pairing: p})
	if bad.Err() == nil {
		t.Fatal("write error lost")
	}
}
