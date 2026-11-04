package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"math"
	"testing"

	"rungine/internal/tournament"
)

func TestProgressBoundedWithOneTerminalDecision(t *testing.T) {
	var buf bytes.Buffer
	p := newProgressWriter(&buf)
	r := tournament.SPRTResult{Games: 1, Wins: 1, LowerBound: -3, UpperBound: 3}
	for i := 0; i < 1000; i++ {
		p.observe(r)
	}
	r.Games, r.Wins, r.Pairs, r.Decision = 40, 40, 20, tournament.SPRTAcceptH1
	p.observe(r)
	if err := p.finish(r, false); err != nil {
		t.Fatal(err)
	}
	p.observe(r)
	if err := p.finish(r, false); err != nil {
		t.Fatal(err)
	}
	decoder := json.NewDecoder(&buf)
	var events []progressEvent
	for decoder.More() {
		var e progressEvent
		if err := decoder.Decode(&e); err != nil {
			t.Fatal(err)
		}
		events = append(events, e)
	}
	if len(events) != 2 {
		t.Fatalf("emitted %d events for instantaneous burst", len(events))
	}
	if events[0].Terminal || events[0].Decision != "continue" {
		t.Fatal(events[0])
	}
	if !events[1].Terminal || events[1].Decision != "accept H1" || events[1].Games != 40 || events[1].Pairs != 20 {
		t.Fatal(events[1])
	}
}

func TestProgressCompletesOrCancelsWithoutBoundary(t *testing.T) {
	for _, cancelled := range []bool{false, true} {
		var buf bytes.Buffer
		p := newProgressWriter(&buf)
		if err := p.finish(tournament.SPRTResult{}, cancelled); err != nil {
			t.Fatal(err)
		}
		var e progressEvent
		if err := json.Unmarshal(buf.Bytes(), &e); err != nil {
			t.Fatal(err)
		}
		want := "completed"
		if cancelled {
			want = "cancelled"
		}
		if !e.Terminal || e.Decision != want {
			t.Fatal(e)
		}
	}
}

type failingWriter struct{}

func (failingWriter) Write([]byte) (int, error) { return 0, errors.New("disk write failed") }
func TestProgressPropagatesWriteFailure(t *testing.T) {
	p := newProgressWriter(failingWriter{})
	p.observe(tournament.SPRTResult{})
	if err := p.finish(tournament.SPRTResult{}, false); err == nil {
		t.Fatal("lost output error")
	}
}

func TestSPRTValidation(t *testing.T) {
	valid := tournament.SPRTConfig{Elo0: 0, Elo1: 5, Alpha: .05, Beta: .05}
	if err := validateSPRT(valid); err != nil {
		t.Fatal(err)
	}
	for _, bad := range []tournament.SPRTConfig{
		{Elo0: math.NaN(), Elo1: 5, Alpha: .05, Beta: .05},
		{Elo0: 0, Elo1: math.Inf(1), Alpha: .05, Beta: .05},
		{Elo0: 0, Elo1: 5, Alpha: 0, Beta: .05},
		{Elo0: 5, Elo1: 0, Alpha: .05, Beta: .05},
		{Elo0: 0, Elo1: 100000, Alpha: .05, Beta: .05},
	} {
		if err := validateSPRT(bad); err == nil {
			t.Fatalf("accepted %+v", bad)
		}
	}
}
