package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/live"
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
	if ctx.Err() != nil || len(restored.state.Completed) != 1 || restored.state.Completed[1].PGN != "finished" || restored.state.Completed[1].EndedAt.IsZero() {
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
	if calls != 0 || len(outcomes) != 1 || outcomes[0].PGN != "finished" || !outcomes[0].Result.EndedAt.Equal(restored.state.Completed[1].EndedAt) {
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

func TestRecoveryRepairsFeedBeforeSkippingCompletedGame(t *testing.T) {
	dir := t.TempDir()
	statePath, feedDir := filepath.Join(dir, "state.json"), filepath.Join(dir, "live")
	cfg := tournament.SchedulerConfig{MaxPlies: 2, Concurrency: 1}
	feed, err := live.New(feedDir, cfg)
	if err != nil {
		t.Fatal(err)
	}
	p := tournament.Pairing{GameNumber: 1, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}
	// Retain the last pre-completion snapshot, as after a crash between the
	// checkpoint rename and the final snapshot write.
	for name, value := range map[string]any{
		"game-1.json": live.Game{ID: 1, State: "running", Result: "*", Moves: []tournament.MoveRecord{}},
		"index.json":  live.Index{Version: 1, Retained: live.RetainedGames, Games: []live.Summary{{ID: 1, State: "running", Result: "*"}}},
	} {
		data, err := json.Marshal(value)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(feedDir, name), data, 0644); err != nil {
			t.Fatal(err)
		}
	}
	r, err := newRecovery(statePath, false, []string{"--games=1"})
	if err != nil {
		t.Fatal(err)
	}
	cfg.OnGameComplete = feed.Complete
	r.hook(&cfg, func() {})
	o := tournament.GameOutcome{Pairing: p, Result: &tournament.Result{Outcome: chess.Drawn, Moves: []tournament.MoveRecord{{Ply: 1, Side: chess.White, SAN: "e4"}, {Ply: 2, Side: chess.Black, SAN: "e5"}}}}
	o.PGN = tournament.RenderPGN(tournament.Config{WhiteName: "A", BlackName: "B"}, o.Result)
	cfg.OnGameComplete(o)
	restored, err := newRecovery(statePath, true, nil)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := restored.resumeFeed(feedDir, cfg); err != nil {
		t.Fatal(err)
	}
	data, err := os.ReadFile(filepath.Join(feedDir, "game-1.json"))
	if err != nil {
		t.Fatal(err)
	}
	var game live.Game
	if err := json.Unmarshal(data, &game); err != nil {
		t.Fatal(err)
	}
	if game.State != "finished" || game.Result != "1/2-1/2" || len(game.Moves) != 2 || game.PGN != o.PGN {
		t.Fatalf("stale snapshot: %+v", game)
	}
	data, err = os.ReadFile(filepath.Join(feedDir, "index.json"))
	if err != nil {
		t.Fatal(err)
	}
	var index live.Index
	if err := json.Unmarshal(data, &index); err != nil {
		t.Fatal(err)
	}
	if len(index.Games) != 1 || index.Games[0].Plies != 2 || index.Games[0].Result != game.Result || index.Games[0].State != game.State {
		t.Fatalf("stale summary: %+v", index)
	}
	cfg.Factory = func(context.Context, tournament.EngineSpec) (*tournament.RunningEngine, error) {
		t.Fatal("restarted completed game")
		return nil, context.Canceled
	}
	sch, err := tournament.NewScheduler(cfg)
	if err != nil {
		t.Fatal(err)
	}
	got := restored.run(context.Background(), sch, []tournament.Pairing{p})
	if len(got) != 1 || got[0].PGN != o.PGN {
		t.Fatalf("lost checkpointed result: %+v", got)
	}
}

func TestRecoveryFullWindowCLI(t *testing.T) {
	dir := t.TempDir()
	runner := filepath.Join(dir, "tournament")
	if out, err := exec.Command("go", "build", "-p", "2", "-o", runner, ".").CombinedOutput(); err != nil {
		t.Fatalf("build: %v: %s", err, out)
	}
	feedDir := filepath.Join(dir, "live")
	if err := os.Mkdir(feedDir, 0755); err != nil {
		t.Fatal(err)
	}
	statePath := filepath.Join(dir, "state.json")
	r, err := newRecovery(statePath, false, []string{"--engine=A=" + runner, "--engine=B=" + runner, "--games=65", "--pair-mode=false", "--max-plies=2", "--live-dir=" + feedDir})
	if err != nil {
		t.Fatal(err)
	}
	index := live.Index{Version: 1, Retained: live.RetainedGames}
	writeJSON := func(name string, value any) {
		t.Helper()
		data, err := json.Marshal(value)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(feedDir, name), data, 0644); err != nil {
			t.Fatal(err)
		}
	}
	// The final index write failed: game 65 has a completed checkpoint and
	// snapshot but has never appeared in the index's full retention window.
	for id := 1; id <= live.RetainedGames+1; id++ {
		pairing := tournament.Pairing{GameNumber: id, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}
		result := &tournament.Result{Outcome: chess.Drawn, Moves: []tournament.MoveRecord{{Ply: 1, Side: chess.White, SAN: "e4", UCI: "e2e4"}, {Ply: 2, Side: chess.Black, SAN: "e5", UCI: "e7e5"}}}
		pgn := tournament.RenderPGN(tournament.Config{WhiteName: "A", BlackName: "B"}, result)
		r.state.Completed[id] = savedGame{Pairing: pairing, Outcome: chess.Drawn, PGN: pgn}
		at := time.Unix(int64(id), 0)
		writeJSON(fmt.Sprintf("game-%d.json", id), live.Game{ID: id, White: "A", Black: "B", State: "finished", Result: "1/2-1/2", PGN: pgn, Moves: result.Moves, UpdatedAt: at})
		if id <= live.RetainedGames {
			index.Games = append(index.Games, live.Summary{ID: id, White: "A", Black: "B", State: "finished", Result: "1/2-1/2", Plies: 2, UpdatedAt: at})
		}
	}
	writeJSON("index.json", index)
	if err := r.save(); err != nil {
		t.Fatal(err)
	}
	snapshotPath := filepath.Join(feedDir, "game-65.json")
	before, err := os.ReadFile(snapshotPath)
	if err != nil {
		t.Fatal(err)
	}
	for attempt := 0; attempt < 2; attempt++ {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		out, err := exec.CommandContext(ctx, runner, "--state", statePath, "--resume").CombinedOutput()
		cancel()
		if err != nil {
			t.Fatalf("resume %d: %v: %s", attempt, err, out)
		}
		data, err := os.ReadFile(filepath.Join(feedDir, "index.json"))
		if err != nil {
			t.Fatal(err)
		}
		if err := json.Unmarshal(data, &index); err != nil {
			t.Fatal(err)
		}
		if len(index.Games) != live.RetainedGames || index.Games[0].ID != 2 || index.Games[len(index.Games)-1].ID != 65 {
			t.Fatalf("resume %d: unpublished completion not discoverable: %+v", attempt, index.Games)
		}
		after, err := os.ReadFile(snapshotPath)
		if err != nil || string(before) != string(after) {
			t.Fatalf("resume %d changed final snapshot: %v", attempt, err)
		}
		t.Logf("CLI resume %d: exit 0, 64 indexed games (2..65), final snapshot unchanged; CLI binary used as engine was never started", attempt+1)
	}
}

