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
	positions := []string{game.FEN()}
	for _, san := range parsed.MainLine() {
		if err := game.MoveStr(san); err != nil {
			panic(fmt.Sprintf("%s: %v", san, err))
		}
		positions = append(positions, game.FEN())
	}
	if err := json.NewEncoder(os.Stdout).Encode(map[string]any{"positions": positions, "tags": parsed.Tags}); err != nil {
		panic(err)
	}
}
