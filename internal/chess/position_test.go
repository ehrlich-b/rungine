package chess

import (
	"testing"

	notchess "github.com/notnil/chess"
)

// Exercise material transitions and terminal precedence through real moves,
// comparing with the original rules library rather than a second material
// implementation in the test.
func TestPositionRulesMatchReference(t *testing.T) {
	for _, tc := range []struct{ name, fen, move string }{
		{"bare kings", "7k/8/8/8/8/8/1r6/K7 w - - 0 1", "a1b2"},
		{"one bishop", "7k/8/8/8/8/8/1r6/KB6 w - - 0 1", "a1b2"},
		{"one knight", "7k/8/8/8/8/8/1r6/KN6 w - - 0 1", "a1b2"},
		{"two knights", "7k/8/8/8/8/N7/1r6/KN6 w - - 0 1", "a1b2"},
		{"same color bishops", "6bk/8/8/8/8/8/1r6/KB6 w - - 0 1", "a1b2"},
		{"opposite color bishops", "5b1k/8/8/8/8/8/1r6/KB6 w - - 0 1", "a1b2"},
		{"bishop and knight", "7k/8/8/8/8/8/1r6/KB3N2 w - - 0 1", "a1b2"},
		{"pawn", "7k/8/8/8/8/8/1rP5/K7 w - - 0 1", "a1b2"},
		{"rook", "7k/8/8/8/8/8/1r6/KR6 w - - 0 1", "a1b2"},
		{"knight promotion", "7k/P7/8/8/8/8/8/K7 w - - 0 1", "a7a8n"},
		{"queen promotion", "7k/P7/8/8/8/8/8/K7 w - - 0 1", "a7a8q"},
		{"stalemate before fifty moves", "k7/8/1QK5/8/8/8/8/8 w - - 99 1", "b6c7"},
		{"mate before fifty moves", "k7/8/1QK5/8/8/8/8/8 w - - 99 1", "b6b7"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			opt, err := notchess.FEN(tc.fen)
			if err != nil {
				t.Fatal(err)
			}
			ref := notchess.NewGame(opt)
			move, err := notchess.UCINotation{}.Decode(ref.Position(), tc.move)
			if err != nil {
				t.Fatal(err)
			}
			if err := ref.Move(move); err != nil {
				t.Fatal(err)
			}
			g, err := FromFEN(tc.fen)
			if err != nil {
				t.Fatal(err)
			}
			if err := g.PushUCI(tc.move); err != nil {
				t.Fatal(err)
			}
			if g.FEN() != ref.FEN() || string(g.Outcome()) != string(ref.Outcome()) || g.Reason() != methodReason(ref.Method()) {
				t.Fatalf("got %s %s %s; reference %s %s %s", g.FEN(), g.Outcome(), g.Reason(), ref.FEN(), ref.Outcome(), ref.Method())
			}
		})
	}
}

func TestRepetitionIdentity(t *testing.T) {
	const base = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1"
	key := func(fen string) string {
		g, err := FromFEN(fen)
		if err != nil {
			t.Fatal(err)
		}
		return positionKey(g.position)
	}
	for _, tc := range []struct {
		fen  string
		same bool
	}{
		{"r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 17 42", true},
		{"r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", false},
		{"r3k2r/8/8/8/8/8/8/R3K2R w Kkq - 0 1", false},
		{"r3k2r/8/8/8/8/8/8/R3K2R w KQkq e6 0 1", false},
		{"r3k2r/8/8/8/8/8/8/1R2K2R w KQkq - 0 1", false},
	} {
		if got := key(base) == key(tc.fen); got != tc.same {
			t.Errorf("position identity for %s: equal=%v, want %v", tc.fen, got, tc.same)
		}
	}
}
