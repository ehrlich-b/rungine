package chess_test

import (
	"errors"
	"strings"
	"testing"

	"rungine/internal/chess"
	"rungine/internal/fen"
)

func TestFromFENRejectsMalformedSyntax(t *testing.T) {
	const prefix = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - "
	cases := []struct {
		name, input string
		want        error
	}{
		{"negative zero", prefix + "-0 1", fen.ErrInvalidHalfmove},
		{"signed halfmove", prefix + "+1 1", fen.ErrInvalidHalfmove},
		{"signed fullmove", prefix + "0 +1", fen.ErrInvalidFullmove},
		{"negative halfmove", prefix + "-1 1", fen.ErrInvalidHalfmove},
		{"negative fullmove", prefix + "0 -1", fen.ErrInvalidFullmove},
		{"halfmove overflow", prefix + strings.Repeat("9", 100) + " 1", fen.ErrInvalidHalfmove},
		{"fullmove overflow", prefix + "0 " + strings.Repeat("9", 100), fen.ErrInvalidFullmove},
		{"fullmove zero", prefix + "0 0", fen.ErrInvalidFullmove},
		{"rank zero", "80/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"rank nine", "9/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"extra fields", prefix + "0 1 extra", fen.ErrInvalidFEN},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			g, err := chess.FromFEN(tc.input)
			if !errors.Is(err, tc.want) || g != nil {
				t.Fatalf("FromFEN(%q) = %v, %v; want nil, %v", tc.input, g, err, tc.want)
			}
		})
	}
}

func TestFromFENPreservesAnalysisPositions(t *testing.T) {
	for _, input := range []string{
		fen.StartingFEN,
		"8/8/8/8/8/8/8/8 w - - 0 1",
		"7k/8/8/8/8/8/8/P7 b Kq e3 42 7",
	} {
		t.Run(input, func(t *testing.T) {
			g, err := chess.FromFEN(input)
			if err != nil || g == nil {
				t.Fatalf("FromFEN(%q) = %v, %v", input, g, err)
			}
			if got := g.FEN(); got != input {
				t.Fatalf("FEN() = %q, want %q", got, input)
			}
		})
	}
}
