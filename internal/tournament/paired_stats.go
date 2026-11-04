package tournament

import "math"

// PairedStatistics uses pairs as independent observations. NElo is normalized
// Elo: (800/ln(10)) * (score-0.5) / the per-game standard deviation,
// with the latter inferred as sqrt(2 * pair variance). The confidence interval
// holds the estimated variance fixed, as in Fishtest's normal approximation.
// For zero variance, NElo is undefined (NaN); LOS is the limiting probability.
type PairedStatistics struct {
	Pairs                      int
	Elo, EloLower, EloUpper    float64
	NElo, NEloLower, NEloUpper float64
	LOS                        float64
}

func (p PentanomialCounts) Statistics(confidence float64) PairedStatistics {
	lo, mean, hi := p.ScoreInterval(confidence)
	s := PairedStatistics{Elo: EloDelta(mean), EloLower: EloDelta(lo), EloUpper: EloDelta(hi), LOS: 0.5,
		NElo: math.NaN(), NEloLower: math.NaN(), NEloUpper: math.NaN()}
	variance := 0.0
	for i, n := range p {
		s.Pairs += n
		variance += float64(n) * math.Pow(float64(i)/4-mean, 2)
	}
	if s.Pairs == 0 {
		return s
	}
	variance /= float64(s.Pairs)
	if variance == 0 {
		if mean > 0.5 {
			s.LOS = 1
		} else if mean < 0.5 {
			s.LOS = 0
		}
		return s
	}
	se := math.Sqrt(variance / float64(s.Pairs))
	s.LOS = (1 + math.Erf((mean-0.5)/se/math.Sqrt2)) / 2
	scale := 800 / math.Log(10) / math.Sqrt(2*variance)
	s.NElo = scale * (mean - 0.5)
	s.NEloLower = s.NElo - scale*zForConfidence(confidence)*se
	s.NEloUpper = s.NElo + scale*zForConfidence(confidence)*se
	return s
}

// EvaluatePentanomial implements the logistic generalized SPRT described in
// https://github.com/official-stockfish/fishtest/wiki/Mathematics . It maximizes
// multinomial likelihood separately subject to each hypothesis's expected
// score. Elo0/Elo1 retain their logistic Elo units (not normalized Elo).
func (c SPRTConfig) EvaluatePentanomial(p PentanomialCounts) SPRTResult {
	r := SPRTResult{Pentanomial: p}
	r.LowerBound, r.UpperBound = c.Bounds()
	for _, n := range p {
		r.Pairs += n
	}
	if r.Pairs == 0 {
		return r
	}
	// Fishtest regularization: replace empty cells with 1e-3 observations.
	var f [5]float64
	n := 0.0
	for i, count := range p {
		f[i] = float64(count)
		if count == 0 {
			f[i] = 1e-3
		}
		n += f[i]
	}
	for i := range f {
		f[i] /= n
	}
	q0 := constrainedPairMLE(f, 1/(1+math.Pow(10, -c.Elo0/400)))
	q1 := constrainedPairMLE(f, 1/(1+math.Pow(10, -c.Elo1/400)))
	for i := range f {
		r.LLR += n * f[i] * math.Log(q1[i]/q0[i])
	}
	if r.LLR >= r.UpperBound {
		r.Decision = SPRTAcceptH1
	} else if r.LLR <= r.LowerBound {
		r.Decision = SPRTAcceptH0
	}
	return r
}

// The likelihood equations give q[i] = f[i]/(1+lambda*(x[i]-score)).
// The unique root is inside the interval where all denominators are positive.
func constrainedPairMLE(f [5]float64, score float64) (q [5]float64) {
	left, right := -1/(1-score), 1/score
	for k := 0; k < 100; k++ {
		lambda := (left + right) / 2
		sum := 0.0
		for i, v := range f {
			d := float64(i)/4 - score
			sum += v * d / (1 + lambda*d)
		}
		if sum > 0 {
			left = lambda
		} else {
			right = lambda
		}
	}
	lambda := (left + right) / 2
	for i, v := range f {
		q[i] = v / (1 + lambda*(float64(i)/4-score))
	}
	return q
}
