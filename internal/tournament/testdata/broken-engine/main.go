// Command broken-engine is a test fixture: a UCI engine whose behaviour is
// chosen by the file name it was built or copied to. It plays the first legal
// move, and the broken kinds fail on their third search unless noted:
//
//	crash    exits
//	illegal  sends an illegal move
//	hang     ignores everything from then on, including quit
//	nouciok  never answers "uci"
//	dead     exits at once, before reading any input
//	slow*    is a good engine that takes 20ms a move
package main

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/notnil/chess"
)

func main() {
	kind := filepath.Base(os.Args[0])
	if kind == "dead" {
		os.Exit(3)
	}
	in := bufio.NewScanner(os.Stdin)
	in.Buffer(make([]byte, 64*1024), 1024*1024)
	position, searches, hung := chess.StartingPosition(), 0, false
	for in.Scan() {
		fields := strings.Fields(in.Text())
		if len(fields) == 0 || hung {
			continue
		}
		switch fields[0] {
		case "uci":
			if kind != "nouciok" {
				fmt.Println("id name fixture " + strings.TrimRight(kind, "0123456789"))
				fmt.Println("uciok")
			}
		case "isready":
			fmt.Println("readyok")
		case "position":
			position = parsePosition(fields[1:])
		case "go":
			searches++
			if searches == 3 {
				switch kind {
				case "crash":
					os.Exit(3)
				case "illegal":
					fmt.Println("bestmove a1a1")
					continue
				case "hang":
					hung = true
					continue
				}
			}
			if strings.HasPrefix(kind, "slow") {
				time.Sleep(20 * time.Millisecond)
			}
			move := chess.UCINotation{}.Encode(position, position.ValidMoves()[0])
			fmt.Println("info depth 1 score cp 0 nodes 1")
			fmt.Println("bestmove " + move)
		case "quit":
			return
		}
	}
	// A hung engine still ends when its runner goes away and stdin closes.
}

func parsePosition(fields []string) *chess.Position {
	position := chess.StartingPosition()
	i := 1
	if len(fields) >= 7 && fields[0] == "fen" {
		position = &chess.Position{}
		if err := position.UnmarshalText([]byte(strings.Join(fields[1:7], " "))); err != nil {
			panic(err)
		}
		i = 7
	}
	if i < len(fields) && fields[i] == "moves" {
		for _, text := range fields[i+1:] {
			move, err := chess.UCINotation{}.Decode(position, text)
			if err != nil {
				panic(err)
			}
			position = position.Update(move)
		}
	}
	return position
}
