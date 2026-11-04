package main

import (
	"flag"
	"os"
	"path/filepath"
	"reflect"
	"testing"

	"rungine/internal/tournament"
)

func TestOpeningFlagsSeededPairings(t *testing.T) {
	path := filepath.Join(t.TempDir(), "book.pgn")
	if err := os.WriteFile(path, []byte("1. e4 e5 *\n1. d4 d5 *\n1. c4 e5 *\n1. Nf3 d5 *\n"), 0600); err != nil {
		t.Fatal(err)
	}
	load := func(seed string, order string) []tournament.Opening {
		t.Helper()
		fs := flag.NewFlagSet("test", flag.ContinueOnError)
		o := registerOpeningFlags(fs)
		if err := fs.Parse([]string{"--openings", path, "--openings-format", "pgn", "--openings-order", order, "--seed", seed, "--plies", "2"}); err != nil {
			t.Fatal(err)
		}
		book, err := o.load()
		if err != nil {
			t.Fatal(err)
		}
		return book
	}
	a, b := load("42", "random"), load("42", "random")
	if !reflect.DeepEqual(a, b) {
		t.Fatal("same seed changed book order")
	}
	if reflect.DeepEqual(a, load("43", "random")) {
		t.Fatal("different seeds did not change order")
	}
	seq := load("43", "sequential")
	if seq[0].StartMoves[0] != "e2e4" || !reflect.DeepEqual(seq, load("42", "sequential")) {
		t.Fatal("sequential order changed")
	}
	pairings := tournament.BuildMatch(tournament.MatchSpec{White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}, Games: 8, PairMode: true, Openings: a})
	for i := 0; i < len(pairings); i += 2 {
		p, q := pairings[i], pairings[i+1]
		if !reflect.DeepEqual(p.StartMoves, q.StartMoves) || p.White.Name != q.Black.Name || p.Black.Name != q.White.Name {
			t.Fatal("opening pair did not reverse colors")
		}
	}
}

func TestOpeningFlagsEPDAndInvalidOptions(t *testing.T) {
	path := filepath.Join(t.TempDir(), "book.epd")
	if err := os.WriteFile(path, []byte("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - id \"Start\";\n"), 0600); err != nil {
		t.Fatal(err)
	}
	fs := flag.NewFlagSet("test", flag.ContinueOnError)
	o := registerOpeningFlags(fs)
	if err := fs.Parse([]string{"--openings", path}); err != nil {
		t.Fatal(err)
	}
	book, err := o.load()
	if err != nil || len(book) != 1 || book[0].Name != "Start" {
		t.Fatalf("EPD load: %v %v", book, err)
	}
	o.order = "bad"
	if _, err := o.load(); err == nil {
		t.Fatal("bad order accepted")
	}
	o.order = "sequential"
	o.format = "bad"
	if _, err := o.load(); err == nil {
		t.Fatal("bad format accepted")
	}
	o.format = "epd"
	o.plies = 0
	if _, err := o.load(); err == nil {
		t.Fatal("bad plies accepted")
	}
}
