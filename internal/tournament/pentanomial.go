package tournament

import (
	"math"
	"slices"

	"rungine/internal/chess"
)

// PentanomialCounts counts completed two-game opening pairs by the
// candidate's combined score, from zero to two points in half-point steps.
type PentanomialCounts [5]int

// MatchPentanomial counts adjacent games in match schedule order. An
// incomplete, failed, or mismatched pair is excluded.
func MatchPentanomial(outcomes []GameOutcome, candidate string) PentanomialCounts {
	var counts PentanomialCounts
	for i := 0; i+1 < len(outcomes); i += 2 {
		a, b := outcomes[i], outcomes[i+1]
		if a.Pairing.White.Name != b.Pairing.Black.Name || a.Pairing.Black.Name != b.Pairing.White.Name || a.Pairing.GameNumber+1 != b.Pairing.GameNumber || a.Pairing.StartFEN != b.Pairing.StartFEN || !slices.Equal(a.Pairing.StartMoves, b.Pairing.StartMoves) {
			continue
		}
		x, ok1 := halfPoints(a, candidate)
		y, ok2 := halfPoints(b, candidate)
		if ok1 && ok2 {
			counts[x+y]++
		}
	}
	return counts
}

func halfPoints(o GameOutcome, candidate string) (int, bool) {
	if o.Err != nil || o.Result == nil || (o.Pairing.White.Name != candidate && o.Pairing.Black.Name != candidate) {
		return 0, false
	}
	switch o.Result.Outcome {
	case chess.Drawn:
		return 1, true
	case chess.WhiteWins:
		if o.Pairing.White.Name == candidate {
			return 2, true
		}
		return 0, true
	case chess.BlackWins:
		if o.Pairing.Black.Name == candidate {
			return 2, true
		}
		return 0, true
	}
	return 0, false
}

// ScoreInterval returns a normal-approximation confidence interval based on
// the variance of pair scores, preserving correlation within each opening.
func (p PentanomialCounts) ScoreInterval(confidence float64) (lo, mean, hi float64) {
	n := 0
	sum := 0.0
	for i, c := range p {
		n += c
		sum += float64(i*c) / 4
	}
	if n == 0 {
		return 0, 0.5, 1
	}
	mean = sum / float64(n)
	variance := 0.0
	for i, c := range p {
		variance += float64(c) * math.Pow(float64(i)/4-mean, 2)
	}
	se := math.Sqrt(variance / float64(n) / float64(n))
	z := zForConfidence(confidence)
	return math.Max(0, mean-z*se), mean, math.Min(1, mean+z*se)
}
