package main

import (
	"rungine/internal/chess"
	"rungine/internal/tournament"
	"testing"
	"time"
)

func TestCompletedDetailsPreserveReports(t *testing.T) {
	out := tournament.GameOutcome{
		Pairing: tournament.Pairing{White: tournament.EngineSpec{Name: "white"}, Black: tournament.EngineSpec{Name: "black"}},
		Result:  &tournament.Result{Outcome: chess.WhiteWins, Reason: chess.ReasonCheckmate, PlyCount: 4, WhiteClock: time.Second, Game: chess.NewGame(), Moves: []tournament.MoveRecord{{UCI: "e2e4"}}},
		PGN:     "[Result \"1-0\"]\n\n1. e4 e5 1-0\n",
	}
	before := tournament.BuildStandings([]tournament.GameOutcome{out}).String()
	pgn := out.PGN
	releaseCompletedDetails(out)
	after := tournament.BuildStandings([]tournament.GameOutcome{out}).String()
	if before != after || out.PGN != pgn || out.Result.PlyCount != 4 || out.Result.WhiteClock != time.Second || out.Result.Reason != chess.ReasonCheckmate {
		t.Fatalf("completed-game reports changed: %+v", out)
	}
}
