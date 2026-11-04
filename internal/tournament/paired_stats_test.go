package tournament

import (
	"encoding/json"
	"fmt"
	"math"
	"os"
	"testing"

	"rungine/internal/chess"
)

// Expected values are produced independently by scripts/sprt_reference.py.
func TestSPRTReferenceVectors(t *testing.T) {
	type vector struct {
		Counts PentanomialCounts `json:"counts"`
		Elo0   float64           `json:"elo0"`
		Elo1   float64           `json:"elo1"`
		LLR    float64           `json:"llr"`
		NElo   float64           `json:"nelo"`
	}
	data, err := os.ReadFile("../../scripts/testdata/sprt_vectors.json")
	if err != nil {
		t.Fatal(err)
	}
	var vectors []vector
	if err := json.Unmarshal(data, &vectors); err != nil {
		t.Fatal(err)
	}
	if len(vectors) < 20 {
		t.Fatal("need at least 20 independent vectors")
	}
	for i, v := range vectors {
		got := (SPRTConfig{Elo0: v.Elo0, Elo1: v.Elo1, Alpha: .05, Beta: .05}).EvaluatePentanomial(v.Counts)
		stats := v.Counts.Statistics(.95)
		if math.IsNaN(got.LLR) || math.Abs(got.LLR-v.LLR) > 1e-6 {
			t.Errorf("vector %d LLR %.12g want %.12g", i, got.LLR, v.LLR)
		}
		if math.IsNaN(stats.NElo) || math.Abs(stats.NElo-v.NElo) > 1e-6 {
			t.Errorf("vector %d nElo %.12g want %.12g", i, stats.NElo, v.NElo)
		}
		vectors[i].LLR, vectors[i].NElo = got.LLR, stats.NElo
	}
	if path := os.Getenv("SPRT_GO_RESULTS"); path != "" {
		data, err := json.MarshalIndent(vectors, "", "  ")
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, data, 0644); err != nil {
			t.Fatal(err)
		}
	}
}

func TestPairedProgressOutOfOrder(t *testing.T) {
	c := SPRTConfig{Elo0: 0, Elo1: 10, Alpha: .05, Beta: .05, PairMode: true}
	pairings := BuildMatch(MatchSpec{White: EngineSpec{Name: "A"}, Black: EngineSpec{Name: "B"}, Games: 6, PairMode: true})
	outcomes := make([]GameOutcome, len(pairings))
	for i, p := range pairings {
		outcomes[i] = GameOutcome{Pairing: p, Result: &Result{Outcome: chess.Drawn}}
	}
	// Completion order interleaves pairs; the failure must not become a draw.
	outcomes[4].Err = ErrSchedulerStopped
	var latest SPRTResult
	stop := NewSPRTStopperWithProgress(c, "A", func(r SPRTResult) { latest = r }, nil)
	for _, i := range []int{3, 0, 5, 2, 4, 1} {
		stop(outcomes[i])
	}
	want := c.EvaluateOutcomes(outcomes, "A")
	if latest != want || latest.Pairs != 2 || latest.Games != 5 {
		t.Fatalf("got %+v want %+v", latest, want)
	}
	// Duplicate notifications cannot double count a scheduled game.
	stop(outcomes[0])
	if latest != want {
		t.Fatal("duplicate changed tally")
	}
}

func TestPairedStopperBoundaryAndInflight(t *testing.T) {
	c := SPRTConfig{Elo0: 0, Elo1: 100, Alpha: .05, Beta: .05, PairMode: true}
	pairings := BuildMatch(MatchSpec{White: EngineSpec{Name: "A"}, Black: EngineSpec{Name: "B"}, Games: 200, PairMode: true, StartGameNumber: 2})
	decisions := 0
	var last SPRTResult
	stop := NewSPRTStopperWithProgress(c, "A", func(r SPRTResult) { last = r }, func(SPRTResult) { decisions++ })
	for i, p := range pairings {
		result := chess.WhiteWins
		if i%2 == 1 {
			result = chess.BlackWins
		}
		stopped := stop(GameOutcome{Pairing: p, Result: &Result{Outcome: result}})
		if i == 0 && (stopped || last.Pairs != 0 || last.LLR != 0) {
			t.Fatal("stopped on incomplete pair")
		}
	}
	if decisions != 1 || last.Decision != SPRTAcceptH1 || last.Games != 200 || last.Pairs != 100 {
		t.Fatalf("decisions=%d result=%+v", decisions, last)
	}
}

