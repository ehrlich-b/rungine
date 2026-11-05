package tournament

import (
	"slices"
	"strings"
	"testing"
)

const twoGamesPGN = `[Event "Test 1"]
[Opening "Italian"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 1-0

[Event "Test 2"]
[Opening "Sicilian"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 0-1
`

func TestLoadOpeningsFromPGNFromTwoGames(t *testing.T) {
	openings, err := LoadOpeningsFromPGN(strings.NewReader(twoGamesPGN), 6)
	if err != nil {
		t.Fatalf("LoadOpeningsFromPGN: %v", err)
	}
	if len(openings) != 2 {
		t.Fatalf("len(openings) = %d, want 2", len(openings))
	}

	// Game 1: Italian opening, 6 plies = e4 e5 Nf3 Nc6 Bc4 Bc5.
	wantItalian := []string{"e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"}
	if !slices.Equal(openings[0].StartMoves, wantItalian) {
		t.Errorf("openings[0].StartMoves = %v, want %v", openings[0].StartMoves, wantItalian)
	}
	if openings[0].Name != "Italian" {
		t.Errorf("openings[0].Name = %q, want %q", openings[0].Name, "Italian")
	}

	// Game 2: Sicilian, 6 plies.
	wantSicilian := []string{"e2e4", "c7c5", "g1f3", "d7d6", "d2d4", "c5d4"}
	if !slices.Equal(openings[1].StartMoves, wantSicilian) {
		t.Errorf("openings[1].StartMoves = %v, want %v", openings[1].StartMoves, wantSicilian)
	}
	if openings[1].Name != "Sicilian" {
		t.Errorf("openings[1].Name = %q, want %q", openings[1].Name, "Sicilian")
	}
}

func TestLoadOpeningsFromPGNSkipsShortGames(t *testing.T) {
	pgn := `[Event "Short"]

1. e4 e5 1-0

[Event "Long"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0
`
	openings, err := LoadOpeningsFromPGN(strings.NewReader(pgn), 6)
	if err != nil {
		t.Fatalf("LoadOpeningsFromPGN: %v", err)
	}
	if len(openings) != 1 {
		t.Fatalf("len(openings) = %d, want 1 (short game skipped)", len(openings))
	}
	if openings[0].Name != "Long" {
		t.Errorf("openings[0].Name = %q, want %q", openings[0].Name, "Long")
	}
}

func TestLoadOpeningsFromPGNFallsBackToEvent(t *testing.T) {
	// No Opening tag; loader uses Event as the opening name.
	pgn := `[Event "Friendly"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0
`
	openings, err := LoadOpeningsFromPGN(strings.NewReader(pgn), 6)
	if err != nil {
		t.Fatalf("LoadOpeningsFromPGN: %v", err)
	}
	if len(openings) != 1 || openings[0].Name != "Friendly" {
		t.Errorf("openings = %+v, want one with Name=Friendly", openings)
	}
}

func TestLoadOpeningsFromPGNRejectsBadSamplePly(t *testing.T) {
	if _, err := LoadOpeningsFromPGN(strings.NewReader(""), 0); err == nil {
		t.Error("samplePly=0 should error")
	}
	if _, err := LoadOpeningsFromPGN(strings.NewReader(""), -3); err == nil {
		t.Error("negative samplePly should error")
	}
}

func TestLoadOpeningsFromPGNEmptyInput(t *testing.T) {
	openings, err := LoadOpeningsFromPGN(strings.NewReader(""), 4)
	if err != nil {
		t.Fatalf("empty input: %v", err)
	}
	if len(openings) != 0 {
		t.Errorf("len(openings) = %d, want 0", len(openings))
	}
}

func TestLoadOpeningsFromPGNUsableInBuildMatch(t *testing.T) {
	// End-to-end: load openings from PGN, hand them to BuildMatch with
	// PairMode, confirm StartMoves propagate to pairings.
	openings, err := LoadOpeningsFromPGN(strings.NewReader(twoGamesPGN), 4)
	if err != nil {
		t.Fatalf("LoadOpeningsFromPGN: %v", err)
	}
	pairings := BuildMatch(MatchSpec{
		White:    EngineSpec{Name: "A"},
		Black:    EngineSpec{Name: "B"},
		Games:    4,
		Openings: openings,
		PairMode: true,
	})
	if len(pairings) != 4 {
		t.Fatalf("len(pairings) = %d, want 4", len(pairings))
	}
	// Pair mode: games 0 and 1 share opening 0 (Italian); games 2 and 3
	// share opening 1 (Sicilian).
	if !slices.Equal(pairings[0].StartMoves, pairings[1].StartMoves) {
		t.Errorf("pair-mode games 1-2 should share an opening")
	}
	if !slices.Equal(pairings[2].StartMoves, pairings[3].StartMoves) {
		t.Errorf("pair-mode games 3-4 should share an opening")
	}
	if slices.Equal(pairings[0].StartMoves, pairings[2].StartMoves) {
		t.Errorf("pair-mode games 1 and 3 should have different openings")
	}
}

