// Package chess provides chess game state for the tournament arbiter.
//
// It wraps github.com/notnil/chess to give the arbiter a focused, UCI-oriented
// API: load a position, push UCI moves, query outcome and termination reason.
// Threefold repetition and the fifty-move rule are auto-claimed when eligible.
package chess

import (
	"errors"
	"fmt"
	"strings"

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
	inner       *notchess.Game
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
	return newGame(notchess.NewGame(opt), fen), nil
}

// PushUCI applies a move given in UCI long algebraic notation
// (e.g., "e2e4", "e1g1", "e7e8q"). It returns an error if the
// engine is finished or the move is illegal in the current position.
//
// After the move applies, threefold repetition and the fifty-move rule
// are auto-claimed if eligible.
func (g *Game) PushUCI(uci string) error {
	if g.Outcome() != Ongoing {
		return errors.New("chess: game is over")
	}
	move, err := notchess.UCINotation{}.Decode(g.inner.Position(), uci)
	if err != nil {
		return fmt.Errorf("chess: decode %q: %w", uci, err)
	}
	if err := g.pushMove(move); err != nil {
		return fmt.Errorf("chess: illegal move %q: %w", uci, err)
	}
	return nil
}

// PushSAN applies a move given in standard algebraic notation
// (e.g., "Nf3", "O-O", "exd5"). It returns an error if the game is
// finished or the move is illegal/ambiguous in the current position.
func (g *Game) PushSAN(san string) error {
	if g.Outcome() != Ongoing {
		return errors.New("chess: game is over")
	}
	move, err := notchess.AlgebraicNotation{}.Decode(g.inner.Position(), san)
	if err != nil {
		return fmt.Errorf("chess: decode %q: %w", san, err)
	}
	if err := g.pushMove(move); err != nil {
		return fmt.Errorf("chess: illegal move %q: %w", san, err)
	}
	return nil
}

// positionKey matches the rules library's repetition identity: board, turn,
// castling rights and en passant square, excluding the two move counters.
func positionKey(fen string) string {
	return strings.Join(strings.Fields(fen)[:4], " ")
}

func newGame(inner *notchess.Game, fen string) *Game {
	return &Game{inner: inner, startFEN: fen, repetitions: map[string]int{positionKey(inner.FEN()): 1}}
}

func (g *Game) pushMove(move *notchess.Move) error {
	before := g.inner.Position()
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
	if len(g.inner.Moves()) > 0 {
		// The library scans and serializes its entire position history on every
		// move, even before a repetition is possible. Keep its rules evaluation
		// local to this position and track repetition counts separately.
		opt, err := notchess.FEN(before.String())
		if err != nil {
			return err
		}
		g.inner = notchess.NewGame(opt)
	}
	if err := g.inner.Move(legal); err != nil {
		return err
	}
	g.uciHistory = append(g.uciHistory, notchess.UCINotation{}.Encode(before, legal))
	g.sanHistory = append(g.sanHistory, encodeSAN(before, g.inner.Position(), legal))
	g.lastCheck = legal.HasTag(notchess.Check)
	g.autoClaimDraws()
	return nil
}

// Count each position once, including the initial position. Natural terminal
// outcomes take precedence over claimed draws, as in the rules library.
func (g *Game) autoClaimDraws() {
	key := positionKey(g.inner.FEN())
	g.repetitions[key]++
	if g.inner.Outcome() != notchess.NoOutcome {
		return
	}
	reason := ReasonInProgress
	if g.repetitions[key] >= 3 {
		reason = ReasonThreefold
	} else if g.inner.Position().HalfMoveClock() >= 100 {
		reason = ReasonFiftyMove
	}
	if reason != "" {
		_ = g.inner.Draw(notchess.DrawOffer)
		g.reason = reason
	}
}

// FEN returns the current position as a FEN string.
func (g *Game) FEN() string {
	return g.inner.FEN()
}

// Outcome returns the current game result.
func (g *Game) Outcome() Outcome {
	switch g.inner.Outcome() {
	case notchess.NoOutcome:
		return Ongoing
	case notchess.WhiteWon:
		return WhiteWins
	case notchess.BlackWon:
		return BlackWins
	case notchess.Draw:
		return Drawn
	}
	return Ongoing
}

// Reason returns why the game ended (empty if ongoing). Reasons set by
// arbiter actions (resignation, time forfeit, adjudication, illegal move)
// override notnil/chess's auto-detected reason.
func (g *Game) Reason() Reason {
	if g.reason != "" {
		return g.reason
	}
	switch g.inner.Method() {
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
	if g.inner.Position().Turn() == notchess.White {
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
	return g.inner.Position().HalfMoveClock()
}

// MovesUCI returns the move history in UCI long algebraic notation.
func (g *Game) MovesUCI() []string {
	return append([]string(nil), g.uciHistory...)
}

// MovesSAN returns the move history in standard algebraic notation.
func (g *Game) MovesSAN() []string {
	return append([]string(nil), g.sanHistory...)
}

// Resign records a resignation by the given side. The opposing side wins.
func (g *Game) Resign(loser Side) {
	if g.Outcome() != Ongoing {
		return
	}
	if loser == White {
		g.inner.Resign(notchess.White)
	} else {
		g.inner.Resign(notchess.Black)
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
	case WhiteWins:
		g.inner.Resign(notchess.Black)
	case BlackWins:
		g.inner.Resign(notchess.White)
	case Drawn:
		if err := g.inner.Draw(notchess.DrawOffer); err != nil {
			return fmt.Errorf("chess: adjudicate draw: %w", err)
		}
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
