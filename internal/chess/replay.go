package chess

import (
	"fmt"

	notchess "github.com/notnil/chess"
)

// Replay validates recorded moves without adjudicating draws. Recorded games
// may continue after a claimable draw or insufficient material; the arbiter's
// Game API still applies its usual draw rules to live games.
type Replay struct {
	position *notchess.Position
}

// NewReplay starts at fen, or the standard position when fen is empty.
func NewReplay(fen string) (*Replay, error) {
	pos := notchess.StartingPosition()
	if fen != "" {
		game, err := FromFEN(fen)
		if err != nil {
			return nil, err
		}
		pos = game.inner.Position()
	}
	return &Replay{position: pos}, nil
}

// PushSAN applies a legal SAN move. Illegal moves leave the position unchanged.
// Checkmate and stalemate have no legal continuations.
func (r *Replay) PushSAN(san string) error {
	move, err := notchess.AlgebraicNotation{}.Decode(r.position, san)
	if err != nil {
		return fmt.Errorf("chess: decode %q: %w", san, err)
	}
	// Decode selects from Position.ValidMoves, including king safety checks.
	r.position = r.position.Update(move)
	return nil
}

// FEN returns the replay's current position.
func (r *Replay) FEN() string { return r.position.String() }

// Reason reports checkmate or stalemate in the current position. Draw
// adjudication and recorded result tags do not affect position legality.
func (r *Replay) Reason() Reason {
	switch r.position.Status() {
	case notchess.Checkmate:
		return ReasonCheckmate
	case notchess.Stalemate:
		return ReasonStalemate
	default:
		return ReasonInProgress
	}
}
