package tournament

import (
	"math"

	"rungine/internal/chess"
)

// EntrantElo is one entrant's record in its games against the first entrant.
type EntrantElo struct {
	Name                string
	Wins, Draws, Losses int

	// Elo is the point estimate relative to the first entrant and Low, High
	// its 95% interval from the win, draw and loss counts. A side that is
	// unbounded is infinite: a score of 0% or 100% fixes only one bound.
	Elo, Low, High float64
}

// Games returns the number of games counted.
func (e EntrantElo) Games() int { return e.Wins + e.Draws + e.Losses }

// EloAgainstFirst rates every entrant after order[0] from its games against
// order[0]. Entrants with no such game have a NaN estimate.
func EloAgainstFirst(outcomes []GameOutcome, order []string) []EntrantElo {
	if len(order) < 2 {
		return nil
	}
	out := make([]EntrantElo, 0, len(order)-1)
	for _, name := range order[1:] {
		e := EntrantElo{Name: name}
		for _, o := range outcomes {
			if o.Err != nil || o.Result == nil {
				continue
			}
			var white bool
			switch {
			case o.Pairing.White.Name == name && o.Pairing.Black.Name == order[0]:
				white = true
			case o.Pairing.Black.Name == name && o.Pairing.White.Name == order[0]:
			default:
				continue
			}
			switch o.Result.Outcome {
			case chess.Drawn:
				e.Draws++
			case chess.WhiteWins, chess.BlackWins:
				if (o.Result.Outcome == chess.WhiteWins) == white {
					e.Wins++
				} else {
					e.Losses++
				}
			}
		}
		e.Elo, e.Low, e.High = relativeElo(e.Wins, e.Draws, e.Losses)
		out = append(out, e)
	}
	return out
}

func relativeElo(wins, draws, losses int) (mid, lo, hi float64) {
	n := wins + draws + losses
	if n == 0 {
		return math.NaN(), math.Inf(-1), math.Inf(1)
	}
	// At 0% or 100% the variance is zero and the normal interval collapses,
	// so report the exact one-sided 95% bound of that many straight results.
	if losses == n || wins == n {
		limit := 1 - math.Pow(0.025, 1/float64(n))
		bound := -400 * math.Log10(1/limit-1)
		if losses == n {
			return math.Inf(-1), math.Inf(-1), bound
		}
		return math.Inf(1), -bound, math.Inf(1)
	}
	// All draws also have zero variance, so bound the rate of decisive games
	// instead, 95% as above, and let them all fall on either side.
	if draws == n {
		half := (1 - math.Pow(0.025, 1/float64(n))) / 2
		bound := -400 * math.Log10(1/(0.5+half)-1)
		return 0, -bound, bound
	}
	pLo, _, pHi := ScoreInterval(wins, draws, losses, 0.95)
	lo, mid, hi = EloInterval(wins, draws, losses, 0.95)
	if pLo <= 0 {
		lo = math.Inf(-1)
	}
	if pHi >= 1 {
		hi = math.Inf(1)
	}
	return mid, lo, hi
}
