package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"math"
	"sync"
	"time"

	"rungine/internal/tournament"
)

var progressJSON = flag.String("progress-json", "", "write match progress as NDJSON to FILE")

// Progress is emitted at most four times per second, plus one final event.
// The final event is delayed until in-flight games finish so its tally is exact.
type progressEvent struct {
	Games       int                          `json:"games"`
	Wins        int                          `json:"wins"`
	Draws       int                          `json:"draws"`
	Losses      int                          `json:"losses"`
	Pairs       int                          `json:"pairs"`
	Pentanomial tournament.PentanomialCounts `json:"pentanomial"`
	LLR         float64                      `json:"llr"`
	Lower       float64                      `json:"lower_bound"`
	Upper       float64                      `json:"upper_bound"`
	Decision    string                       `json:"decision"`
	Terminal    bool                         `json:"terminal"`
}

type progressWriter struct {
	mu       sync.Mutex
	encoder  *json.Encoder
	last     time.Time
	decision tournament.SPRTDecision
	finished bool
	err      error
}

func newProgressWriter(w io.Writer) *progressWriter {
	return &progressWriter{encoder: json.NewEncoder(w)}
}

func (p *progressWriter) observe(r tournament.SPRTResult) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.finished {
		return
	}
	if p.decision == tournament.SPRTContinue {
		p.decision = r.Decision
	}
	now := time.Now()
	if now.Sub(p.last) < 250*time.Millisecond {
		return
	}
	p.last = now
	p.write(r, "continue", false)
}

func (p *progressWriter) finish(r tournament.SPRTResult, cancelled bool) error {
	p.mu.Lock()
	defer p.mu.Unlock()
	if !p.finished {
		p.finished = true
		decision := "completed"
		if cancelled {
			decision = "cancelled"
		}
		if p.decision != tournament.SPRTContinue {
			decision = p.decision.String()
		}
		p.write(r, decision, true)
	}
	return p.err
}

func (p *progressWriter) write(r tournament.SPRTResult, decision string, terminal bool) {
	if p.err != nil {
		return
	}
	p.err = p.encoder.Encode(progressEvent{Games: r.Games, Wins: r.Wins, Draws: r.Draws, Losses: r.Losses,
		Pairs: r.Pairs, Pentanomial: r.Pentanomial, LLR: r.LLR, Lower: r.LowerBound, Upper: r.UpperBound,
		Decision: decision, Terminal: terminal})
}

func validateSPRT(c tournament.SPRTConfig) error {
	for _, v := range []float64{c.Elo0, c.Elo1, c.Alpha, c.Beta} {
		if math.IsNaN(v) || math.IsInf(v, 0) {
			return fmt.Errorf("--sprt values must be finite")
		}
	}
	if c.Elo0 >= c.Elo1 || c.Alpha <= 0 || c.Alpha >= 1 || c.Beta <= 0 || c.Beta >= 1 {
		return fmt.Errorf("--sprt requires elo0 < elo1 and alpha/beta in (0,1)")
	}
	// Extreme ratings round the logistic score to an endpoint in float64.
	for _, elo := range []float64{c.Elo0, c.Elo1} {
		score := 1 / (1 + math.Pow(10, -elo/400))
		if score <= 0 || score >= 1 {
			return fmt.Errorf("--sprt Elo is outside the numeric range")
		}
	}
	return nil
}
