// Browser UCI policy around the unmodified engine package.
package main

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"github.com/ehrlich-b/ngn/engine"
)

const startFEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

type adapter struct {
	searcher                            *engine.SearchEngine
	net                                 *engine.NGNN1Network
	position                            *engine.Position
	multiPV, overhead, moves, lastScore int
	ownBook, useNNUE                    bool
	emit                                func(string)
	yield                               func()
	cancelled                           atomic.Bool
}

func newAdapter(emit func(string), yield func()) (*adapter, error) {
	s, err := engine.NewSearchEngineWithHash(16)
	if err != nil {
		return nil, err
	}
	net, err := engine.LoadDefaultNet()
	if err != nil {
		return nil, err
	}
	if err = s.SelectNGNN1Evaluator(net); err != nil {
		return nil, err
	}
	p, err := engine.ParseFEN(startFEN)
	return &adapter{searcher: s, net: net, position: p, multiPV: 1, overhead: 100, useNNUE: true, emit: emit, yield: yield}, err
}

func (a *adapter) command(line string) (err error) {
	defer func() {
		if v := recover(); v != nil {
			err = fmt.Errorf("%v", v)
		}
	}()
	words := strings.Fields(line)
	if len(words) == 0 {
		return nil
	}
	switch words[0] {
	case "uci":
		for _, line := range []string{"id name ngn browser", "id author Bryan Ehrlich", "option name Hash type spin default 16 min 1 max 1024", "option name Threads type spin default 1 min 1 max 64", "option name Move Overhead type spin default 100 min 0 max 5000", "option name OwnBook type check default false", "option name EvalFile type string default " + engine.DefaultNetName, "option name UseNNUE type check default true", "option name MultiPV type spin default 1 min 1 max 256"} {
			a.emit(line)
		}
		for _, p := range engine.TunableSearchParams {
			a.emit(fmt.Sprintf("option name %s type spin default %d min %d max %d", p.Name, p.Def, p.Min, p.Max))
		}
		a.emit("uciok")
	case "isready":
		a.emit("readyok")
	case "ucinewgame":
		a.searcher.NewGame()
		a.moves = 0
		a.lastScore = 0
		a.position, err = engine.ParseFEN(startFEN)
	case "setoption":
		return a.setOption(words[1:])
	case "position":
		var fen string
		at := 2
		if len(words) < 2 {
			return fmt.Errorf("missing position")
		}
		if words[1] == "startpos" {
			fen = startFEN
		} else if words[1] == "fen" && len(words) >= 8 {
			fen = strings.Join(words[2:8], " ")
			at = 8
		} else {
			return fmt.Errorf("invalid position")
		}
		p, e := engine.ParseFEN(fen)
		if e != nil {
			return e
		}
		var last engine.Move
		moves := 0
		if at < len(words) {
			if words[at] != "moves" {
				return fmt.Errorf("expected moves")
			}
			for _, text := range words[at+1:] {
				found := false
				for _, m := range engine.GenerateLegalMoves(p) {
					if m.ToString() == text {
						p.GameMakeMove(m)
						last = m
						moves++
						found = true
						break
					}
				}
				if !found {
					return fmt.Errorf("illegal position move: %s", text)
				}
			}
		}
		a.position = p
		a.moves = moves
		a.searcher.SetLastMovePlayed(last)
	case "go":
		return a.goSearch(words[1:])
	case "stop":
		a.requestStop()
	}
	return err
}

func (a *adapter) requestStop() {
	// The engine also sets helper stop flags when a threaded search completes.
	// Keep UCI cancellation separate from that internal helper lifecycle.
	a.cancelled.Store(true)
	a.searcher.RequestStop()
}

