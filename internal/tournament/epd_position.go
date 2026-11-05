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
	material := map[notchess.Color]map[notchess.PieceType]int{notchess.White: {}, notchess.Black: {}}
	bishops := map[notchess.Color][2]int{}
	for sq, piece := range board.SquareMap() {
		pieces[piece.Color()]++
		material[piece.Color()][piece.Type()]++
		if piece.Type() == notchess.Bishop {
			counts := bishops[piece.Color()]
			counts[(int(sq.File())+int(sq.Rank()))%2]++
			bishops[piece.Color()] = counts
		}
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
		counts := material[side.color]
		bc := bishops[side.color]
		promotions := max(0, counts[notchess.Queen]-1) + max(0, counts[notchess.Rook]-2) + max(0, counts[notchess.Knight]-2) + max(0, bc[0]-1) + max(0, bc[1]-1)
		if promotions > 8-pawns[side.color] {
			return fmt.Errorf("opening position requires too many %s promotions", side.name)
		}
	}
	if len(kings) != 2 {
		return fmt.Errorf("opening position requires one king per side")
	}
	for _, right := range []struct {
		color                  notchess.Color
		side                   notchess.Side
		kingSquare, rookSquare notchess.Square
		king, rook             notchess.Piece
	}{
		{notchess.White, notchess.KingSide, notchess.E1, notchess.H1, notchess.WhiteKing, notchess.WhiteRook},
		{notchess.White, notchess.QueenSide, notchess.E1, notchess.A1, notchess.WhiteKing, notchess.WhiteRook},
		{notchess.Black, notchess.KingSide, notchess.E8, notchess.H8, notchess.BlackKing, notchess.BlackRook},
		{notchess.Black, notchess.QueenSide, notchess.E8, notchess.A8, notchess.BlackKing, notchess.BlackRook},
	} {
		if pos.CastleRights().CanCastle(right.color, right.side) && (board.Piece(right.kingSquare) != right.king || board.Piece(right.rookSquare) != right.rook) {
			return fmt.Errorf("opening position castling right requires king and rook on starting squares")
		}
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