func TestBookIllegalLines(t *testing.T) {
	for _, tc := range []struct {
		name, text string
		plies      int
		line       string
	}{
		{"illegal PGN", "[Event \"Bad\"]\n\n1. e4 e5\n2. Bh6 *", 2, "line 4"},
		{"short illegal PGN", "\n1. e5 *", 8, "line 2"},
		{"invalid FEN", "[Event \"Bad\"]\n[FEN \"broken\"]\n\n1. e4 *", 1, "line 2"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			_, err := LoadOpeningsFromPGN(strings.NewReader(tc.text), tc.plies)
			if err == nil || !strings.Contains(err.Error(), tc.line) {
				t.Fatalf("got %v; want %s", err, tc.line)
			}
		})
	}
	_, err := LoadOpeningsFromEPD(strings.NewReader("# comment\n\nbroken position\n"))
	if err == nil || !strings.Contains(err.Error(), "line 3") {
		t.Fatalf("EPD error: %v", err)
	}
}

func TestEPDBookCountersAndQuotedID(t *testing.T) {
	book, err := LoadOpeningsFromEPD(strings.NewReader("# book\n\nrnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - hmvc 7; fmvn 12; id \"Black; start\"; bm e5;\n"))
	if err != nil {
		t.Fatal(err)
	}
	if len(book) != 1 || book[0].Name != "Black; start" || !strings.HasSuffix(book[0].StartFEN, "7 12") {
		t.Fatalf("bad EPD: %+v", book)
	}
}

func TestEPDRejectsIllegalPositions(t *testing.T) {
	for _, tc := range []struct {
		name, position, reason string
	}{
		{"adjacent kings", "8/8/8/8/8/8/4k3/4K3 w - -", "nonmoving king is in check"},
		{"diagonally adjacent kings", "8/8/8/8/8/8/5k2/4K3 b - -", "nonmoving king is in check"},
		{"white pawn rank one", "4k3/8/8/8/8/8/8/P3K3 w - -", "pawn on back rank"},
		{"black pawn rank eight", "p3k3/8/8/8/8/8/8/4K3 b - -", "pawn on back rank"},
		{"rook check", "4k3/8/8/8/8/8/8/K3R3 w - -", "nonmoving king is in check"},
		{"bishop check", "7k/8/8/8/8/8/8/B3K3 w - -", "nonmoving king is in check"},
		{"queen check", "4k3/8/8/8/8/8/8/K3Q3 w - -", "nonmoving king is in check"},
		{"knight check", "4k3/8/5N2/8/8/8/8/4K3 w - -", "nonmoving king is in check"},
		{"white pawn check", "4k3/3P4/8/8/8/8/8/4K3 w - -", "nonmoving king is in check"},
		{"black pawn check", "4k3/8/8/8/8/8/3p4/4K3 b - -", "nonmoving king is in check"},
		{"pinned attacker", "8/8/8/8/4k3/8/4n3/4R1K1 b - -", "nonmoving king is in check"},
		{"missing king", "4k3/8/8/8/8/8/8/8 w - -", "one king per side"},
		{"extra king", "4k3/8/8/8/8/8/8/K3K3 w - -", "one king per side"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			// A valid first entry must not hide an illegal later entry or be
			// returned as a partially usable book.
			text := "# positions\n4k3/8/8/8/8/8/8/4K3 w - -\n" + tc.position + "\n"
			book, err := LoadOpeningsFromEPD(strings.NewReader(text))
			if err == nil || !strings.Contains(err.Error(), "line 3:") || !strings.Contains(err.Error(), tc.reason) || len(book) != 0 {
				t.Fatalf("book = %+v, error = %v; want line 3: %s and no book", book, err, tc.reason)
			}
		})
	}
}

