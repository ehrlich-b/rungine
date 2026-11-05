package tournament

import (
	"encoding/json"
	"fmt"
	"os"
	"testing"

	"rungine/internal/chess"
)

// TestBrowserScoringReference is also a stdin/stdout oracle in the compiled
// test binary. The browser test feeds its exact result fixture to Go.
func TestBrowserScoringReference(t *testing.T) {
	if os.Getenv("RUNGINE_SCORING_ORACLE") != "1" {
		t.Skip("invoked by browser scoring parity test")
	}
	var input []struct{ White, Black, Result string }
	if err := json.NewDecoder(os.Stdin).Decode(&input); err != nil {
		t.Fatal(err)
	}
	outcomes := make([]GameOutcome, 0, len(input))
	for _, g := range input {
		outcomes = append(outcomes, GameOutcome{Pairing: Pairing{White: EngineSpec{Name: g.White}, Black: EngineSpec{Name: g.Black}}, Result: &Result{Outcome: chess.Outcome(g.Result)}})
	}
	type row struct {
		Name                       string
		Wins, Draws, Losses, Games int
		Points, Score              float64
		Elo                        [3]float64
	}
	rows := []row{}
	for _, p := range BuildStandings(outcomes).Players {
		lo, mid, hi := EloInterval(p.Wins, p.Draws, p.Losses, 0.95)
		rows = append(rows, row{p.Name, p.Wins, p.Draws, p.Losses, p.Games, p.Points, p.ScorePct(), [3]float64{lo, mid, hi}})
	}
	data, err := json.Marshal(rows)
	if err != nil {
		t.Fatal(err)
	}
	fmt.Printf("BROWSER_SCORING=%s\n", data)
}
