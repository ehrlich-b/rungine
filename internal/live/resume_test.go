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
