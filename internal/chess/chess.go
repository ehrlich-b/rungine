// Package chess provides chess game state for the tournament arbiter.
//
// It wraps github.com/notnil/chess to give the arbiter a focused, UCI-oriented
// API: load a position, push UCI moves, query outcome and termination reason.
// Threefold repetition and the fifty-move rule are auto-claimed when eligible.
package chess

import (
	"errors"
	"fmt"

	notchess "github.com/notnil/chess"

	"rungine/internal/fen"
)

// Outcome is the high-level game result.
type Outcome string

const (
	Ongoing   Outcome = "*"
	WhiteWins Outcome = "1-0"
	BlackWins Outcome = "0-1"
	Drawn     Outcome = "1/2-1/2"
)

// Reason explains why a game ended (or is ongoing).
type Reason string

const (
	ReasonInProgress    Reason = ""
	ReasonCheckmate     Reason = "checkmate"
	ReasonStalemate     Reason = "stalemate"
	ReasonInsufficient  Reason = "insufficient material"
	ReasonFiftyMove     Reason = "fifty-move rule"
	ReasonThreefold     Reason = "threefold repetition"
	ReasonResignation   Reason = "resignation"
	ReasonEngineFailure Reason = "engine failure"
	ReasonIllegalMove   Reason = "illegal move"
	ReasonTimeForfeit   Reason = "time forfeit"
	ReasonAdjudication  Reason = "adjudication"
)

// Side is "w" or "b".
type Side string

const (
	White Side = "w"
	Black Side = "b"
)

// Game holds chess state for a single in-progress or finished game.
type Game struct {
	position    *notchess.Position
	outcome     Outcome
	reason      Reason
	uciHistory  []string
	sanHistory  []string
	repetitions map[string]int
	startFEN    string
	lastCheck   bool
}

// NewGame returns a new game at the standard starting position.
func NewGame() *Game {
	return newGame(notchess.NewGame(), "")
}

// FromFEN returns a new game starting at the given FEN after validating its
// syntax. Syntax validation does not require a reachable chess position.
func FromFEN(text string) (*Game, error) {
	if _, err := fen.Parse(text); err != nil {
		return nil, fmt.Errorf("chess: parse FEN: %w", err)
	}
	opt, err := notchess.FEN(text)
	if err != nil {
		return nil, fmt.Errorf("chess: parse FEN: %w", err)
	}
	return newGame(notchess.NewGame(opt), text), nil
}

// PushUCI applies a move given in UCI long algebraic notation
// (e.g., "e2e4", "e1g1", "e7e8q"). It returns an error if the
// engine is finished or the move is illegal in the current position.
//
// After the move applies, threefold repetition and the fifty-move rule
// are auto-claimed if eligible.
func (g *Game) PushUCI(uci string) error {
	return g.pushUCI(uci, true)
}

// PushUCIWithoutDrawClaim applies a legal forced opening move without claiming
// optional threefold repetition or fifty-move draws. Mandatory game endings
// remain enforced, and history is retained for subsequent PushUCI calls.
func (g *Game) PushUCIWithoutDrawClaim(uci string) error {
	return g.pushUCI(uci, false)
}

func (g *Game) pushUCI(uci string, claimDraws bool) error {
	if g.Outcome() != Ongoing {
		return errors.New("chess: game is over")
	}
	move, err := notchess.UCINotation{}.Decode(g.position, uci)
	if err != nil {
		return fmt.Errorf("chess: decode %q: %w", uci, err)
	}
	if err := g.pushMove(move, claimDraws); err != nil {
		return fmt.Errorf("chess: illegal move %q: %w", uci, err)
	}
	return nil
}

// PushSAN applies a move given in standard algebraic notation
// (e.g., "Nf3", "O-O", "exd5"). It returns an error if the game is
// finished or the move is illegal/ambiguous in the current position.
func (g *Game) PushSAN(san string) error {
	return g.pushSAN(san, true)
}

// PushSANWithoutDrawClaim replays a move without claiming optional draws.
func (g *Game) PushSANWithoutDrawClaim(san string) error {
	return g.pushSAN(san, false)
}

