package main

import (
	"context"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"rungine/internal/chess"
	"rungine/internal/tournament"
)

func TestRecoveryCheckpoint(t *testing.T) {
	path := filepath.Join(t.TempDir(), "state.json")
	args := []string{"--engine", "A=/engine a", "--engine", "B=/engine b", "--games", "3", "--state", path}
	r, err := newRecovery(path, false, args)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := newRecovery(path, false, args); err == nil {
		t.Fatal("overwrote existing checkpoint")
	}
	cfg := tournament.SchedulerConfig{}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	r.hook(&cfg, cancel)
	p := tournament.Pairing{GameNumber: 1, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}
	cfg.OnGameComplete(tournament.GameOutcome{Pairing: p, Result: &tournament.Result{Outcome: chess.BlackWins}, PGN: "finished"})
	cfg.OnGameComplete(tournament.GameOutcome{Pairing: tournament.Pairing{GameNumber: 2}, Result: &tournament.Result{Outcome: chess.Ongoing}, PGN: "partial", Err: context.Canceled})
	restored, err := newRecovery(path, true, nil)
	if err != nil {
		t.Fatal(err)
	}
	if ctx.Err() != nil || len(restored.state.Completed) != 1 || restored.state.Completed[1].PGN != "finished" {
		t.Fatalf("bad saved games: %+v", restored.state)
	}
	replay, err := resumeArguments([]string{"--resume", "--state", path})
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(replay[:len(args)], args) {
		t.Fatalf("settings changed: %q", replay)
	}
	if _, err := resumeArguments([]string{"--resume", "--state", path, "--games", "999"}); err == nil {
		t.Fatal("accepted changed settings")
	}
	for _, a := range [][]string{{"--resume"}, {"--state"}} {
		if _, err := resumeArguments(a); err == nil {
			t.Fatalf("accepted %q", a)
		}
	}
	// Restored terminal games never call the engine factory again.
	calls := 0
	scheduler, _ := tournament.NewScheduler(tournament.SchedulerConfig{Factory: func(context.Context, tournament.EngineSpec) (*tournament.RunningEngine, error) {
		calls++
		return nil, context.Canceled
	}})
	outcomes := restored.run(ctx, scheduler, []tournament.Pairing{p})
	if calls != 0 || len(outcomes) != 1 || outcomes[0].PGN != "finished" {
		t.Fatalf("replayed finished game: %+v", outcomes)
	}
}

func TestRecoverySaveFailureCancels(t *testing.T) {
	r := &recovery{path: filepath.Join(t.TempDir(), "missing", "state"), state: checkpoint{Version: 1, Completed: map[int]savedGame{}}}
	cfg := tournament.SchedulerConfig{}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	r.hook(&cfg, cancel)
	cfg.OnGameComplete(tournament.GameOutcome{Pairing: tournament.Pairing{GameNumber: 1}, Result: &tournament.Result{Outcome: chess.Drawn}, PGN: "draw"})
	if r.err == nil || ctx.Err() == nil {
		t.Fatal("failed checkpoint must stop dispatch")
	}
}

func TestRecoveryRejectsCorruptState(t *testing.T) {
	path := filepath.Join(t.TempDir(), "state")
	for _, data := range []string{`{`, `{"Version":2,"Args":["--games=3"],"Completed":{}}`, `{"Version":1,"Args":["--games=3"],"Completed":{"1":{"Pairing":{"GameNumber":2},"Outcome":"1-0","PGN":"x"}}}`} {
		if err := os.WriteFile(path, []byte(data), 0600); err != nil {
			t.Fatal(err)
		}
		if _, err := readCheckpoint(path); err == nil {
			t.Fatalf("accepted %s", data)
		}
	}
}

func TestRecoveryRestoresStopper(t *testing.T) {
	r := &recovery{state: checkpoint{Completed: map[int]savedGame{1: {Pairing: tournament.Pairing{GameNumber: 1}, Outcome: chess.WhiteWins, PGN: "won"}}}}
	cfg := tournament.SchedulerConfig{ShouldStop: func(o tournament.GameOutcome) bool { return o.Result.Outcome == chess.WhiteWins }}
	r.hook(&cfg, func() {})
	scheduler, _ := tournament.NewScheduler(tournament.SchedulerConfig{Factory: func(context.Context, tournament.EngineSpec) (*tournament.RunningEngine, error) {
		t.Fatal("dispatched after restored stop")
		return nil, nil
	}})
	outcomes := r.run(context.Background(), scheduler, []tournament.Pairing{{GameNumber: 1}, {GameNumber: 2}})
	if outcomes[1].Err != tournament.ErrSchedulerStopped {
		t.Fatalf("stop decision lost: %+v", outcomes)
	}
}

func TestRecoveryFlagsInSeparateFile(t *testing.T) {
	source, err := os.ReadFile("main.go")
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"state", "resume", "seed", "engine-timeout"} {
		if strings.Contains(string(source), `flag.String("`+name+`"`) || strings.Contains(string(source), `flag.Bool("`+name+`"`) {
			t.Fatalf("recovery flag %s is in main.go", name)
		}
	}
}
