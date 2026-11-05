package fen_test

import (
	"errors"
	"strconv"
	"strings"
	"testing"

	"rungine/internal/fen"
)

func TestCounterContractRejectsMalformed(t *testing.T) {
	const board = "8/8/8/8/8/8/8/8"
	const prefix = board + " w - - "
	// One above the largest representable int, on either supported word size.
	overflow := "9223372036854775808"
	if strconv.IntSize == 32 {
		overflow = "2147483648"
	}
	cases := []struct {
		name, input string
		want        error
	}{
		{"halfmove overflow", prefix + overflow + " 1", fen.ErrInvalidHalfmove},
		{"fullmove overflow", prefix + "0 " + overflow, fen.ErrInvalidFullmove},
		{"huge halfmove", prefix + strings.Repeat("9", 100) + " 1", fen.ErrInvalidHalfmove},
		{"huge fullmove", prefix + "0 " + strings.Repeat("9", 100), fen.ErrInvalidFullmove},
		{"negative halfmove", prefix + "-1 1", fen.ErrInvalidHalfmove},
		{"negative fullmove", prefix + "0 -1", fen.ErrInvalidFullmove},
		{"negative zero halfmove", prefix + "-0 1", fen.ErrInvalidHalfmove},
		{"zero fullmove", prefix + "0 0", fen.ErrInvalidFullmove},
		{"signed halfmove", prefix + "+1 1", fen.ErrInvalidHalfmove},
		{"signed fullmove", prefix + "0 +1", fen.ErrInvalidFullmove},
		{"fractional halfmove", prefix + "1.5 1", fen.ErrInvalidHalfmove},
		{"fractional fullmove", prefix + "0 1.5", fen.ErrInvalidFullmove},
		{"nondecimal halfmove", prefix + "0x10 1", fen.ErrInvalidHalfmove},
		{"nondecimal fullmove", prefix + "0 0x10", fen.ErrInvalidFullmove},
		{"halfmove suffix", prefix + "1x 1", fen.ErrInvalidHalfmove},
		{"fullmove suffix", prefix + "0 1x", fen.ErrInvalidFullmove},
		{"unicode halfmove", prefix + "１ 1", fen.ErrInvalidHalfmove},
		{"unicode fullmove", prefix + "0 １", fen.ErrInvalidFullmove},
		{"rank zero", "80/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"rank nine", "9/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"rank underflow", "7/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"rank overflow", "81/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"piece after full rank", "8K/8/8/8/8/8/8/8 w - - 0 1", fen.ErrInvalidPiecePlacement},
		{"extra field", prefix + "0 1 extra", fen.ErrInvalidFEN},
		{"extra numeric fields", prefix + "0 1 2 3", fen.ErrInvalidFEN},
		{"missing fields", board + " w -", fen.ErrInvalidFEN},
		{"bad side", board + " x - - 0 1", fen.ErrInvalidSideToMove},
		{"bad castling", board + " w X - 0 1", fen.ErrInvalidCastling},
		{"bad en passant", board + " w - e4 0 1", fen.ErrInvalidEnPassant},
	}
	classes := []error{fen.ErrInvalidFEN, fen.ErrInvalidPiecePlacement, fen.ErrInvalidSideToMove,
		fen.ErrInvalidCastling, fen.ErrInvalidEnPassant, fen.ErrInvalidHalfmove, fen.ErrInvalidFullmove}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			pos, err := fen.Parse(tc.input)
			if pos != nil {
				t.Errorf("failed parse returned a usable position: %+v", pos)
			}
			for _, class := range classes {
				if errors.Is(err, class) != (class == tc.want) {
					t.Errorf("error = %v; expected only class %v, checking %v", err, tc.want, class)
				}
			}
		})
	}
}

func TestCounterContractValidAnalysisPositions(t *testing.T) {
	const empty = "8/8/8/8/8/8/8/8"
	maxInt := int(^uint(0) >> 1)
	maxText := strconv.Itoa(maxInt)
	var analysisBoard [64]fen.Piece
	analysisBoard[0] = fen.WhitePawn
	analysisBoard[63] = fen.BlackKing
	cases := []struct {
		name, input, serialized string
		want                    fen.Position
	}{
		{"four fields", empty + " w - -", empty + " w - - 0 1",
			fen.Position{EnPassant: fen.NoSquare, FullmoveNum: 1}},
		{"five fields", empty + " b - - 17", empty + " b - - 17 1",
			fen.Position{SideToMove: fen.Black, EnPassant: fen.NoSquare, HalfmoveClock: 17, FullmoveNum: 1}},
		{"int boundary", empty + " w - - " + maxText + " " + maxText, empty + " w - - " + maxText + " " + maxText,
			fen.Position{EnPassant: fen.NoSquare, HalfmoveClock: maxInt, FullmoveNum: maxInt}},
		{"leading zeros and whitespace", "\t" + empty + "  w - - 000 001\n", empty + " w - - 0 1",
			fen.Position{EnPassant: fen.NoSquare, FullmoveNum: 1}},
		// Syntax parsing deliberately does not require kings, legal pawn ranks,
		// reachable castling rights, or a pawn behind the en passant target.
		{"unreachable analysis", "7k/8/8/8/8/8/8/P7 b Kq e3 42 7", "7k/8/8/8/8/8/8/P7 b Kq e3 42 7",
			fen.Position{Board: analysisBoard, SideToMove: fen.Black, Castling: fen.WhiteKingSide | fen.BlackQueenSide,
				EnPassant: 20, HalfmoveClock: 42, FullmoveNum: 7}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			pos, err := fen.Parse(tc.input)
			if err != nil || pos == nil {
				t.Fatalf("Parse(%q) = %v, %v", tc.input, pos, err)
			}
			if *pos != tc.want {
				t.Errorf("parsed position = %+v, want %+v", *pos, tc.want)
			}
			if got := pos.String(); got != tc.serialized {
				t.Errorf("serialization = %q, want %q", got, tc.serialized)
			}
			again, err := fen.Parse(tc.serialized)
			if err != nil || again == nil || *again != tc.want {
				t.Errorf("canonical parse = %+v, %v; want %+v", again, err, tc.want)
			}
		})
	}
}