func (a *adapter) setOption(words []string) error {
	if len(words) < 2 || words[0] != "name" {
		return fmt.Errorf("invalid setoption")
	}
	at := len(words)
	for i, w := range words {
		if w == "value" {
			at = i
			break
		}
	}
	name := strings.Join(words[1:at], " ")
	value := ""
	if at < len(words) {
		value = strings.Join(words[at+1:], " ")
	}
	number := func(min, max int) (int, error) {
		n, e := strconv.Atoi(value)
		if e != nil {
			return 0, e
		}
		if n < min {
			n = min
		}
		if n > max {
			n = max
		}
		return n, nil
	}
	switch strings.ToLower(name) {
	case "hash":
		n, e := number(1, 1024)
		if e != nil {
			return e
		}
		return a.searcher.ResizeHash(n)
	case "threads":
		n, e := number(1, 64)
		if e != nil {
			return e
		}
		return a.searcher.ConfigureThreads(n)
	case "multipv":
		n, e := number(1, 256)
		if e != nil {
			return e
		}
		a.multiPV = n
	case "move overhead":
		n, e := number(0, 5000)
		if e != nil {
			return e
		}
		a.overhead = n
	case "ownbook", "usennue":
		if value != "true" && value != "false" {
			return fmt.Errorf("%s expects true or false", name)
		}
		if strings.EqualFold(name, "OwnBook") {
			a.ownBook = value == "true"
			return nil
		}
		a.useNNUE = value == "true"
		if a.useNNUE {
			return a.searcher.SelectNGNN1Evaluator(a.net)
		}
		return a.searcher.SelectHCEEvaluator()
	case "evalfile":
		if value != "" && value != "<empty>" && !strings.EqualFold(value, engine.DefaultNetName) && value != "<embedded>" {
			return fmt.Errorf("external EvalFile unavailable; using embedded network")
		}
		if a.useNNUE {
			return a.searcher.SelectNGNN1Evaluator(a.net)
		}
	default:
		for _, p := range engine.TunableSearchParams {
			if strings.EqualFold(p.Name, name) {
				n, e := number(p.Min, p.Max)
				if e != nil {
					return e
				}
				*p.Ptr = n
				return nil
			}
		}
		return fmt.Errorf("unknown option %s", name)
	}
	return nil
}

func parseGo(words []string) (engine.SearchParams, error) {
	p := engine.SearchParams{}
	for i := 0; i < len(words); i++ {
		name := words[i]
		if name == "infinite" {
			p.Infinite = true
			continue
		}
		if i+1 >= len(words) {
			return p, fmt.Errorf("missing go %s value", name)
		}
		n, e := strconv.ParseUint(words[i+1], 10, 53)
		if e != nil {
			return p, e
		}
		i++
		switch name {
		case "depth":
			if n < 1 || n > uint64(engine.MaximumDepth) {
				return p, fmt.Errorf("invalid depth")
			}
			p.Depth = int(n)
		case "nodes":
			p.Nodes = n
		case "movetime":
			p.MoveTime = int(n)
		case "wtime":
			p.WhiteTime = int(n)
		case "btime":
			p.BlackTime = int(n)
		case "winc":
			p.WhiteInc = int(n)
		case "binc":
			p.BlackInc = int(n)
		case "movestogo":
			p.MovesToGo = int(n)
		default:
			return p, fmt.Errorf("unsupported go %s", name)
		}
	}
	return p, nil
}

func scoreText(score int) string {
	if score >= engine.MATE_IN_MAX {
		return fmt.Sprintf("mate %d", (engine.MATE_VALUE-score+1)/2)
	}
	if score <= -engine.MATE_IN_MAX {
		return fmt.Sprintf("mate %d", -((engine.MATE_VALUE + score + 1) / 2))
	}
	return fmt.Sprintf("cp %d", score)
}
func (a *adapter) report(info *engine.SearchInfo, rank int, started time.Time) {
	pv := make([]string, 0, info.PVLength)
	for _, m := range info.PV[:info.PVLength] {
		pv = append(pv, m.ToString())
	}
	elapsed := time.Since(started)
	a.emit(fmt.Sprintf("info depth %d seldepth %d multipv %d score %s nodes %d time %d nps %d hashfull %d pv %s", info.Depth, info.SelDepth, rank, scoreText(info.BestScore), info.Nodes, elapsed.Milliseconds(), int(float64(info.Nodes)/elapsed.Seconds()), info.Hashfull, strings.Join(pv, " ")))
}

