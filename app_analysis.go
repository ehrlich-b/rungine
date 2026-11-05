package main

import (
	"fmt"
	"strings"

	notchess "github.com/notnil/chess"

	gamechess "rungine/internal/chess"
	"rungine/internal/pgn"
)

// AnalysisMoveResult is the complete position state needed by the analysis UI.
type AnalysisMoveResult struct {
	FEN        string   `json:"fen"`
	Moves      []string `json:"moves"`
	SAN        []string `json:"san"`
	LegalMoves []string `json:"legalMoves"`
	Outcome    string   `json:"outcome"`
}

type AnalysisImportNode struct {
	ID       string `json:"id"`
	ParentID string `json:"parentId"`
	UCI      string `json:"uci"`
	SAN      string `json:"san"`
	FEN      string `json:"fen"`
}

type AnalysisImportResult struct {
	Title   string               `json:"title"`
	RootFEN string               `json:"rootFen"`
	Result  string               `json:"result"`
	Nodes   []AnalysisImportNode `json:"nodes"`
}

func analysisGame(rootFEN string, moves []string) (*gamechess.Game, error) {
	g, err := gamechess.FromFEN(rootFEN)
	if err != nil {
		return nil, err
	}
	for _, move := range moves {
		if err := g.PushUCIWithoutDrawClaim(move); err != nil {
			return nil, err
		}
	}
	return g, nil
}

func analysisLegalMoves(fen string) ([]string, error) {
	opt, err := notchess.FEN(fen)
	if err != nil {
		return nil, err
	}
	g := notchess.NewGame(opt)
	enc := notchess.UCINotation{}
	out := make([]string, 0, len(g.ValidMoves()))
	for _, move := range g.ValidMoves() {
		out = append(out, enc.Encode(g.Position(), move))
	}
	return out, nil
}

// GetAnalysisPosition validates and rebuilds a position from its root and move path.
func (a *App) GetAnalysisPosition(rootFEN string, moves []string) (AnalysisMoveResult, error) {
	g, err := analysisGame(rootFEN, moves)
	if err != nil {
		return AnalysisMoveResult{}, err
	}
	legal, err := analysisLegalMoves(g.FEN())
	if err != nil {
		return AnalysisMoveResult{}, err
	}
	return AnalysisMoveResult{FEN: g.FEN(), Moves: g.MovesUCI(), SAN: g.MovesSAN(), LegalMoves: legal, Outcome: string(g.Outcome())}, nil
}

// ApplyAnalysisMove applies one legal UCI move to an analysis path.
func (a *App) ApplyAnalysisMove(rootFEN string, moves []string, uci string) (AnalysisMoveResult, error) {
	g, err := analysisGame(rootFEN, moves)
	if err != nil {
		return AnalysisMoveResult{}, err
	}
	if err := g.PushUCI(strings.ToLower(strings.TrimSpace(uci))); err != nil {
		return AnalysisMoveResult{}, err
	}
	return a.GetAnalysisPosition(rootFEN, g.MovesUCI())
}

// ImportAnalysisPGN parses the first PGN game, validates every branch and
// returns a flat tree that is straightforward for the Svelte store to persist.
func (a *App) ImportAnalysisPGN(text string) (AnalysisImportResult, error) {
	parsed, err := pgn.NewParser(strings.NewReader(text)).ParseGame()
	if err != nil {
		return AnalysisImportResult{}, err
	}
	rootFEN := parsed.Tags["FEN"]
	if rootFEN == "" {
		rootFEN = gamechess.NewGame().FEN()
	}
	if _, err := gamechess.FromFEN(rootFEN); err != nil {
		return AnalysisImportResult{}, err
	}
	result := AnalysisImportResult{RootFEN: rootFEN, Result: parsed.Result, Nodes: []AnalysisImportNode{}}
	white, black := parsed.Tags[pgn.TagWhite], parsed.Tags[pgn.TagBlack]
	if white != "" || black != "" {
		result.Title = strings.TrimSpace(white + " – " + black)
	}
	if result.Title == "–" || result.Title == "" {
		result.Title = parsed.Tags[pgn.TagEvent]
	}
	if result.Title == "" {
		result.Title = "Imported game"
	}
	nextID := 0
	var walk func(*pgn.MoveNode, string, []string) error
	walk = func(node *pgn.MoveNode, parentID string, path []string) error {
		for node != nil {
			g, err := analysisGame(rootFEN, path)
			if err != nil {
				return err
			}
			before := g.FEN()
			if err := g.PushSANWithoutDrawClaim(node.Move); err != nil {
				return fmt.Errorf("PGN move %q: %w", node.Move, err)
			}
			uci := g.MovesUCI()[len(g.MovesUCI())-1]
			nextID++
			id := fmt.Sprintf("p%d", nextID)
			result.Nodes = append(result.Nodes, AnalysisImportNode{ID: id, ParentID: parentID, UCI: uci, SAN: node.Move, FEN: g.FEN()})
			// The parser attaches alternatives to the position before its main
			// child. Emit the main child first so branch order remains meaningful.
			if node.Parent != nil {
				for _, variationRoot := range node.Parent.Variations {
					if variationRoot != nil && variationRoot.Next != nil && variationRoot.Next != node {
						if err := walk(variationRoot.Next, parentID, path); err != nil {
							return fmt.Errorf("variation beside %s (%s): %w", node.Move, before, err)
						}
					}
				}
			}
			path = append(append([]string{}, path...), uci)
			parentID = id
			node = node.Next
		}
		return nil
	}
	if parsed.Moves != nil {
		if err := walk(parsed.Moves.Next, "root", nil); err != nil {
			return AnalysisImportResult{}, err
		}
	}
	return result, nil
}
