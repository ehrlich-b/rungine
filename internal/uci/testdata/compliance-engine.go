// A deterministic, standalone UCI peer for compliance fault injection.
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
	"time"
)

func main() {
	mode := "valid"
	if len(os.Args) > 1 {
		mode = os.Args[len(os.Args)-1]
	}
	best := "e2e4"
	infinite := false
	scanner := bufio.NewScanner(os.Stdin)
	for scanner.Scan() {
		command := scanner.Text()
		switch {
		case command == "uci":
			if mode != "missing-id" {
				fmt.Println("id name Scripted Engine")
				fmt.Println("id author Test Suite")
			}
			if mode == "bad-id" {
				fmt.Println("id author")
			}
			if mode == "bad-option" {
				fmt.Println("option name Hash type spin default nope min 1 max 128")
			} else {
				fmt.Println("option name Hash type spin default 16 min 1 max 128")
				fmt.Println("option name Style type combo default Very Solid var Very Solid var Aggressive")
				if mode == "combo-keywords" {
					fmt.Println("option name Strength type combo default max strength var max strength var min strength var Safe")
				}
				fmt.Println("option name OwnBook type check default false")
				fmt.Println("option name Path type string default")
				fmt.Println("option name Clear Hash type button")
			}
			if mode == "handshake-bestmove" {
				fmt.Println("bestmove e2e5")
			}
			if mode == "handshake-legal-bestmove" {
				fmt.Println("bestmove e2e4")
			}
			if mode != "no-uciok" {
				fmt.Println("uciok")
			}
		case command == "isready":
			if mode != "no-readyok" {
				fmt.Println("readyok")
			}
		case strings.HasPrefix(command, "position "):
			switch {
			case strings.Contains(command, "moves d2d4"):
				best = "d7d5"
			case strings.Contains(command, "moves e2e4 e7e5 g1f3"):
				best = "b8c6"
			case strings.Contains(command, " b KQkq e3"):
				best = "e7e5"
			default:
				best = "e2e4"
			}
			if mode == "ignore-position" {
				best = "e2e4"
			}
		case strings.HasPrefix(command, "go "):
			if mode == "crash" {
				os.Exit(7)
			}
			if mode == "hang" {
				for {
					time.Sleep(time.Hour)
				}
			}
			if mode == "flood" {
				for {
					fmt.Println("info string still thinking")
				}
			}
			if mode == "malformed-info" {
				fmt.Println("info depth banana nodes 42")
			} else {
				info := "info depth 2 seldepth 3 score cp -12 nodes 42 time 1 nps 42000 hashfull 0 pv " + best
				if mode == "info-extension" {
					info += " vendor 7"
				}
				fmt.Println(info)
			}
			infinite = command == "go infinite"
			if mode == "illegal-bestmove" {
				fmt.Println("bestmove e2e5")
			} else if !infinite || mode == "early-bestmove" {
				fmt.Println("bestmove " + best)
			}
		case command == "stop":
			if infinite && mode != "ignored-stop" {
				fmt.Println("bestmove " + best)
				infinite = false
				if mode == "trailing-info" {
					fmt.Println("info depth banana")
				}
				if mode == "trailing-bestmove" {
					fmt.Println("bestmove " + best)
				}
			}
		case command == "quit":
			if mode == "quit-close-stdout-hang" {
				_ = os.Stdout.Close()
			}
			if mode == "quit-hang" || mode == "quit-close-stdout-hang" {
				for {
					time.Sleep(time.Hour)
				}
			}
			if mode == "bad-exit" {
				os.Exit(9)
			}
			if mode == "quit-info" || mode == "quit-malformed-info" {
				// Exceed the reader channel's capacity to exercise draining even
				// when process exit races with buffered scanner output.
				for i := 0; i < 128; i++ {
					fmt.Println("info depth 2 nodes 42 pv " + best + " vendor 7")
				}
				if mode == "quit-malformed-info" {
					fmt.Println("info depth banana")
				}
			}
			if mode == "quit-flood" {
				for {
					fmt.Println("info string still shutting down")
				}
			}
			if mode == "quit-long-info" {
				fmt.Println("info string " + strings.Repeat("x", 70*1024))
			}
			return
		}
	}
}