func (g *Game) pushSAN(san string, claimDraws bool) error {
	if g.Outcome() != Ongoing {
		return errors.New("chess: game is over")
	}
	move, err := notchess.AlgebraicNotation{}.Decode(g.position, san)
	if err != nil {
		return fmt.Errorf("chess: decode %q: %w", san, err)
	}
	if err := g.pushMove(move, claimDraws); err != nil {
		return fmt.Errorf("chess: illegal move %q: %w", san, err)
	}
	return nil
}

// positionKey matches the rules library's repetition identity without FEN
// serialization: pieces, turn, castling rights and en passant square. Move
// counters are deliberately excluded.
func positionKey(pos *notchess.Position) string {
	var key [67]byte
	for sq := notchess.A1; sq <= notchess.H8; sq++ {
		key[sq] = byte(pos.Board().Piece(sq))
	}
	key[64] = byte(pos.Turn())
	key[65] = byte(pos.EnPassantSquare())
	for i, right := range []struct {
		color notchess.Color
		side  notchess.Side
	}{{notchess.White, notchess.KingSide}, {notchess.White, notchess.QueenSide}, {notchess.Black, notchess.KingSide}, {notchess.Black, notchess.QueenSide}} {
		if pos.CastleRights().CanCastle(right.color, right.side) {
			key[66] |= 1 << i
		}
	}
	return string(key[:])
}

func newGame(inner *notchess.Game, fen string) *Game {
	return &Game{
		position: inner.Position(), outcome: Outcome(inner.Outcome()),
		reason: methodReason(inner.Method()), startFEN: fen,
		repetitions: map[string]int{positionKey(inner.Position()): 1},
	}
}

func (g *Game) pushMove(move *notchess.Move, claimDraws bool) error {
	before := g.position
	// Decode(UCI) does not check legality or attach move tags. Keep the legal
	// move so SAN, castling, captures and check use the library's tags.
	var legal *notchess.Move
	for _, candidate := range before.ValidMoves() {
		if candidate.S1() == move.S1() && candidate.S2() == move.S2() && candidate.Promo() == move.Promo() {
			legal = candidate
			break
		}
	}
	if legal == nil {
		return errors.New("invalid move")
	}
	// Update the already validated move directly. Game.Move keeps and scans
	// an entire history; rebuilding it via FEN also regenerates legal moves.
	// Position.Update preserves the library's rules without either cost.
	g.position = before.Update(legal)
	g.uciHistory = append(g.uciHistory, notchess.UCINotation{}.Encode(before, legal))
	g.sanHistory = append(g.sanHistory, encodeSAN(before, g.position, legal))
	g.lastCheck = legal.HasTag(notchess.Check)
	g.autoClaimDraws(claimDraws)
	return nil
}

// Count each position once, including the initial position. Natural terminal
// outcomes take precedence over claimed draws, as in the rules library.
func (g *Game) autoClaimDraws(claimDraws bool) {
	key := positionKey(g.position)
	g.repetitions[key]++
	switch g.position.Status() {
	case notchess.Checkmate:
		g.outcome = WhiteWins
		if g.position.Turn() == notchess.White {
			g.outcome = BlackWins
		}
		g.reason = ReasonCheckmate
		return
	case notchess.Stalemate:
		g.outcome, g.reason = Drawn, ReasonStalemate
		return
	}
	if insufficientMaterial(g.position.Board()) {
		g.outcome, g.reason = Drawn, ReasonInsufficient
		return
	}

	if g.repetitions[key] >= 5 {
		g.outcome, g.reason = Drawn, ReasonThreefold
		return
	}
	if g.position.HalfMoveClock() >= 150 {
		g.outcome, g.reason = Drawn, ReasonFiftyMove
		return
	}
	if !claimDraws {
		return
	}
	reason := ReasonInProgress
	if g.repetitions[key] >= 3 {
		reason = ReasonThreefold
	} else if g.position.HalfMoveClock() >= 100 {
		reason = ReasonFiftyMove
	}
	if reason != "" {
		g.outcome, g.reason = Drawn, reason
	}
}