func TestEPDAcceptsLegalPositions(t *testing.T) {
	for _, position := range []string{
		"4k3/8/8/8/8/8/8/K3R3 b - -",   // Only the active king is checked.
		"4k3/8/8/8/8/8/8/K3r3 w - -",   // Either color may be checked.
		"7k/6Q1/5K2/8/8/8/8/8 b - -",   // Checkmate is a legal position.
		"7k/5K2/6Q1/8/8/8/8/8 b - -",   // So is stalemate.
		"4k3/8/8/8/4p3/8/8/K3R3 w - -", // Blocked rook.
		"7k/8/8/8/3p4/8/8/B3K3 w - -",  // Blocked bishop.
		"8/5P2/4k3/8/8/8/8/4K3 w - -",  // Pawns do not attack backwards.
	} {
		book, err := LoadOpeningsFromEPD(strings.NewReader(position))
		if err != nil || len(book) != 1 {
			t.Errorf("position %s: book = %+v, error = %v", position, book, err)
		}
	}
}

func TestPGNBookCustomFENAndMissingResult(t *testing.T) {
	book, err := LoadOpeningsFromPGN(strings.NewReader("[FEN \"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 5\"]\n[Opening \"Custom\"]\n[ECO \"A00\"]\n1... e5\n[Opening \"Next\"]\n1. d4 *"), 1)
	if err != nil || len(book) != 2 {
		t.Fatalf("book: %+v %v", book, err)
	}
	if book[0].StartMoves[0] != "e7e5" || book[0].ECO != "A00" || book[1].Name != "Next" {
		t.Fatalf("lost metadata: %+v", book)
	}
}

func TestPGNFENPositionLegality(t *testing.T) {
	for _, tc := range []struct {
		name, fen, move, reason string
	}{
		{"nonmoving black checked", "4k3/8/8/8/8/8/8/K3R3 w - - 0 1", "Ka2", "nonmoving king is in check"},
		{"nonmoving white checked", "k3r3/8/8/8/8/8/8/4K3 b - - 0 1", "Ka7", "nonmoving king is in check"},
		{"adjacent kings", "8/8/8/8/8/8/4k3/4K3 w - - 0 1", "Kf1", "nonmoving king is in check"},
		{"back rank pawn", "4k3/8/8/8/8/8/8/P3K3 w - - 0 1", "Kf1", "pawn on back rank"},
		{"nine white pawns", "4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1", "a4", "more than eight white pawns"},
		{"active king checked", "4k3/8/8/8/8/8/8/K3R3 b - - 0 1", "Kd7", ""},
		{"valid start", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "e4", ""},
	} {
		t.Run(tc.name, func(t *testing.T) {
			text := "[Event \"Position\"]\n[FEN \"" + tc.fen + "\"]\n\n" + tc.move + " *"
			book, err := LoadOpeningsFromPGN(strings.NewReader(text), 1)
			if tc.reason == "" {
				if err != nil || len(book) != 1 || book[0].StartFEN != tc.fen {
					t.Fatalf("book = %+v, error = %v", book, err)
				}
			} else if err == nil || !strings.Contains(err.Error(), "line 2 FEN:") || !strings.Contains(err.Error(), tc.reason) || len(book) != 0 {
				t.Fatalf("book = %+v, error = %v; want line 2 FEN: %s", book, err, tc.reason)
			}
		})
	}
}

func TestEPDPawnCounts(t *testing.T) {
	for _, tc := range []struct {
		name, position, reason string
	}{
		{"nine white", "4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - -", "more than eight white pawns"},
		{"nine black", "4k3/pppppppp/p7/8/8/8/8/4K3 b - -", "more than eight black pawns"},
		{"eight each", "4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - -", ""},
		{"promoted piece", "4k3/pppppppp/8/8/8/Q7/1PPPPPPP/Q3K3 w - -", ""},
	} {
		t.Run(tc.name, func(t *testing.T) {
			book, err := LoadOpeningsFromEPD(strings.NewReader("# book\n" + tc.position))
			if tc.reason == "" {
				if err != nil || len(book) != 1 {
					t.Fatalf("book = %+v, error = %v", book, err)
				}
			} else if err == nil || !strings.Contains(err.Error(), "line 2:") || !strings.Contains(err.Error(), tc.reason) || len(book) != 0 {
				t.Fatalf("book = %+v, error = %v; want line 2: %s", book, err, tc.reason)
			}
		})
	}
}

func TestPGNOptionalDrawContinuations(t *testing.T) {
	for _, tc := range []struct {
		name, text  string
		plies, want int
		line        string
	}{
		{"threefold sampled prefix", "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. e4 *", 1, 1, ""},
		{"threefold full line", "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. e4 *", 9, 9, ""},
		{"fifty move continuation", "[FEN \"4k2r/8/8/8/8/8/8/R3K3 w - - 99 1\"]\n1. Ra2 Rh7 2. Ra3 *", 3, 3, ""},
		{"illegal after repetition", "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8\n5. e5 *", 1, 0, "line 2:"},
		{"illegal after mate", "1. f3 e5 2. g4 Qh4#\n3. a3 *", 1, 0, "line 2:"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			book, err := LoadOpeningsFromPGN(strings.NewReader(tc.text), tc.plies)
			if tc.line != "" {
				if err == nil || !strings.Contains(err.Error(), tc.line) || len(book) != 0 {
					t.Fatalf("book = %+v, error = %v; want %s", book, err, tc.line)
				}
			} else if err != nil || len(book) != 1 || len(book[0].StartMoves) != tc.want {
				t.Fatalf("book = %+v, error = %v", book, err)
			}
		})
	}
}

