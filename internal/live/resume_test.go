package live

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/tournament"
)

func TestResumeRepairsIndexAndMissingSnapshot(t *testing.T) {
	for _, finalFile := range []bool{false, true} {
		name := "missing snapshot"
		if finalFile {
			name = "final snapshot with stale index"
		}
		t.Run(name, func(t *testing.T) {
			f := testFeed(t, 2)
			p := pairing(1)
			moves := []tournament.MoveRecord{{Ply: 1, Side: chess.White, SAN: "e4", UCI: "e2e4"}, {Ply: 2, Side: chess.Black, SAN: "e5", UCI: "e7e5"}}
			result := &tournament.Result{Outcome: chess.Drawn, Moves: moves}
			outcome := tournament.GameOutcome{Pairing: p, Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
			if finalFile {
				if err := f.publish(Game{ID: 1, State: "running", Result: "*"}, false); err != nil {
					t.Fatal(err)
				}
				// Simulate failure after game JSON was replaced but before the
				// index was replaced. Preserve details not recoverable in PGN.
				moves[0].BestMoveAt = time.Unix(100, 0)
				moves[0].Elapsed = 123 * time.Microsecond
				g := Game{ID: 1, State: "finished", Result: "1/2-1/2", PGN: outcome.PGN, Moves: moves, WhiteClock: 17, BlackClock: 19}
				data, err := json.Marshal(g)
				if err != nil {
					t.Fatal(err)
				}
				if err := os.WriteFile(filepath.Join(f.dir, "game-1.json"), data, 0644); err != nil {
					t.Fatal(err)
				}
			}
			resumed, err := Resume(f.dir, f.cfg, outcome)
			if err != nil {
				t.Fatal(err)
			}
			g := readGame(t, resumed)
			if resumed.games[1].State != "finished" || resumed.games[1].Plies != 2 || g.Result != "1/2-1/2" || g.PGN != outcome.PGN {
				t.Fatalf("incomplete repair: %+v / %+v", g, resumed.games)
			}
			if finalFile && (g.WhiteClock != 17 || g.BlackClock != 19 || !g.Moves[0].BestMoveAt.Equal(time.Unix(100, 0)) || g.Moves[0].Elapsed != 123*time.Microsecond) {
				t.Fatalf("lost published details: %+v", g)
			}
			before, err := os.ReadFile(filepath.Join(f.dir, "game-1.json"))
			if err != nil {
				t.Fatal(err)
			}
			if _, err := Resume(f.dir, f.cfg, outcome); err != nil {
				t.Fatal(err)
			}
			after, err := os.ReadFile(filepath.Join(f.dir, "game-1.json"))
			if err != nil {
				t.Fatal(err)
			}
			if string(before) != string(after) {
				t.Fatal("resume rewrote an already completed snapshot")
			}
		})
	}
}

func TestResumePreservesCompletionRetentionAfterWriteFailure(t *testing.T) {
	f := testFeed(t, 2)
	outcomes := make([]tournament.GameOutcome, RetainedGames+2)
	for i := range outcomes {
		result := &tournament.Result{Outcome: chess.Drawn}
		outcomes[i] = tournament.GameOutcome{Pairing: pairing(i + 1), Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
	}
	if err := f.publish(Game{ID: 1, State: "running", Result: "*"}, false); err != nil {
		t.Fatal(err)
	}
	// Game 1 remains running while 2 through 66 finish and the oldest retire.
	for _, outcome := range outcomes[1:] {
		f.Start(outcome.Pairing)
		f.Complete(outcome)
	}
	dir := f.dir
	f.dir = filepath.Join(dir, "unavailable")
	f.Start(outcomes[0].Pairing)
	f.Complete(outcomes[0])
	f.dir = dir
	if f.Err() == nil {
		t.Fatal("expected transient final write failure")
	}
	// A checkpoint map can present results in any order, including game order.
	for attempt := 0; attempt < 2; attempt++ {
		resumed, err := Resume(dir, f.cfg, outcomes...)
		if err != nil {
			t.Fatal(err)
		}
		if len(resumed.games) != RetainedGames {
			t.Fatalf("retained %d games", len(resumed.games))
		}
		for id := 1; id <= len(outcomes); id++ {
			want := id == 1 || id >= 4
			_, present := resumed.games[id]
			_, statErr := os.Stat(filepath.Join(dir, fmt.Sprintf("game-%d.json", id)))
			if present != want || (statErr == nil) != want {
				t.Fatalf("attempt %d game %d: indexed=%v file error=%v want=%v", attempt, id, present, statErr, want)
			}
		}
		if g := readGame(t, resumed); g.State != "finished" || g.Result != "1/2-1/2" {
			t.Fatalf("stale repaired game: %+v", g)
		}
	}
}

func TestResumeRepairPreservesOldestCompletion(t *testing.T) {
	f := testFeed(t, 2)
	var outcomes []tournament.GameOutcome
	for id := 1; id <= RetainedGames; id++ {
		result := &tournament.Result{Outcome: chess.Drawn}
		outcome := tournament.GameOutcome{Pairing: pairing(id), Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
		outcomes = append(outcomes, outcome)
		f.Start(outcome.Pairing)
		f.Complete(outcome)
	}
	// Reconstructing a corrupt retained snapshot must not make it newest.
	oldest := f.games[1].UpdatedAt
	if err := os.WriteFile(filepath.Join(f.dir, "game-1.json"), []byte("{}"), 0644); err != nil {
		t.Fatal(err)
	}
	resumed, err := Resume(f.dir, f.cfg, outcomes...)
	if err != nil {
		t.Fatal(err)
	}
	if !resumed.games[1].UpdatedAt.Equal(oldest) {
		t.Fatal("repair refreshed completion time")
	}
	p := pairing(RetainedGames + 1)
	resumed.Start(p)
	resumed.Complete(tournament.GameOutcome{Pairing: p})
	if resumed.games[1].ID != 0 || resumed.games[2].ID != 2 {
		t.Fatal("repair changed eviction order")
	}
}

// A final snapshot can reach disk before its index update, even if the game
// finished before the first periodic publication. Keep that game discoverable.
func TestResumeFullWindowAfterFinalIndexWriteFailure(t *testing.T) {
	if os.Geteuid() == 0 {
		t.Skip("permission failure injection requires an unprivileged user")
	}
	for _, failedID := range []int{1, RetainedGames + 1} {
		t.Run(fmt.Sprintf("game-%d", failedID), func(t *testing.T) {
			f := testFeed(t, 2)
			var outcomes []tournament.GameOutcome
			outcomeFor := func(id int) tournament.GameOutcome {
				result := &tournament.Result{Outcome: chess.Drawn}
				return tournament.GameOutcome{Pairing: pairing(id), Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
			}
			// Leave an old snapshot behind as if the process crashed after retiring
			// it from the index, but before its file was removed.
			evicted := Game{ID: 100, State: "finished", Result: "1/2-1/2", UpdatedAt: time.Unix(1, 0)}
			evictedOutcome := outcomeFor(evicted.ID)
			evicted.PGN = evictedOutcome.PGN
			if err := f.atomicJSON("game-100.json", evicted); err != nil {
				t.Fatal(err)
			}
			outcomes = append(outcomes, evictedOutcome)
			oldestID := 0
			for id := 1; id <= RetainedGames+1; id++ {
				if id == failedID {
					continue
				}
				if oldestID == 0 {
					oldestID = id
				}
				o := outcomeFor(id)
				outcomes = append(outcomes, o)
				f.Start(o.Pairing)
				f.Complete(o)
			}
			failed := outcomeFor(failedID)
			outcomes = append(outcomes, failed)
			snapshot := Game{ID: failedID, State: "finished", Result: "1/2-1/2", PGN: failed.PGN, UpdatedAt: time.Now(), WhiteClock: 123, BlackClock: 456}
			// Stall publication after its snapshot write, then make only the index
			// destination unavailable. Existing files remain in place throughout.
			dir := f.dir
			f.mu.Lock()
			done := make(chan error, 1)
			go func() { done <- f.publish(snapshot, true) }()
			path := filepath.Join(dir, fmt.Sprintf("game-%d.json", failedID))
			deadline := time.Now().Add(time.Second)
			for {
				if _, err := os.Stat(path); err == nil {
					break
				}
				if time.Now().After(deadline) {
					f.mu.Unlock()
					t.Fatal("snapshot was not written")
				}
				time.Sleep(time.Millisecond)
			}
			if err := os.Chmod(dir, 0555); err != nil {
				f.mu.Unlock()
				t.Fatal(err)
			}
			f.mu.Unlock()
			writeErr := <-done
			if err := os.Chmod(dir, 0755); err != nil {
				t.Fatal(err)
			}
			if writeErr == nil {
				t.Fatal("expected final index write failure")
			}
			before, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			for attempt := 0; attempt < 2; attempt++ {
				resumed, err := Resume(dir, f.cfg, outcomes...)
				if err != nil {
					t.Fatal(err)
				}
				data, err := os.ReadFile(filepath.Join(dir, "index.json"))
				if err != nil {
					t.Fatal(err)
				}
				var index Index
				if err := json.Unmarshal(data, &index); err != nil {
					t.Fatal(err)
				}
				if len(index.Games) != RetainedGames || resumed.games[failedID].State != "finished" || resumed.games[oldestID].ID != 0 || resumed.games[100].ID != 0 {
					t.Fatalf("attempt %d: retained=%d recovered=%d oldest=%d evicted=%d", attempt, len(index.Games), resumed.games[failedID].ID, resumed.games[oldestID].ID, resumed.games[100].ID)
				}
				found := false
				for _, summary := range index.Games {
					if summary.ID == failedID {
						found = true
					}
				}
				if !found {
					t.Fatal("live viewer cannot discover final snapshot")
				}
				after, err := os.ReadFile(path)
				if err != nil || string(before) != string(after) {
					t.Fatalf("final snapshot details changed: %v", err)
				}
			}
		})
	}
}

func TestResumeUnindexedCompletionsInTimestampOrder(t *testing.T) {
	f := testFeed(t, 2)
	start := time.Now().Add(-time.Hour)
	var outcomes []tournament.GameOutcome
	for id := 1; id <= RetainedGames+2; id++ {
		result := &tournament.Result{Outcome: chess.Drawn}
		o := tournament.GameOutcome{Pairing: pairing(id), Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
		outcomes = append(outcomes, o)
		g := Game{ID: id, State: "finished", Result: "1/2-1/2", PGN: o.PGN, UpdatedAt: start.Add(time.Duration(id) * time.Second)}
		switch id {
		case 65:
			// These two snapshots never made it into the index. Game 66 finished
			// just after game 1; game 65 finished last. Reverse game-number order.
			g.UpdatedAt = start.Add(100 * time.Second)
			if err := f.atomicJSON("game-65.json", g); err != nil {
				t.Fatal(err)
			}
		case 66:
			g.UpdatedAt = start.Add(1500 * time.Millisecond)
			if err := f.atomicJSON("game-66.json", g); err != nil {
				t.Fatal(err)
			}
		default:
			if err := f.publish(g, true); err != nil {
				t.Fatal(err)
			}
		}
	}
	for attempt := 0; attempt < 2; attempt++ {
		resumed, err := Resume(f.dir, f.cfg, outcomes...)
		if err != nil {
			t.Fatal(err)
		}
		if len(resumed.games) != RetainedGames || resumed.games[1].ID != 0 || resumed.games[66].ID != 0 || resumed.games[2].ID != 2 || resumed.games[65].ID != 65 {
			t.Fatalf("attempt %d: wrong completion window: %v", attempt, resumed.completed)
		}
	}
}

func TestResumeMissingSnapshotsInCheckpointCompletionOrder(t *testing.T) {
	f := testFeed(t, 2)
	start := time.Now().Add(-time.Hour)
	var outcomes []tournament.GameOutcome
	for id := 1; id <= RetainedGames+2; id++ {
		at := start.Add(time.Duration(id) * time.Second)
		if id == 65 {
			at = start.Add(100 * time.Second)
		} else if id == 66 {
			at = start.Add(1500 * time.Millisecond)
		}
		result := &tournament.Result{Outcome: chess.Drawn, EndedAt: at}
		o := tournament.GameOutcome{Pairing: pairing(id), Result: result, PGN: tournament.RenderPGN(tournament.Config{}, result)}
		outcomes = append(outcomes, o)
		if id <= RetainedGames {
			if err := f.publish(Game{ID: id, State: "finished", Result: "1/2-1/2", PGN: o.PGN, UpdatedAt: at}, true); err != nil {
				t.Fatal(err)
			}
		}
	}
	// Neither missing game ever published a snapshot. Both checkpoint times
	// precede resume; reconstructing them must preserve their eviction order.
	for attempt := 0; attempt < 2; attempt++ {
		resumed, err := Resume(f.dir, f.cfg, outcomes...)
		if err != nil {
			t.Fatal(err)
		}
		if len(resumed.games) != RetainedGames || resumed.games[1].ID != 0 || resumed.games[66].ID != 0 || resumed.games[2].ID != 2 || resumed.games[65].ID != 65 {
			t.Fatalf("attempt %d: wrong completion window: %v", attempt, resumed.completed)
		}
		if !resumed.games[65].UpdatedAt.Equal(outcomes[64].Result.EndedAt) {
			t.Fatal("repair refreshed the checkpoint completion time")
		}
	}
}