// FEN returns the current position as a FEN string.
func (g *Game) FEN() string {
	return g.position.String()
}

// Outcome returns the current game result.
func (g *Game) Outcome() Outcome {
	return g.outcome
}

// Reason returns why the game ended (empty if ongoing). Reasons set by
// arbiter actions (resignation, time forfeit, adjudication, illegal move)
// override notnil/chess's auto-detected reason.
func (g *Game) Reason() Reason { return g.reason }

func methodReason(method notchess.Method) Reason {
	switch method {
	case notchess.NoMethod:
		return ReasonInProgress
	case notchess.Checkmate:
		return ReasonCheckmate
	case notchess.Stalemate:
		return ReasonStalemate
	case notchess.InsufficientMaterial:
		return ReasonInsufficient
	case notchess.FiftyMoveRule:
		return ReasonFiftyMove
	case notchess.ThreefoldRepetition:
		return ReasonThreefold
	case notchess.Resignation:
		return ReasonResignation
	}
	return ReasonInProgress
}

// SideToMove returns "w" or "b".
func (g *Game) SideToMove() Side {
	if g.position.Turn() == notchess.White {
		return White
	}
	return Black
}

// InCheck reports whether the side to move is currently in check. Returns
// false when no moves have been played (notnil/chess only sets the Check
// tag on Move records, so a FEN-loaded position with the side already in
// check reads as false until a move is made).
func (g *Game) InCheck() bool {
	return g.lastCheck
}

// HalfmoveClock returns plies since the last capture or pawn move.
func (g *Game) HalfmoveClock() int {
	return g.position.HalfMoveClock()
}

// MovesUCI returns the move history in UCI long algebraic notation.
func (g *Game) MovesUCI() []string {
	return append([]string(nil), g.uciHistory...)
}

// MovesSAN returns the move history in standard algebraic notation.
func (g *Game) MovesSAN() []string {
	return append([]string(nil), g.sanHistory...)
}

// PlyCount returns the number of moves played without copying the history.
func (g *Game) PlyCount() int { return len(g.uciHistory) }

// LastSAN returns the most recent move, or an empty string before any move.
func (g *Game) LastSAN() string {
	if len(g.sanHistory) == 0 {
		return ""
	}
	return g.sanHistory[len(g.sanHistory)-1]
}

// Resign records a resignation by the given side. The opposing side wins.
func (g *Game) Resign(loser Side) {
	if g.Outcome() != Ongoing {
		return
	}
	g.outcome = WhiteWins
	if loser == White {
		g.outcome = BlackWins
	}
	g.reason = ReasonResignation
}

// Adjudicate ends the game with the given outcome and a custom reason
// (intended for time forfeit, illegal move, or score-based adjudication).
func (g *Game) Adjudicate(outcome Outcome, reason Reason) error {
	if g.Outcome() != Ongoing {
		return errors.New("chess: game is over")
	}
	switch outcome {
	case WhiteWins, BlackWins, Drawn:
		g.outcome = outcome
	default:
		return fmt.Errorf("chess: invalid adjudication outcome %q", outcome)
	}
	g.reason = reason
	return nil
}

// PGN returns the game encoded as PGN.
func (g *Game) PGN() string {
	// Reconstruct the complete rules-library record only for PGN export;
	// tournament move processing uses the retained UCI and SAN histories.
	history := notchess.NewGame()
	if g.startFEN != "" {
		opt, _ := notchess.FEN(g.startFEN)
		history = notchess.NewGame(opt)
	}
	for _, uci := range g.uciHistory {
		move, err := notchess.UCINotation{}.Decode(history.Position(), uci)
		if err == nil {
			_ = history.Move(move)
		}
	}
	switch g.Outcome() {
	case Drawn:
		_ = history.Draw(notchess.DrawOffer)
	case WhiteWins:
		history.Resign(notchess.Black)
	case BlackWins:
		history.Resign(notchess.White)
	}
	return history.String()
}