func (a *adapter) goSearch(words []string) error {
	started := time.Now()
	params, err := parseGo(words)
	if err != nil {
		return err
	}
	a.cancelled.Store(false)
	a.searcher.ClearStop()
	legal := engine.GenerateLegalMoves(a.position)
	if len(legal) == 0 {
		a.emit("bestmove 0000")
		return nil
	}
	best := legal[0]
	if a.ownBook {
		if move, ok := engine.ProbeEmbeddedBook(a.position); ok {
			a.emit("bestmove " + move.ToString())
			return nil
		}
	}
	tm := engine.NewTimeManager()
	_ = tm.SetMoveOverhead(a.overhead)
	tm.SetTimeControlAt(params, a.position.Turn() == engine.White, started)
	tm.UpdateGameState(a.moves, a.lastScore, a.lastScore, a.position)
	depth := params.Depth
	if depth == 0 {
		depth = engine.MaximumDepth
	}
	// Pure depth/node searches have no wall-clock limit.
	hasClock, hasMoveTime := false, false
	for _, word := range words {
		if word == "wtime" || word == "btime" {
			hasClock = true
		}
		if word == "movetime" {
			hasMoveTime = true
		}
	}
	if !hasMoveTime && !hasClock {
		tm = nil
	}
	remaining := params.WhiteTime
	if a.position.Turn() == engine.Black {
		remaining = params.BlackTime
	}
	// The upstream manager treats zero clocks plus depth as fixed-depth mode.
	// Preserve explicit exhausted clocks, including combined finite limits.
	if !params.Infinite && ((hasMoveTime && params.MoveTime == 0) || (hasClock && remaining == 0)) {
		a.emit("bestmove " + best.ToString())
		return nil
	}
	a.searcher.SetMaxNodes(params.Nodes)
	if a.multiPV == 1 {
		if tm == nil || !tm.SetupDeadlineExceeded() {
			a.searcher.SearchIterativeDeepeningWithCallback(a.position, depth, tm, func(info *engine.SearchInfo) {
				best = info.BestMove
				a.lastScore = info.BestScore
				a.report(info, 1, started)
				if a.yield != nil {
					a.yield()
				}
			})
		}
	} else {
		best = a.searchMulti(legal, depth, tm, params.Nodes, started)
	}
	a.emit("bestmove " + best.ToString())
	return nil
}

// The package has no root-exclusion API. MultiPV therefore searches each legal
// child with a full window and ranks only complete rounds at the same depth.
// All children share this engine's TT. Single-PV follows the upstream search.
func (a *adapter) searchMulti(legal []engine.Move, depth int, tm *engine.TimeManager, limit uint64, started time.Time) engine.Move {
	best := legal[0]
	var nodes uint64
	for d := 1; d <= depth; d++ {
		rows := make([]engine.SearchInfo, 0, len(legal))
		for _, m := range legal {
			if a.cancelled.Load() || (limit > 0 && nodes >= limit) || (tm != nil && tm.ShouldStopSearch(d)) {
				return best
			}
			p := a.position.Copy()
			p.GameMakeMove(m)
			if limit > 0 {
				a.searcher.SetMaxNodes(limit - nodes)
			}
			childDepth := d - 1
			var info *engine.SearchInfo
			if childDepth == 0 {
				score, _, err := a.searcher.EvaluateSelected(p)
				if err != nil {
					panic(err)
				}
				if len(engine.GenerateLegalMoves(p)) == 0 {
					// Search reports checkmate/stalemate correctly at a terminal child.
					info = a.searcher.SearchIterativeDeepening(p, 1, tm)
				} else {
					info = &engine.SearchInfo{BestScore: score, Nodes: 1}
				}
			} else {
				// A callback enables the upstream reporting fields, including the
				// final PV; publish only after the complete root round is ranked.
				info = a.searcher.SearchIterativeDeepeningWithCallback(p, childDepth, tm, func(*engine.SearchInfo) {})
			}
			nodes += info.Nodes
			if info.Stopped {
				return best
			}
			score := -info.BestScore
			if score >= engine.MATE_IN_MAX {
				score--
			} else if score <= -engine.MATE_IN_MAX {
				score++
			}
			row := engine.SearchInfo{Depth: childDepth + 1, SelDepth: info.SelDepth + 1, BestMove: m, BestScore: score, PVLength: 1, Nodes: nodes}
			row.PV[0] = m
			for i := 0; i < info.PVLength && i+1 < len(row.PV); i++ {
				row.PV[i+1] = info.PV[i]
				row.PVLength++
			}
			rows = append(rows, row)
		}
		sort.SliceStable(rows, func(i, j int) bool { return rows[i].BestScore > rows[j].BestScore })
		best = rows[0].BestMove
		a.lastScore = rows[0].BestScore
		for i := 0; i < a.multiPV && i < len(rows); i++ {
			rows[i].Nodes = nodes
			a.report(&rows[i], i+1, started)
		}
		if a.yield != nil {
			a.yield()
		}
	}
	return best
}