func TestRecoveryFullWindowSnapshotFailureCLI(t *testing.T) {
	if os.Geteuid() == 0 {
		t.Skip("permission failure injection requires an unprivileged user")
	}
	runner := filepath.Join(t.TempDir(), "tournament")
	if out, err := exec.Command("go", "build", "-p", "2", "-o", runner, ".").CombinedOutput(); err != nil {
		t.Fatalf("build: %v: %s", err, out)
	}
	for _, failedID := range []int{1, live.RetainedGames + 1} {
		t.Run(fmt.Sprintf("game-%d", failedID), func(t *testing.T) {
			dir := t.TempDir()
			feedDir, statePath := filepath.Join(dir, "live"), filepath.Join(dir, "state.json")
			cfg := tournament.SchedulerConfig{MaxPlies: 2, Concurrency: 1}
			feed, err := live.New(feedDir, cfg)
			if err != nil {
				t.Fatal(err)
			}
			r, err := newRecovery(statePath, false, []string{"--engine=A=" + runner, "--engine=B=" + runner, "--games=66", "--pair-mode=false", "--max-plies=2", "--live-dir=" + feedDir})
			if err != nil {
				t.Fatal(err)
			}
			cfg.OnGameComplete = feed.Complete
			r.hook(&cfg, func() { t.Error("checkpoint failed") })
			finish := func(id int) {
				p := tournament.Pairing{GameNumber: id, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}
				result := &tournament.Result{Outcome: chess.Drawn, EndedAt: time.Now(), Moves: []tournament.MoveRecord{{Ply: 1, Side: chess.White, SAN: "e4", UCI: "e2e4"}, {Ply: 2, Side: chess.Black, SAN: "e5", UCI: "e7e5"}}}
				feed.Start(p)
				for _, move := range result.Moves {
					feed.Move(p, move, "")
				}
				cfg.OnGameComplete(tournament.GameOutcome{Pairing: p, Result: result, PGN: tournament.RenderPGN(tournament.Config{WhiteName: "A", BlackName: "B"}, result)})
			}
			// A high-numbered game was genuinely evicted; game numbers cannot
			// distinguish it from the completion whose snapshot was never written.
			finish(66)
			oldest := 1
			if failedID == 1 {
				oldest = 2
			}
			for id := 1; id <= 65; id++ {
				if id != failedID {
					finish(id)
				}
			}
			if feed.Err() != nil {
				t.Fatal(feed.Err())
			}
			// Checkpoint writes use a sibling directory and still succeed. The
			// final live snapshot fails before this game ever enters the index.
			if err := os.Chmod(feedDir, 0555); err != nil {
				t.Fatal(err)
			}
			finish(failedID)
			if err := os.Chmod(feedDir, 0755); err != nil {
				t.Fatal(err)
			}
			if feed.Err() == nil || r.err != nil {
				t.Fatalf("snapshot error=%v checkpoint error=%v", feed.Err(), r.err)
			}
			snapshotPath := filepath.Join(feedDir, fmt.Sprintf("game-%d.json", failedID))
			if _, err := os.Stat(snapshotPath); !os.IsNotExist(err) {
				t.Fatalf("snapshot unexpectedly published: %v", err)
			}
			var before []byte
			for attempt := 0; attempt < 2; attempt++ {
				ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
				out, err := exec.CommandContext(ctx, runner, "--state", statePath, "--resume").CombinedOutput()
				cancel()
				if err != nil {
					t.Fatalf("resume %d: %v: %s", attempt, err, out)
				}
				data, err := os.ReadFile(filepath.Join(feedDir, "index.json"))
				if err != nil {
					t.Fatal(err)
				}
				var index live.Index
				if err := json.Unmarshal(data, &index); err != nil {
					t.Fatal(err)
				}
				found := false
				for _, summary := range index.Games {
					if summary.ID == oldest || summary.ID == 66 {
						t.Fatalf("resume %d resurrected retired game %d", attempt, summary.ID)
					}
					if summary.ID == failedID {
						found = summary.State == "finished" && summary.Result == "1/2-1/2" && summary.Plies == 2
					}
				}
				if len(index.Games) != live.RetainedGames || !found {
					t.Fatalf("resume %d: indexed %d games, recovered completion discoverable=%v", attempt, len(index.Games), found)
				}
				data, err = os.ReadFile(snapshotPath)
				if err != nil {
					t.Fatal(err)
				}
				var game live.Game
				if err := json.Unmarshal(data, &game); err != nil || game.PGN != r.state.Completed[failedID].PGN || len(game.Moves) != 2 || game.FEN == "" {
					t.Fatalf("incomplete reconstructed snapshot: %+v / %v", game, err)
				}
				if attempt > 0 && string(data) != string(before) {
					t.Fatal("second resume changed recovered snapshot")
				}
				before = data
				t.Logf("CLI resume %d: exit 0, 64 indexed games, game %d repaired, evicted games %d and 66 absent", attempt+1, failedID, oldest)
			}
		})
	}
}
