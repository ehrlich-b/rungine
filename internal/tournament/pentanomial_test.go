package tournament

import (
	"math"
	"rungine/internal/chess"
	"testing"
)

func TestMatchPentanomial(t *testing.T) {
	results := []chess.Outcome{chess.BlackWins, chess.WhiteWins, chess.Drawn, chess.WhiteWins, chess.Drawn, chess.Drawn, chess.WhiteWins, chess.Drawn, chess.WhiteWins, chess.BlackWins}
	outcomes := make([]GameOutcome, len(results))
	for i, result := range results {
		w, b := "A", "B"
		if i%2 == 1 {
			w, b = b, w
		}
		outcomes[i] = outcome(w, b, result)
		outcomes[i].Pairing.GameNumber = i + 1
	}
	got := MatchPentanomial(outcomes, "A")
	if got != (PentanomialCounts{1, 1, 1, 1, 1}) {
		t.Fatalf("counts = %v", got)
	}
	lo, mean, hi := got.ScoreInterval(.95)
	if mean != .5 || math.Abs(lo-(.5-1.96*math.Sqrt(.125/5))) > 1e-12 || math.Abs(hi-(.5+1.96*math.Sqrt(.125/5))) > 1e-12 {
		t.Fatalf("interval = %v %v %v", lo, mean, hi)
	}
	outcomes[1].Err = ErrSchedulerStopped
	if got := MatchPentanomial(outcomes, "A"); got[0] != 0 {
		t.Fatalf("failed pair counted: %v", got)
	}
}
