package tournament

import (
	"math"
	"testing"

	"rungine/internal/chess"
)

// W50 D20 L10, n=80. score = (50 + 20/2)/80 = 0.75.
// variance = (50*0.25^2 + 20*0.25^2 + 10*0.75^2)/80 = 10/80 = 0.125.
// standard error = sqrt(0.125/80) = 0.0395285.
// score interval = 0.75 -/+ 1.96*0.0395285 = 0.672524, 0.827476.
// Elo = -400*log10(1/score - 1) = 125.011, 190.849, 272.362.
func TestEloIntervalHandComputed(t *testing.T) {
	near := func(got, want, tol float64) bool { return math.Abs(got-want) <= tol }
	pLo, p, pHi := ScoreInterval(50, 20, 10, 0.95)
	if !near(pLo, 0.672524, 1e-6) || !near(p, 0.75, 1e-12) || !near(pHi, 0.827476, 1e-6) {
		t.Fatalf("score interval %v %v %v", pLo, p, pHi)
	}
	lo, mid, hi := EloInterval(50, 20, 10, 0.95)
	if !near(lo, 125.011, 0.001) || !near(mid, 190.849, 0.001) || !near(hi, 272.362, 0.001) {
		t.Fatalf("Elo %v %v %v", lo, mid, hi)
	}
	// Swapping wins and losses mirrors the interval.
	lo, mid, hi = EloInterval(10, 20, 50, 0.95)
	if !near(lo, -272.362, 0.001) || !near(mid, -190.849, 0.001) || !near(hi, -125.011, 0.001) {
		t.Fatalf("mirrored Elo %v %v %v", lo, mid, hi)
	}
}

func TestEloIntervalAgainstFirst(t *testing.T) {
	var outcomes []GameOutcome
	add := func(white, black string, o chess.Outcome) {
		outcomes = append(outcomes, GameOutcome{
			Pairing: Pairing{White: EngineSpec{Name: white}, Black: EngineSpec{Name: black}},
			Result:  &Result{Outcome: o},
		})
	}
	for i := range 80 {
		add("first", "zero", chess.WhiteWins)
		add("full", "first", chess.WhiteWins)
		// even: 50 wins, 20 draws, 10 losses, colours alternating.
		result := chess.Drawn
		if i < 50 {
			result = chess.WhiteWins
		} else if i >= 70 {
			result = chess.BlackWins
		}
		if i%2 == 0 {
			add("even", "first", result)
		} else {
			switch result {
			case chess.WhiteWins:
				result = chess.BlackWins
			case chess.BlackWins:
				result = chess.WhiteWins
			}
			add("first", "even", result)
		}
	}
	add("zero", "full", chess.WhiteWins) // not against the first: ignored
	rows := EloAgainstFirst(outcomes, []string{"first", "zero", "full", "even"})

	// 0/80: the score limit is 1-0.025^(1/80) = 0.045059, Elo -530.4.
	zero, full, even := rows[0], rows[1], rows[2]
	if zero.Losses != 80 || zero.Games() != 80 || !math.IsInf(zero.Low, -1) || math.Abs(zero.High+530.4) > 0.1 {
		t.Fatalf("0%%: %+v", zero)
	}
	if full.Wins != 80 || !math.IsInf(full.High, 1) || math.Abs(full.Low-530.4) > 0.1 {
		t.Fatalf("100%%: %+v", full)
	}
	if even.Wins != 50 || even.Draws != 20 || even.Losses != 10 || math.Abs(even.Elo-190.849) > 0.001 {
		t.Fatalf("mixed: %+v", even)
	}
	// One draw short of 100%: the normal interval reaches 1, so it is open.
	if _, _, hi := relativeElo(9, 1, 0); !math.IsInf(hi, 1) {
		t.Fatalf("upper end %v", hi)
	}
}

// n draws of n games: the 95% bound on the decisive-game rate is
// d = 1 - 0.025^(1/n), the score interval 0.5 -/+ d/2, and
// Elo(p) = -400 log10(1/p - 1).
//
//	n=2: d = 1 - 0.158114 = 0.841886, upper score 0.920943, Elo 426.517
//	n=4: d = 1 - 0.397635 = 0.602365, upper score 0.801182, Elo 242.111
func TestEloIntervalAllDraws(t *testing.T) {
	for _, c := range []struct {
		draws int
		want  float64
	}{{2, 426.517}, {4, 242.111}} {
		mid, lo, hi := relativeElo(0, c.draws, 0)
		if mid != 0 || math.Abs(hi-c.want) > 0.001 || math.Abs(lo+c.want) > 0.001 {
			t.Errorf("0/%d/0: %v (%v to %v), want 0 -/+ %v", c.draws, mid, lo, hi, c.want)
		}
	}
}
