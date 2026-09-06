package main

import "testing"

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
