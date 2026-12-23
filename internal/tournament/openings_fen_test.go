package tournament

import (
	"os"
	"strings"
	"testing"
)

func TestPGNMalformedFENIsError(t *testing.T) {
	book := func(fen string) string {
		return "[Event \"x\"]\n[SetUp \"1\"]\n[FEN \"" + fen + "\"]\n\n1. Ra2 *\n"
	}
	// Two spaces: the castling field is missing.
	if _, err := LoadOpeningsFromPGN(strings.NewReader(book("4k3/8/8/8/8/8/8/R3K3 w  - 0 1")), 1); err == nil {
		t.Fatal("malformed FEN loaded")
	}
	got, err := LoadOpeningsFromPGN(strings.NewReader(book("4k3/8/8/8/8/8/8/R3K3 w - - 0 1")), 1)
	if err != nil || len(got) != 1 {
		t.Fatalf("valid FEN: %d openings, %v", len(got), err)
	}
}

func TestCommittedTourneyBook(t *testing.T) {
	f, err := os.Open("../../testdata/tourney/openings.pgn")
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	openings, err := LoadOpeningsFromPGN(f, 10)
	if err != nil {
		t.Fatal(err)
	}
	lines := map[string]bool{}
	for _, o := range openings {
		lines[strings.Join(o.StartMoves, " ")] = true
	}
	if len(openings) != 40 || len(lines) != 40 {
		t.Fatalf("want 40 distinct openings, got %d (%d distinct)", len(openings), len(lines))
	}
}
