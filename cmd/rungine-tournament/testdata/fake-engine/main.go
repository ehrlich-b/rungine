// A deterministic UCI peer with one-shot faults selected by its launcher.
package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"syscall"
	"time"
)

func main() {
	mode := os.Getenv("FAKE_MODE")
	if marker := os.Getenv("FAKE_ONCE"); marker != "" {
		f, err := os.OpenFile(marker, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
		if err != nil {
			mode = "normal"
		} else {
			f.Close()
		}
	}
	if path := os.Getenv("FAKE_LOG"); path != "" {
		f, err := os.OpenFile(path, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0600)
		if err != nil {
			panic(err)
		}
		_ = json.NewEncoder(f).Encode(map[string]any{"pid": os.Getpid(), "pgid": syscall.Getpgrp(), "mode": mode})
		f.Close()
	}
	moves := []string{"f2f3", "e7e5", "g2g4", "d8h4"}
	ply, searches := 0, 0
	scanner := bufio.NewScanner(os.Stdin)
	for scanner.Scan() {
		line := scanner.Text()
		switch {
		case line == "uci":
			fmt.Println("id name Scripted")
			fmt.Println("uciok")
		case line == "isready":
			if mode != "isready" {
				fmt.Println("readyok")
			}
		case strings.HasPrefix(line, "position"):
			ply = 0
			if _, rest, ok := strings.Cut(line, " moves "); ok {
				ply = len(strings.Fields(rest))
			}
		case strings.HasPrefix(line, "go"):
			searches++
			if delay := os.Getenv("FAKE_DELAY"); delay != "" {
				d, _ := time.ParseDuration(delay)
				time.Sleep(d)
			}
			if searches == 2 {
				switch mode {
				case "crash":
					os.Exit(17)
				case "closed":
					os.Stdout.Close()
					continue
				case "hang":
					for {
						time.Sleep(time.Hour)
					}
				case "illegal":
					fmt.Println("bestmove a1a8")
					continue
				}
			}
			if ply < len(moves) {
				if mode == "terminal" && ply == len(moves)-1 {
					// Close input before publishing mate so a further position
					// write would fail, while stdout still delivers the move.
					os.Stdin.Close()
					fmt.Println("bestmove", moves[ply])
					time.Sleep(100 * time.Millisecond)
					return
				}
				fmt.Println("bestmove", moves[ply])
			} else {
				fmt.Println("bestmove 0000")
			}
		case line == "quit":
			return
		}
	}
}