func TestPairedProgressStartGameNumber(t *testing.T) {
	for _, start := range []int{1, 2, 17, 18} {
		for _, order := range [][]int{{0, 1, 2, 3, 4, 5}, {3, 2, 5, 0, 4, 1}, {5, 4, 3, 2, 1, 0}} {
			t.Run(fmt.Sprintf("start=%d/order=%v", start, order), func(t *testing.T) {
				c := SPRTConfig{Elo0: 0, Elo1: 10, Alpha: .05, Beta: .05, PairMode: true}
				pairings := BuildMatch(MatchSpec{
					White: EngineSpec{Name: "A"}, Black: EngineSpec{Name: "B"},
					Games: 6, PairMode: true, StartGameNumber: start,
					// Reuse the first opening as well as using a distinct opening:
					// matching neighboring completions by opening alone is ambiguous.
					Openings: []Opening{{StartMoves: []string{"e2e4"}}, {StartMoves: []string{"d2d4"}}},
				})
				results := []chess.Outcome{chess.WhiteWins, chess.Drawn, chess.BlackWins, chess.WhiteWins, chess.Drawn, chess.BlackWins}
				outcomes := make([]GameOutcome, len(pairings))
				for i, p := range pairings {
					outcomes[i] = GameOutcome{Pairing: p, Result: &Result{Outcome: results[i]}}
				}
				var latest SPRTResult
				stop := NewSPRTStopperWithProgress(c, "A", func(r SPRTResult) { latest = r }, nil)
				for _, i := range order {
					stop(outcomes[i])
				}
				want := c.EvaluateOutcomes(outcomes, "A")
				if latest != want || latest.Pairs != 3 || latest.LLR == 0 {
					t.Fatalf("live %+v != final %+v", latest, want)
				}
				stop(outcomes[order[0]])
				if latest != want {
					t.Fatal("duplicate changed tally")
				}
			})
		}
	}
}

func TestPairedStatistics(t *testing.T) {
	p := PentanomialCounts{10, 20, 30, 40, 50}
	s := p.Statistics(.95)
	mirror := PentanomialCounts{50, 40, 30, 20, 10}.Statistics(.95)
	if math.Abs(s.NElo+mirror.NElo) > 1e-12 || math.Abs(s.LOS+mirror.LOS-1) > 1e-12 {
		t.Fatal("asymmetric statistics")
	}
	if s.NEloLower >= s.NElo || s.NEloUpper <= s.NElo || s.LOS <= .5 {
		t.Fatalf("bad interval: %+v", s)
	}
	for _, p := range []PentanomialCounts{{}, {0, 0, 10, 0, 0}, {0, 0, 0, 0, 10}, {10, 0, 0, 0, 0}} {
		s := p.Statistics(.95)
		if !math.IsNaN(s.NElo) {
			t.Fatal("zero variance nElo must be undefined")
		}
	}
}

func TestMismatchedOpeningExcluded(t *testing.T) {
	games := []GameOutcome{outcome("A", "B", chess.Drawn), outcome("B", "A", chess.Drawn)}
	games[0].Pairing.GameNumber, games[1].Pairing.GameNumber = 1, 2
	games[1].Pairing.StartMoves = []string{"e2e4"}
	if MatchPentanomial(games, "A") != (PentanomialCounts{}) {
		t.Fatal("mixed openings counted")
	}
}
