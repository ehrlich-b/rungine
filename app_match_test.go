package main

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"rungine/internal/database"
	"rungine/internal/registry"
)

// RUNGINE_TEST_ENGINE opts into running an actual local UCI executable. The
// installer, scheduler, arbiter, replay builder and SQLite are all real.
func TestV0RealEngineLifecycle(t *testing.T) {
	binary := os.Getenv("RUNGINE_TEST_ENGINE")
	if binary == "" {
		t.Skip("set RUNGINE_TEST_ENGINE to a local UCI engine")
	}
	root := t.TempDir()
	t.Setenv("RUNGINE_DATA_DIR", root)
	reg := registry.NewManager("", registry.DetectCPUFeatures())
	installer, err := registry.NewInstaller(reg)
	if err != nil {
		t.Fatal(err)
	}
	engine, err := installer.RegisterExternal(context.Background(), binary, "Test engine")
	if err != nil {
		t.Fatal(err)
	}
	if err := installer.UpdateOptions(engine.ID, map[string]string{"Threads": "1", "Hash": "16"}); err != nil {
		t.Fatal(err)
	}
	db, err := database.Open("")
	if err != nil {
		t.Fatal(err)
	}
	mgr := newTournamentManager(installer, db)
	defer func() { mgr.Shutdown(); db.Close() }()
	spec := TournamentSpec{Format: "match", Engines: []TournamentEngineRef{{ID: engine.ID, Name: "White"}, {ID: engine.ID, Name: "Black"}}, Games: 1, Concurrency: 1, TimeControlMs: 50, MaxPlies: 20, DrawScore: -1, Event: "Rungine match"}
	resolved, err := mgr.resolveEngines(spec.Engines)
	if err != nil || resolved[0].Options["Hash"] != "16" {
		t.Fatalf("saved options lost: %+v %v", resolved, err)
	}
	id, err := mgr.Start(spec)
	if err != nil {
		t.Fatal(err)
	}
	wait := func(id string, predicate func(TournamentSummary) bool) TournamentSummary {
		t.Helper()
		deadline := time.Now().Add(20 * time.Second)
		for time.Now().Before(deadline) {
			s, err := mgr.Get(id)
			if err != nil {
				t.Fatal(err)
			}
			if predicate(s) {
				return s
			}
			time.Sleep(20 * time.Millisecond)
		}
		t.Fatal("match transition timed out")
		return TournamentSummary{}
	}
	deadline := time.Now().Add(10 * time.Second)
	sawLive := false
	for time.Now().Before(deadline) {
		d, err := mgr.GetGameDetail(id, 1)
		if err == nil && len(d.Moves) > 0 {
			sawLive = d.Result == "*"
			break
		}
		time.Sleep(10 * time.Millisecond)
	}
	if !sawLive {
		t.Fatal("never observed a live game with real moves")
	}
	done := wait(id, func(s TournamentSummary) bool { return s.Status != "running" })
	if done.Status != "done" || done.GamesPlayed != 1 {
		t.Fatalf("bad completion: %+v", done)
	}
	mgr.wg.Wait()
	detail, err := mgr.GetGameDetail(id, 1)
	if err != nil || len(detail.Moves) != 20 || detail.Moves[0].SAN == "" || detail.Moves[0].FEN == "" {
		t.Fatalf("incomplete replay: %+v %v", detail, err)
	}
	pgn, err := mgr.GetTournamentPGN(id)
	if err != nil || !strings.Contains(pgn, "[Event \"Rungine match\"]") || !strings.Contains(pgn, "1/2-1/2") {
		t.Fatalf("invalid export: %s %v", pgn, err)
	}
	// Stop while thinking, then prove final state and records survive reopening.
	spec.TimeControlMs = 1000
	id2, err := mgr.Start(spec)
	if err != nil {
		t.Fatal(err)
	}
	time.Sleep(100 * time.Millisecond)
	if err := mgr.Stop(id2); err != nil {
		t.Fatal(err)
	}
	stopped := wait(id2, func(s TournamentSummary) bool { return s.Status != "running" })
	if stopped.Status != "stopped" {
		t.Fatalf("bad stop: %+v", stopped)
	}
	mgr.Shutdown()
	db.Close()
	db2, err := database.Open(filepath.Join(root, "rungine.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db2.Close()
	reopened := newTournamentManager(installer, db2)
	if err := reopened.hydrateFromDB(context.Background()); err != nil {
		t.Fatal(err)
	}
	replay, err := reopened.GetGameDetail(id, 1)
	if err != nil || replay.PGN != detail.PGN || len(replay.Moves) != 20 {
		t.Fatalf("saved replay differs: %+v %v", replay, err)
	}
	if err := reopened.Stop(id); err != nil {
		t.Fatal(err)
	} // Previously panicked: no cancel function after hydration.
	// A missing executable must become an error, not a completed game.
	spec.Engines[0].ID = "not-installed"
	if _, err := mgr.Start(spec); err == nil {
		t.Fatal("missing engine accepted")
	}
}
