//go:build js && wasm

// Browser adapter for the unmodified NGN engine package.
package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"syscall/js"
	"time"

	"github.com/ehrlich-b/ngn/engine"
)

type request struct {
	FEN    string   `json:"fen"`
	Moves  []string `json:"moves"`
	Depth  int      `json:"depth"`
	Millis int      `json:"millis"`
}

func search(raw string) (failure any) {
	defer func() {
		if value := recover(); value != nil {
			failure = fmt.Sprint(value)
		}
	}()
	var r request
	if err := json.Unmarshal([]byte(raw), &r); err != nil {
		return err.Error()
	}
	p, err := engine.ParseFEN(r.FEN)
	if err != nil {
		return err.Error()
	}
	for _, move := range r.Moves {
		found := false
		for _, legal := range engine.GenerateLegalMoves(p) {
			if legal.ToString() == move {
				p.GameMakeMove(legal)
				found = true
				break
			}
		}
		if !found {
			return "illegal position move: " + move
		}
	}
	if len(engine.GenerateLegalMoves(p)) == 0 {
		emit("bestmove 0000")
		return nil
	}
	s, err := engine.NewSearchEngineWithHash(16)
	if err != nil {
		return err.Error()
	}
	net, err := engine.LoadDefaultNet()
	if err != nil {
		return err.Error()
	}
	if err = s.SelectNGNN1Evaluator(net); err != nil {
		return err.Error()
	}
	var tm *engine.TimeManager
	if r.Millis > 0 {
		tm = engine.NewTimeManager()
		tm.SetTimeControl(engine.SearchParams{MoveTime: r.Millis}, p.Turn() == engine.White)
	}
	if r.Depth < 1 || r.Depth > engine.MaximumDepth {
		r.Depth = engine.MaximumDepth
	}
	started := time.Now()
	info := s.SearchIterativeDeepeningWithCallback(p, r.Depth, tm, func(info *engine.SearchInfo) {
		score := fmt.Sprintf("cp %d", info.BestScore)
		if info.BestScore >= engine.MATE_IN_MAX {
			score = fmt.Sprintf("mate %d", (engine.MATE_VALUE-info.BestScore+1)/2)
		}
		if info.BestScore <= -engine.MATE_IN_MAX {
			score = fmt.Sprintf("mate %d", -((engine.MATE_VALUE + info.BestScore + 1) / 2))
		}
		pv := make([]string, 0, info.PVLength)
		for _, move := range info.PV[:info.PVLength] {
			pv = append(pv, move.ToString())
		}
		emit(fmt.Sprintf("info depth %d seldepth %d score %s nodes %d time %d pv %s", info.Depth, info.SelDepth, score, info.Nodes, time.Since(started).Milliseconds(), strings.Join(pv, " ")))
	})
	emit("bestmove " + info.BestMove.ToString())
	return nil
}
func emit(line string) { js.Global().Call("postMessage", line) }
func main() {
	js.Global().Set("ngnSearch", js.FuncOf(func(_ js.Value, args []js.Value) any { return search(args[0].String()) }))
	select {}
}
