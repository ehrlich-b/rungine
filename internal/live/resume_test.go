package live

import (
	"encoding/json"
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
