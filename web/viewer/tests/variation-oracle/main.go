// Replay PGN with the independent Go rules implementation used by the desktop app.
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"strings"

	notchess "github.com/notnil/chess"
	"rungine/internal/pgn"
)

func main() {
	if len(os.Args) != 2 {
		panic("usage: oracle game.pgn")
	}
	raw, err := os.ReadFile(os.Args[1])
	if err != nil {
		panic(err)
	}
	parsed, err := pgn.NewParser(strings.NewReader(string(raw))).ParseGame()
	if err != nil {
		panic(err)
	}
	game := notchess.NewGame()
	if fen := parsed.Tags["FEN"]; fen != "" {
		option, err := notchess.FEN(fen)
		if err != nil {
			panic(err)
		}
		game = notchess.NewGame(option)
	}
	positions := []string{canonicalFEN(game)}
	for _, san := range parsed.MainLine() {
		if err := game.MoveStr(san); err != nil {
			panic(fmt.Sprintf("%s: %v", san, err))
		}
		positions = append(positions, canonicalFEN(game))
	}
	// Each path is a sequence of SAN moves from the root, including alternatives.
	type branch struct {
		Path []string `json:"path"`
		FEN  string   `json:"fen"`
	}
	branches := []branch{}
	var visit func(*pgn.MoveNode, []string, string)
	visit = func(parent *pgn.MoveNode, path []string, fen string) {
		children := []*pgn.MoveNode{}
		if parent.Next != nil {
			children = append(children, parent.Next)
		}
		for _, variation := range parent.Variations {
			if variation.Next != nil {
				children = append(children, variation.Next)
			}
		}
		for _, child := range children {
			next := append(append([]string{}, path...), child.Move)
			option, err := notchess.FEN(fen)
			if err != nil {
				panic(err)
			}
			g := notchess.NewGame(option)
			if err := g.MoveStr(child.Move); err != nil {
				panic(err)
			}
			branches = append(branches, branch{next, canonicalFEN(g)})
			visit(child, next, g.FEN())
		}
	}
	visit(parsed.Moves, nil, positions[0])
	if err := json.NewEncoder(os.Stdout).Encode(map[string]any{"positions": positions, "tags": parsed.Tags, "branches": branches}); err != nil {
		panic(err)
	}
}

// chess.js exposes an en-passant target only when a legal capture exists.
// Match that public convention without changing the independent move oracle.
func canonicalFEN(game *notchess.Game) string {
	fields := strings.Fields(game.FEN())
	hasEP := false
	for _, move := range game.ValidMoves() {
		if move.HasTag(notchess.EnPassant) {
			hasEP = true
		}
	}
	if !hasEP {
		fields[3] = "-"
	}
	return strings.Join(fields, " ")
}
