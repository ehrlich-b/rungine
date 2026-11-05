package tournament

import (
	"context"
	"fmt"
	"io"
	"os"
	"sort"
	"testing"
	"time"

	notchess "github.com/notnil/chess"
	"rungine/internal/chess"
	"rungine/internal/pgn"
	"rungine/internal/uci"
)

type instantEngine struct {
	moves []string
	index int
	best  chan uci.BestMove
	info  chan uci.AnalysisInfo
	trace *overheadTrace
}
type overheadTrace struct {
	last    time.Time
	samples []time.Duration
}

func (e *instantEngine) SetPosition(_ string, _ []string) error { return nil }
func (e *instantEngine) IsReady(time.Duration) error            { return nil }
func (e *instantEngine) Go(_ uci.GoParams) error {
	now := time.Now()
	if !e.trace.last.IsZero() {
		e.trace.samples = append(e.trace.samples, now.Sub(e.trace.last))
	}
	e.trace.last = time.Now()
	e.best <- uci.BestMove{Move: e.moves[e.index], ReceivedAt: e.trace.last}
	e.index++
	return nil
}
func (e *instantEngine) StopSearch() error                    { return nil }
func (e *instantEngine) BestMoveChannel() <-chan uci.BestMove { return e.best }
func (e *instantEngine) InfoChannel() <-chan uci.AnalysisInfo { return e.info }