func TestMandatoryDrawContinuations(t *testing.T) {
	for _, tc := range []struct{ name, pgn string }{
		{"fivefold", "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. Nf3 Nf6 6. Ng1 Ng8 7. Nf3 Nf6 8. Ng1 Ng8\n9. e4 *"},
		{"seventy-five moves", "[FEN \"4k2r/8/8/8/8/8/8/R3K3 w - - 149 1\"]\n1. Ra2 Rh7 *"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			_, err := LoadOpeningsFromPGN(strings.NewReader(tc.pgn), 1)
			if err == nil || !strings.Contains(err.Error(), "line 2:") {
				t.Fatalf("expected line 2 error, got %v", err)
			}
		})
	}
}

func TestBookMaterialCounts(t *testing.T) {
	for _, tc := range []struct{ name, position, reason string }{
		{"seventeen white", "rnbqkbnr/pppppppp/8/8/8/N7/PPPPPPPP/RNBQKBNR w KQkq -", "more than sixteen white pieces"},
		{"seventeen black", "rnbqkbnr/pppppppp/n7/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -", "more than sixteen black pieces"},
		{"sixteen each", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -", ""},
		{"promoted material", "rnbqkbnr/pppppppp/8/8/8/Q7/1PPPPPPP/RNBQKBNR w KQkq -", ""},
	} {
		for _, format := range []string{"EPD", "PGN"} {
			t.Run(tc.name+"/"+format, func(t *testing.T) {
				var book []Opening
				var err error
				if format == "EPD" {
					book, err = LoadOpeningsFromEPD(strings.NewReader("# book\n" + tc.position))
				} else {
					book, err = LoadOpeningsFromPGN(strings.NewReader("[Event \"Position\"]\n[FEN \""+tc.position+" 0 1\"]\n\n1. e4 *"), 1)
				}
				if tc.reason == "" {
					if err != nil || len(book) != 1 {
						t.Fatalf("book = %+v, error = %v", book, err)
					}
					return
				}
				if err == nil || !strings.Contains(err.Error(), "line 2") || !strings.Contains(err.Error(), tc.reason) || len(book) != 0 {
					t.Fatalf("book = %+v, error = %v; want line 2 and %s", book, err, tc.reason)
				}
			})
		}
	}
}

func TestBookCastlingAndPromotions(t *testing.T) {
	for _, tc := range []struct{ name, position, reason string }{
		{"missing rook", "4k2r/8/8/8/8/8/8/4K3 w K -", "castling right"},
		{"missing king", "4k2r/8/8/8/8/8/8/3K3R w K -", "castling right"},
		{"black missing rook", "4k3/8/8/8/8/8/8/4K3 b q -", "castling right"},
		{"extra queen", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNQQKBNR w KQkq -", "too many white promotions"},
		{"black extra knight", "rnbqkbn1/pppppppp/8/8/8/n7/PPPPPPPP/RNBQKBNR b KQq -", "too many black promotions"},
		{"valid promotion", "rnbqkbnr/pppppppp/8/8/8/Q7/1PPPPPPP/RNBQKBNR w KQkq -", ""},
	} {
		for _, format := range []string{"EPD", "PGN"} {
			t.Run(tc.name+"/"+format, func(t *testing.T) {
				var book []Opening
				var err error
				if format == "EPD" {
					book, err = LoadOpeningsFromEPD(strings.NewReader("# book\n" + tc.position))
				} else {
					book, err = LoadOpeningsFromPGN(strings.NewReader("[Event \"Position\"]\n[FEN \""+tc.position+" 0 1\"]\n\n1. e4 *"), 1)
				}
				if tc.reason == "" {
					if err != nil || len(book) != 1 {
						t.Fatalf("book = %+v, error = %v", book, err)
					}
				} else if err == nil || !strings.Contains(err.Error(), "line 2") || !strings.Contains(err.Error(), tc.reason) || len(book) != 0 {
					t.Fatalf("book = %+v, error = %v; want line 2 and %s", book, err, tc.reason)
				}
			})
		}
	}
}
