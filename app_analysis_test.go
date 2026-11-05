package main

import (
	"errors"
	"fmt"
	"reflect"
	"testing"

	"rungine/internal/fen"
)

func TestAnalysisRejectsMalformedFEN(t *testing.T) {
	const prefix = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - "
	cases := []struct {
		clocks string
		want   error
	}{
		{"-0 1", fen.ErrInvalidHalfmove},
		{"+1 1", fen.ErrInvalidHalfmove},
		{"0 +1", fen.ErrInvalidFullmove},
	}
	a := &App{}
	for _, tc := range cases {
		t.Run(tc.clocks, func(t *testing.T) {
			input := prefix + tc.clocks
			position, err := a.GetAnalysisPosition(input, nil)
			if !errors.Is(err, tc.want) || !reflect.DeepEqual(position, AnalysisMoveResult{}) {
				t.Errorf("GetAnalysisPosition = %+v, %v; want zero result, %v", position, err, tc.want)
			}
			position, err = a.ApplyAnalysisMove(input, nil, "e2e4")
			if !errors.Is(err, tc.want) || !reflect.DeepEqual(position, AnalysisMoveResult{}) {
				t.Errorf("ApplyAnalysisMove = %+v, %v; want zero result, %v", position, err, tc.want)
			}
			imported, err := a.ImportAnalysisPGN(fmt.Sprintf("[SetUp \"1\"]\n[FEN %q]\n\n1. e4 *", input))
			if !errors.Is(err, tc.want) || !reflect.DeepEqual(imported, AnalysisImportResult{}) {
				t.Errorf("ImportAnalysisPGN = %+v, %v; want zero result, %v", imported, err, tc.want)
			}
		})
	}
}

func TestAnalysisPreservesUnreachableFEN(t *testing.T) {
	a := &App{}
	// A missing king and a pawn on the first rank are useful analysis inputs.
	const input = "7k/8/8/8/8/8/8/P7 b Kq e3 42 7"
	position, err := a.GetAnalysisPosition(input, nil)
	if err != nil || position.FEN != input {
		t.Fatalf("GetAnalysisPosition = %+v, %v; want FEN %q", position, err, input)
	}
	imported, err := a.ImportAnalysisPGN(fmt.Sprintf("[SetUp \"1\"]\n[FEN %q]\n\n*", input))
	if err != nil || imported.RootFEN != input || len(imported.Nodes) != 0 {
		t.Fatalf("ImportAnalysisPGN = %+v, %v; want root %q and no moves", imported, err, input)
	}
}

func TestAnalysisMoveAndLegalMoves(t *testing.T) {
	a := &App{}
	start := "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
	r, err := a.ApplyAnalysisMove(start, nil, "e2e4")
	if err != nil {
		t.Fatal(err)
	}
	if len(r.SAN) != 1 || r.SAN[0] != "e4" {
		t.Fatalf("SAN = %v", r.SAN)
	}
	if r.FEN == start || len(r.LegalMoves) == 0 {
		t.Fatalf("bad result: %+v", r)
	}
	if _, err := a.ApplyAnalysisMove(start, nil, "e2e5"); err == nil {
		t.Fatal("expected illegal move error")
	}
}

func TestImportAnalysisPGNWithVariation(t *testing.T) {
	a := &App{}
	r, err := a.ImportAnalysisPGN(`[White "Ada"]
[Black "Grace"]

1. e4 (1. d4 d5) e5 2. Nf3 *`)
	if err != nil {
		t.Fatal(err)
	}
	if r.Title != "Ada – Grace" {
		t.Fatalf("title = %q", r.Title)
	}
	if len(r.Nodes) != 5 {
		t.Fatalf("nodes = %#v", r.Nodes)
	}
	if r.Nodes[0].UCI != "e2e4" {
		t.Fatalf("mainline first move = %q", r.Nodes[0].UCI)
	}
	found := false
	for _, node := range r.Nodes {
		if node.UCI == "d2d4" {
			found = true
			if node.ParentID != "root" {
				t.Fatalf("variation parent = %q", node.ParentID)
			}
		}
	}
	if !found {
		t.Fatal("d4 variation missing")
	}
}

func TestAnalysisSpecialMoves(t *testing.T) {
	a := &App{}
	tests := []struct{ name, fen, move, san string }{
		{"castle", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "e1g1", "O-O"},
		{"en passant", "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "e5d6", "exd6"},
		{"underpromotion", "4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7a8n", "a8=N"},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			r, err := a.ApplyAnalysisMove(tc.fen, nil, tc.move)
			if err != nil {
				t.Fatal(err)
			}
			if got := r.SAN[len(r.SAN)-1]; got != tc.san {
				t.Fatalf("SAN = %q", got)
			}
		})
	}
}

func TestAnalysisOptionalDrawContinuations(t *testing.T) {
	for _, tc := range []struct{ name, pgn string }{
		{"repetition", "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. e4 *"},
		{"fifty moves", "[FEN \"4k2r/8/8/8/8/8/8/R3K3 w - - 99 1\"]\n1. Ra2 Rh7 *"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			a := &App{}
			result, err := a.ImportAnalysisPGN(tc.pgn)
			if err != nil {
				t.Fatal(err)
			}
			moves := make([]string, 0, len(result.Nodes))
			for _, node := range result.Nodes {
				moves = append(moves, node.UCI)
			}
			if _, err := a.GetAnalysisPosition(result.RootFEN, moves); err != nil {
				t.Fatal(err)
			}
		})
	}
}
