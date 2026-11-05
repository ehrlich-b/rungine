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

func TestRecoveryRestoresSPRTWithoutReordering(t *testing.T) {
	path := filepath.Join(t.TempDir(), "state")
	r, err := newRecovery(path, false, []string{"--sprt=0,50,0.4,0.4"})
	if err != nil {
		t.Fatal(err)
	}
	config := tournament.SPRTConfig{Elo0: 0, Elo1: 50, Alpha: .4, Beta: .4}
	if err := r.configureSPRT(config, "A", nil); err != nil {
		t.Fatal(err)
	}
	cfg := tournament.SchedulerConfig{}
	r.hook(&cfg, func() {})
	// Completion order WWWLWL continues, but game-number order WWWWLL
	// crosses the H1 boundary after four games.
	ids := []int{1, 2, 3, 5, 4, 6}
	for i, id := range ids {
		outcome := chess.WhiteWins
		if i == 3 || i == 5 {
			outcome = chess.BlackWins
		}
		o := tournament.GameOutcome{Pairing: tournament.Pairing{GameNumber: id, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}, Result: &tournament.Result{Outcome: outcome}, PGN: "finished"}
		cfg.OnGameComplete(o)
		if cfg.ShouldStop(o) {
			t.Fatalf("unexpected decision at completion %d", i+1)
		}
	}
	restored, err := newRecovery(path, true, nil)
	if err != nil {
		t.Fatal(err)
	}
	if err := restored.configureSPRT(config, "A", nil); err != nil {
		t.Fatal(err)
	}
	if got := *restored.state.SPRT; got != (savedSPRT{Wins: 4, Losses: 2}) {
		t.Fatalf("lost tally: %+v", got)
	}
	resumedCfg := tournament.SchedulerConfig{}
	restored.hook(&resumedCfg, func() {})
	if resumedCfg.ShouldStop(tournament.GameOutcome{}) {
		t.Fatal("resume invented a stopping decision")
	}
	// The next observation must extend the saved tally, not a reconstructed prefix.
	o := tournament.GameOutcome{Pairing: tournament.Pairing{GameNumber: 7, White: tournament.EngineSpec{Name: "A"}}, Result: &tournament.Result{Outcome: chess.BlackWins}, PGN: "finished"}
	resumedCfg.OnGameComplete(o)
	if got := *restored.state.SPRT; got != (savedSPRT{Wins: 4, Losses: 3}) {
		t.Fatalf("bad resumed tally: %+v", got)
	}
}

func TestRecoveryPersistsSPRTDecisionAndRejectsLegacy(t *testing.T) {
	path := filepath.Join(t.TempDir(), "state")
	r, err := newRecovery(path, false, []string{"--sprt=0,50,0.4,0.4"})
	if err != nil {
		t.Fatal(err)
	}
	config := tournament.SPRTConfig{Elo0: 0, Elo1: 50, Alpha: .4, Beta: .4}
	if err := r.configureSPRT(config, "A", nil); err != nil {
		t.Fatal(err)
	}
	cfg := tournament.SchedulerConfig{}
	r.hook(&cfg, func() {})
	for i := 1; i <= 5; i++ {
		o := tournament.GameOutcome{Pairing: tournament.Pairing{GameNumber: i, White: tournament.EngineSpec{Name: "A"}}, Result: &tournament.Result{Outcome: chess.WhiteWins}, PGN: "finished"}
		cfg.OnGameComplete(o)
	}
	restored, err := newRecovery(path, true, nil)
	if err != nil {
		t.Fatal(err)
	}
	if err := restored.configureSPRT(config, "A", nil); err != nil {
		t.Fatal(err)
	}
	if !restored.state.SPRT.Stopped || restored.state.SPRT.Wins != 4 || len(restored.state.Completed) != 5 {
		t.Fatalf("decision or in-flight game lost: %+v", restored.state)
	}
	scheduler, _ := tournament.NewScheduler(tournament.SchedulerConfig{Factory: func(context.Context, tournament.EngineSpec) (*tournament.RunningEngine, error) {
		t.Fatal("dispatched after decision")
		return nil, nil
	}})
	outcomes := restored.run(context.Background(), scheduler, []tournament.Pairing{{GameNumber: 6}})
	if outcomes[0].Err != tournament.ErrSchedulerStopped {
		t.Fatalf("stop decision lost: %+v", outcomes)
	}
	legacy := &recovery{state: checkpoint{Completed: map[int]savedGame{1: {}}}}
	if err := legacy.configureSPRT(config, "A", nil); err == nil {
		t.Fatal("accepted legacy checkpoint with unknown SPRT decision")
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
