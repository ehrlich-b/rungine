package chess

import notchess "github.com/notnil/chess"

// Match the rules library's insufficient-material cases using its public
// board API, without allocating a square map on every move.
func insufficientMaterial(board *notchess.Board) bool {
	var bishops, knights int
	var kings uint8
	var bishopColors uint8
	for sq := notchess.A1; sq <= notchess.H8; sq++ {
		switch board.Piece(sq).Type() {
		case notchess.Pawn, notchess.Rook, notchess.Queen:
			return false
		case notchess.King:
			if board.Piece(sq).Color() == notchess.White {
				kings |= 1
			} else {
				kings |= 2
			}
		case notchess.Knight:
			knights++
		case notchess.Bishop:
			bishops++
			bishopColors |= 1 << ((int(sq.File()) + int(sq.Rank())) % 2)
		}
	}
	// The rules library permits kingless positions for tests.
	if kings != 3 {
		return false
	}
	return bishops+knights <= 1 || (knights == 0 && bishopColors != 3)
}
