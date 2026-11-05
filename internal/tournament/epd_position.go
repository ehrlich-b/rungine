package tournament

import (
	"cmp"
	"fmt"

	notchess "github.com/notnil/chess"
)

// FEN parsing checks notation, but does not establish position legality.
func validateOpeningPosition(fen string) error {
	var pos notchess.Position
	if err := pos.UnmarshalText([]byte(fen)); err != nil {
		return err
	}
	board := pos.Board()
	kings := map[notchess.Color]notchess.Square{}
	pawns := map[notchess.Color]int{}
	pieces := map[notchess.Color]int{}
	for sq, piece := range board.SquareMap() {
		pieces[piece.Color()]++
		switch piece.Type() {
		case notchess.King:
			if _, exists := kings[piece.Color()]; exists {
				return fmt.Errorf("opening position requires one king per side")
			}
			kings[piece.Color()] = sq
		case notchess.Pawn:
			pawns[piece.Color()]++
			if pawns[piece.Color()] > 8 {
				color := "white"
				if piece.Color() == notchess.Black {
					color = "black"
				}
				return fmt.Errorf("opening position has more than eight %s pawns", color)
			}
			if sq.Rank() == notchess.Rank1 || sq.Rank() == notchess.Rank8 {
				return fmt.Errorf("opening position pawn on back rank at %s", sq)
			}
		}
	}
	for _, side := range []struct {
		color notchess.Color
		name  string
	}{{notchess.White, "white"}, {notchess.Black, "black"}} {
		if pieces[side.color] > 16 {
			return fmt.Errorf("opening position has more than sixteen %s pieces", side.name)
		}
	}
	if len(kings) != 2 {
		return fmt.Errorf("opening position requires one king per side")
	}
	// The previous mover cannot have left its king attacked. This also
	// rejects adjacent kings and simultaneous checks; the active king may
	// legally be in check. Count attacks even when the attacker is pinned.
	target := kings[pos.Turn().Other()]
	for sq, piece := range board.SquareMap() {
		if piece.Color() == pos.Turn() && epdPieceAttacks(board, sq, target, piece) {
			return fmt.Errorf("opening position nonmoving king is in check")
		}
	}
	return nil
}

func epdPieceAttacks(board *notchess.Board, from, to notchess.Square, piece notchess.Piece) bool {
	dx, dy := int(to.File()-from.File()), int(to.Rank()-from.Rank())
	ax, ay := max(dx, -dx), max(dy, -dy)
	switch piece.Type() {
	case notchess.Pawn:
		forward := 1
		if piece.Color() == notchess.Black {
			forward = -1
		}
		return ax == 1 && dy == forward
	case notchess.Knight:
		return ax == 1 && ay == 2 || ax == 2 && ay == 1
	case notchess.King:
		return max(ax, ay) == 1
	case notchess.Bishop:
		if ax != ay {
			return false
		}
	case notchess.Rook:
		if dx != 0 && dy != 0 {
			return false
		}
	case notchess.Queen:
		if dx != 0 && dy != 0 && ax != ay {
			return false
		}
	default:
		return false
	}
	stepX, stepY := cmp.Compare(dx, 0), cmp.Compare(dy, 0)
	for x, y := int(from.File())+stepX, int(from.Rank())+stepY; x != int(to.File()) || y != int(to.Rank()); x, y = x+stepX, y+stepY {
		if board.Piece(notchess.NewSquare(notchess.File(x), notchess.Rank(y))) != notchess.NoPiece {
			return false
		}
	}
	return true
}
