package main

import "testing"

func TestEvalUsesLastScoreAndWhitePerspective(t *testing.T) {
	events := []event{{Line: "go"}, {Stream: "stdout", Line: "info depth 1 score cp 42"}, {Stream: "stdout", Line: "info depth 2 score mate -3 pv e2e4"}, {Line: "bestmove"}}
	p := ply{STM: "black", GoEvent: 0, BestEvent: 3}
	if got := eval(p, events); got != "#3" {
		t.Fatalf("got %q", got)
	}
	p.BestEvent = 1
	if got := eval(p, events); got != "" {
		t.Fatalf("missing score: %q", got)
	}
	p.STM = "white"
	p.BestEvent = 2
	if got := eval(p, events); got != "0.42" {
		t.Fatalf("got %q", got)
	}
}
func TestClock(t *testing.T) {
	if got := clock(9305901384); got != "0:00:09.305" {
		t.Fatal(got)
	}
}