func TestMoveOverhead(t *testing.T) {
	trace := &overheadTrace{}
	for i := 0; i < 200; i++ {
		trace.last = time.Time{}
		white := &instantEngine{moves: []string{"f2f3", "g2g4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		black := &instantEngine{moves: []string{"e7e5", "d8h4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		a, err := New(Config{White: white, Black: black, TimeControl: TimeControl{Initial: time.Second}})
		if err != nil {
			t.Fatal(err)
		}
		if _, err = a.Run(context.Background()); err != nil {
			t.Fatal(err)
		}
	}
	assertMoveOverhead(t, trace.samples)
}

func assertMoveOverhead(t *testing.T, samples []time.Duration) {
	t.Helper()
	if len(samples) == 0 {
		t.Fatal("no move overhead samples")
	}
	sort.Slice(samples, func(i, j int) bool { return samples[i] < samples[j] })
	bins := []time.Duration{100 * time.Microsecond, 250 * time.Microsecond, 500 * time.Microsecond, time.Millisecond, 2 * time.Millisecond}
	previous := 0
	for _, bound := range bins {
		n := sort.Search(len(samples), func(i int) bool { return samples[i] > bound })
		t.Logf("<= %s: cumulative=%d bin=%d", bound, n, n-previous)
		previous = n
	}
	t.Logf("> 2ms: %d", len(samples)-previous)
	p99 := samples[(len(samples)*99+99)/100-1]
	t.Logf("samples=%d p99=%s max=%s", len(samples), p99, samples[len(samples)-1])
	if p99 > 2*time.Millisecond {
		t.Fatalf("p99 %s exceeds 2ms", p99)
	}
}

// Real game lines exercise the move path beyond the four-ply opening test,
// including captures, SAN disambiguation, castling, promotions and long histories.
// Validate every source SAN move, then replay every ply through the arbiter.
func TestMoveOverheadCorpus(t *testing.T) {
	f, err := os.Open("testdata/clock_games.pgn")
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	parser := pgn.NewParser(f)
	trace := &overheadTrace{}
	games := 0
	for {
		source, err := parser.ParseGame()
		if err == io.EOF {
			break
		}
		if err != nil {
			t.Fatal(err)
		}
		if source == nil || len(source.MainLine()) == 0 {
			break
		}
		game := notchess.NewGame()
		moves := []string{}
		referencePly := 0
		referenceFEN := ""
		referenceOutcome := notchess.NoOutcome
		for ply, san := range source.MainLine() {
			before := game.Position()
			if err := game.MoveStr(san); err != nil {
				t.Fatalf("game %d ply %d %s: %v", games+1, ply+1, san, err)
			}
			moves = append(moves, notchess.UCINotation{}.Encode(before, game.Moves()[ply]))
			if referencePly == 0 {
				referenceOutcome = game.Outcome()
				if referenceOutcome == notchess.NoOutcome {
					for _, draw := range game.EligibleDraws() {
						if draw == notchess.ThreefoldRepetition || draw == notchess.FiftyMoveRule {
							referenceOutcome = notchess.Draw
							break
						}
					}
				}
				if referenceOutcome != notchess.NoOutcome {
					referencePly = ply + 1
					referenceFEN = game.FEN()
				}
			}
		}
		// Source arbiters can claim draws later. Validate their whole line above,
		// but stop our replay at this arbiter's automatic draw boundary.
		replay := chess.NewGame()
		expected := 0
		for _, move := range moves {
			if replay.Outcome() != chess.Ongoing {
				break
			}
			if err := replay.PushUCI(move); err != nil {
				t.Fatal(err)
			}
			expected++
		}
		if referencePly == 0 {
			referencePly = len(moves)
			referenceFEN = game.FEN()
		}
		if expected != referencePly || replay.FEN() != referenceFEN || string(replay.Outcome()) != string(referenceOutcome) {
			t.Fatalf("game %d changed rules: plies=%d/%d fen=%s/%s outcome=%s/%s", games+1, expected, referencePly, replay.FEN(), referenceFEN, replay.Outcome(), referenceOutcome)
		}
		t.Logf("source game %d: validated=%d replay=%d termination=%s", games+1, len(moves), expected, replay.Reason())
		white := &instantEngine{best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		black := &instantEngine{best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}
		for i, m := range moves {
			if i%2 == 0 {
				white.moves = append(white.moves, m)
			} else {
				black.moves = append(black.moves, m)
			}
		}
		trace.last = time.Time{}
		a, err := New(Config{White: white, Black: black, TimeControl: TimeControl{FixedDepth: 1}, MaxPlies: expected})
		if err != nil {
			t.Fatal(err)
		}
		result, err := a.Run(context.Background())
		if err != nil {
			t.Fatal(err)
		}
		if len(result.Moves) != expected {
			t.Fatalf("game %d replayed %d/%d plies: %v", games+1, len(result.Moves), expected, result.Cause)
		}
		games++
	}
	if games != 20 {
		t.Fatalf("validated %d source games, want 20", games)
	}
	t.Logf("validated and replayed %d source games", games)
	assertMoveOverhead(t, trace.samples)
}

func TestOpeningPositionSentOnce(t *testing.T) {
	w, b := newScripted(nil), newScripted(nil)
	a, err := New(Config{White: w, Black: b, StartMoves: []string{"e2e4", "e7e5"}})
	if err != nil {
		t.Fatal(err)
	}
	if result := new(Result); a.broadcastPosition(result) {
		t.Fatalf("broadcast failed: %+v", result)
	}
	for _, e := range []*scripted{w, b} {
		if len(e.positions) != 1 || len(e.positions[0]) != 2 {
			t.Fatalf("positions: %v", e.positions)
		}
	}
}

// A delayed consumer must not charge time after the engine's response.
type delayedReturnEngine struct{ *instantEngine }

func (e *delayedReturnEngine) Go(p uci.GoParams) error {
	if err := e.instantEngine.Go(p); err != nil {
		return err
	}
	time.Sleep(20 * time.Millisecond)
	return nil
}
func TestClockStopsAtBestMoveArrival(t *testing.T) {
	trace := &overheadTrace{}
	w := &delayedReturnEngine{&instantEngine{moves: []string{"f2f3"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}}
	b := newScripted(nil)
	a, err := New(Config{White: w, Black: b, TimeControl: TimeControl{Initial: 10 * time.Millisecond}, MaxPlies: 1})
	if err != nil {
		t.Fatal(err)
	}
	result, err := a.Run(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(result.Moves) != 1 || result.Moves[0].Elapsed >= 10*time.Millisecond {
		t.Fatalf("clock charged after arrival: %+v", result)
	}
}

func TestQueuedBestMovePrecedesInfoCallback(t *testing.T) {
	for i := 0; i < 100; i++ {
		e := &instantEngine{best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo, 2)}
		e.best <- uci.BestMove{Move: "e2e4", ReceivedAt: time.Now()}
		e.info <- uci.AnalysisInfo{Depth: 1}
		e.info <- uci.AnalysisInfo{Depth: 2}
		calls := 0
		a, err := New(Config{White: e, Black: e, OnInfo: func(_ chess.Side, info uci.AnalysisInfo) {
			calls++
			if info.Depth != 2 {
				t.Errorf("emitted stale analysis depth %d after bestmove", info.Depth)
			}
		}})
		if err != nil {
			t.Fatal(err)
		}
		bm, info, hasInfo, err := a.awaitBestMove(context.Background(), e, time.Second, chess.White)
		if err != nil || bm.Move != "e2e4" || !hasInfo || info.Depth != 2 || calls != 1 {
			t.Fatalf("bestmove=%+v info=%+v hasInfo=%v calls=%d err=%v", bm, info, hasInfo, calls, err)
		}
	}
}

type pendingPositionEngine struct {
	*instantEngine
	ready bool
}

func (e *pendingPositionEngine) SetPosition(_ string, _ []string) error { e.ready = false; return nil }
func (e *pendingPositionEngine) IsReady(time.Duration) error {
	// Engine-side position preparation takes longer than its whole clock.
	time.Sleep(10 * time.Millisecond)
	e.ready = true
	return nil
}
func (e *pendingPositionEngine) Go(p uci.GoParams) error {
	if !e.ready {
		return fmt.Errorf("go reached engine before position preparation completed")
	}
	return e.instantEngine.Go(p)
}
func TestPositionPreparationIsOffClock(t *testing.T) {
	trace := &overheadTrace{}
	w := &pendingPositionEngine{instantEngine: &instantEngine{moves: []string{"e2e4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}}
	b := &pendingPositionEngine{instantEngine: &instantEngine{best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}}
	a, err := New(Config{White: w, Black: b, TimeControl: TimeControl{Initial: 5 * time.Millisecond}, MaxPlies: 1})
	if err != nil {
		t.Fatal(err)
	}
	result, err := a.Run(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(result.Moves) != 1 || result.Reason == chess.ReasonTimeForfeit {
		t.Fatalf("position preparation consumed the clock: %+v", result)
	}
}

type delayedDispatchEngine struct {
	*instantEngine
	started time.Time
}

func (e *delayedDispatchEngine) Go(p uci.GoParams) error {
	time.Sleep(20 * time.Millisecond)
	e.started = time.Now()
	return e.instantEngine.Go(p)
}
func (e *delayedDispatchEngine) GoStartedAt() time.Time { return e.started }
func TestClockStartsAtGoDispatch(t *testing.T) {
	trace := &overheadTrace{}
	w := &delayedDispatchEngine{instantEngine: &instantEngine{moves: []string{"e2e4"}, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo), trace: trace}}
	a, err := New(Config{White: w, Black: newScripted(nil), TimeControl: TimeControl{Initial: 10 * time.Millisecond}, MaxPlies: 1})
	if err != nil {
		t.Fatal(err)
	}
	result, err := a.Run(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(result.Moves) != 1 || result.Moves[0].Elapsed >= 10*time.Millisecond {
		t.Fatalf("runner preparation charged to engine: %+v", result)
	}
}
