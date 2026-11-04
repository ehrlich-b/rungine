package tournament

import (
	"fmt"
	"math"
	"sync"
)

// SPRTConfig parameterises the Sequential Probability Ratio Test as
// used in engine development. Elo0 is the null hypothesis ("no
// improvement"); Elo1 is the alternative ("at least this much better").
// Alpha is the type-I error rate (false positive on Elo1); Beta is the
// type-II error rate (false negative on Elo0).
type SPRTConfig struct {
	Elo0  float64
	Elo1  float64
	Alpha float64
	Beta  float64
	// PairMode selects pentanomial GSPRT over completed opening pairs.
	PairMode bool
}

// SPRTDecision is the test outcome at a given sample size.
type SPRTDecision int

const (
	// SPRTContinue means more games are needed.
	SPRTContinue SPRTDecision = iota
	// SPRTAcceptH0 rejects the alternative ("the change is no better").
	SPRTAcceptH0
	// SPRTAcceptH1 accepts the alternative ("the change is at least Elo1 better").
	SPRTAcceptH1
)

func (d SPRTDecision) String() string {
	switch d {
	case SPRTContinue:
		return "continue"
	case SPRTAcceptH0:
		return "accept H0"
	case SPRTAcceptH1:
		return "accept H1"
	default:
		return fmt.Sprintf("SPRTDecision(%d)", int(d))
	}
}

// SPRTResult captures the test state after observing W/D/L.
type SPRTResult struct {
	LLR                        float64
	LowerBound                 float64
	UpperBound                 float64
	Decision                   SPRTDecision
	Games, Wins, Draws, Losses int
	Pairs                      int
	Pentanomial                PentanomialCounts
}

// Bounds returns the LLR bounds derived from Alpha/Beta.
// LLR <= lower → accept H0; LLR >= upper → accept H1.
func (c SPRTConfig) Bounds() (lower, upper float64) {
	lower = math.Log(c.Beta / (1 - c.Alpha))
	upper = math.Log((1 - c.Beta) / c.Alpha)
	return lower, upper
}

// Evaluate runs the SPRT test against observed W/D/L counts. Uses the
// trinomial-with-fixed-draw-rate formulation: the draw probability is
// estimated from observed games and held constant across the two
// hypotheses, so only wins and losses contribute to LLR.
func (c SPRTConfig) Evaluate(wins, draws, losses int) SPRTResult {
	res := SPRTResult{Games: wins + draws + losses, Wins: wins, Draws: draws, Losses: losses}
	res.LowerBound, res.UpperBound = c.Bounds()

	n := wins + draws + losses
	if n == 0 {
		res.Decision = SPRTContinue
		return res
	}

	drawRate := float64(draws) / float64(n)
	score0 := 1 / (1 + math.Pow(10, -c.Elo0/400))
	score1 := 1 / (1 + math.Pow(10, -c.Elo1/400))

	pw0 := score0 - 0.5*drawRate
	pl0 := 1 - drawRate - pw0
	pw1 := score1 - 0.5*drawRate
	pl1 := 1 - drawRate - pw1

	// All four probabilities must be strictly positive for the LLR to
	// be defined; this can fail when the draw rate is so high that one
	// of the score-implied win/loss probabilities goes non-positive
	// (typical with very small samples).
	if pw0 <= 0 || pl0 <= 0 || pw1 <= 0 || pl1 <= 0 {
		res.Decision = SPRTContinue
		return res
	}

	res.LLR = float64(wins)*math.Log(pw1/pw0) + float64(losses)*math.Log(pl1/pl0)

	switch {
	case res.LLR >= res.UpperBound:
		res.Decision = SPRTAcceptH1
	case res.LLR <= res.LowerBound:
		res.Decision = SPRTAcceptH0
	default:
		res.Decision = SPRTContinue
	}
	return res
}

// NewSPRTStopper returns a Scheduler.ShouldStop function that runs SPRT
// against the running W/D/L tally for candidateName as games complete.
// Once the SPRT decision is anything other than Continue, it returns
// true and further pairings are skipped. The optional onDecision
// callback is invoked once with the terminating result (also from a
// worker goroutine).
func NewSPRTStopper(c SPRTConfig, candidateName string, onDecision func(SPRTResult)) func(GameOutcome) bool {
	return NewSPRTStopperWithProgress(c, candidateName, nil, onDecision)
}

// NewSPRTStopperWithProgress is like NewSPRTStopper but also fires
// onProgress (if non-nil) after every relevant game with the current
// SPRTResult — useful for live LLR display in tournament UIs. Both
// callbacks are invoked from worker goroutines and must be safe for
// concurrent use. Calls happen in chronological game-completion order
// thanks to internal locking. LLR itself need not be monotonic.
func NewSPRTStopperWithProgress(c SPRTConfig, candidateName string, onProgress, onDecision func(SPRTResult)) func(GameOutcome) bool {
	var mu sync.Mutex
	var w, d, l int
	var decision SPRTDecision
	var counts PentanomialCounts
	pending := make(map[int]GameOutcome)
	seen := make(map[int]bool)
	return func(o GameOutcome) bool {
		points, valid := halfPoints(o, candidateName)
		if !valid {
			return false
		}
		mu.Lock()
		defer mu.Unlock()
		number := o.Pairing.GameNumber
		if number > 0 && seen[number] {
			return decision != SPRTContinue
		}
		if number > 0 {
			seen[number] = true
		}
		switch points {
		case 0:
			l++
		case 1:
			d++
		case 2:
			w++
		}
		if c.PairMode && number > 0 {
			key := o.Pairing.PairStartGameNumber
			if key == 0 {
				key = 2*((number-1)/2) + 1
			}
			if other, ok := pending[key]; ok {
				pair := []GameOutcome{other, o}
				if other.Pairing.GameNumber > number {
					pair[0], pair[1] = o, other
				}
				completed := MatchPentanomial(pair, candidateName)
				for i, n := range completed {
					counts[i] += n
				}
				delete(pending, key)
			} else {
				pending[key] = o
			}
		}
		res := c.Evaluate(w, d, l)
		if c.PairMode {
			res = c.EvaluatePentanomial(counts)
		}
		res.Games, res.Wins, res.Draws, res.Losses = w+d+l, w, d, l
		firstDecision := decision == SPRTContinue && res.Decision != SPRTContinue
		if firstDecision {
			decision = res.Decision
		}
		// In-flight games still update counts, but the first boundary crossing is final.
		res.Decision = decision
		if onProgress != nil {
			onProgress(res)
		}
		if firstDecision && onDecision != nil {
			onDecision(res)
		}
		return decision != SPRTContinue
	}
}

// EvaluateOutcomes is a convenience wrapper that aggregates a slice of
// GameOutcomes into W/D/L from the perspective of candidateName and
// runs the SPRT test. Outcomes that didn't involve candidateName, that
// errored, or that have a non-terminal result are skipped.
func (c SPRTConfig) EvaluateOutcomes(outcomes []GameOutcome, candidateName string) SPRTResult {
	var w, d, l int
	for _, o := range outcomes {
		points, valid := halfPoints(o, candidateName)
		if !valid {
			continue
		}
		switch points {
		case 0:
			l++
		case 1:
			d++
		case 2:
			w++
		}
	}
	r := c.Evaluate(w, d, l)
	if c.PairMode {
		r = c.EvaluatePentanomial(MatchPentanomial(outcomes, candidateName))
		r.Games, r.Wins, r.Draws, r.Losses = w+d+l, w, d, l
	}
	return r
}
