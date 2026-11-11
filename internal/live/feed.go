// Package live publishes bounded, atomic snapshots for ordinary static hosts.
package live

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"sync"
	"sync/atomic"
	"time"

	"rungine/internal/chess"
	"rungine/internal/tournament"
	"rungine/internal/uci"
)

const RetainedGames = 64
const MaxPlies = 2048
const maxJSONBytes = 2 << 20

// Game is a self-contained snapshot. Clocks are milliseconds; scores are in
// MoveRecord.Info.Score (engine POV). PGN evaluations use White's POV.
type Game struct {
	ID         int                     `json:"id"`
	White      string                  `json:"white"`
	Black      string                  `json:"black"`
	State      string                  `json:"state"`
	Result     string                  `json:"result"`
	Error      string                  `json:"error,omitempty"`
	PGN        string                  `json:"pgn"`
	FEN        string                  `json:"fen"`
	Moves      []tournament.MoveRecord `json:"moves"`
	WhiteClock int64                   `json:"whiteClock"`
	BlackClock int64                   `json:"blackClock"`
	UpdatedAt  time.Time               `json:"updatedAt"`
}

type SummaryMove struct {
	UCI   string     `json:"uci"`
	SAN   string     `json:"san"`
	Side  chess.Side `json:"side"`
	Score uci.Score  `json:"score"`
}

type Summary struct {
	ID         int          `json:"id"`
	White      string       `json:"white"`
	Black      string       `json:"black"`
	State      string       `json:"state"`
	Result     string       `json:"result"`
	Plies      int          `json:"plies"`
	WhiteClock int64        `json:"whiteClock"`
	BlackClock int64        `json:"blackClock"`
	UpdatedAt  time.Time    `json:"updatedAt"`
	LastMove   *SummaryMove `json:"lastMove,omitempty"`
}

type Index struct {
	Version  int       `json:"version"`
	Games    []Summary `json:"games"`
	Retained int       `json:"retained"`
}

type update struct {
	rec tournament.MoveRecord
	fen string
}
type session struct {
	updates  chan update
	finish   chan tournament.GameOutcome
	done     chan struct{}
	overflow atomic.Bool
}

// Feed owns one writer per running game. Only Start/Complete may wait for I/O;
// Move does a sync.Map lookup and a nonblocking send, never a disk operation.
// A whole game's moves fit in its mailbox, even if its writer is stalled.
type Feed struct {
	dir       string
	cfg       tournament.SchedulerConfig
	active    sync.Map
	mu        sync.Mutex // writer-only index serialization
	games     map[int]Summary
	completed []int
	err       error
}

func New(dir string, cfg tournament.SchedulerConfig) (*Feed, error) {
	return open(dir, cfg, false)
}

// Resume restores the retained snapshots of a checkpointed tournament.
func Resume(dir string, cfg tournament.SchedulerConfig, completed ...tournament.GameOutcome) (*Feed, error) {
	f, err := open(dir, cfg, true)
	if err != nil {
		return nil, err
	}
	if err := f.reconcile(completed); err != nil {
		return nil, err
	}
	return f, nil
}

func open(dir string, cfg tournament.SchedulerConfig, resume bool) (*Feed, error) {
	if cfg.MaxPlies < 1 || cfg.MaxPlies > MaxPlies {
		return nil, fmt.Errorf("live feed requires --max-plies between 1 and %d", MaxPlies)
	}
	if cfg.Concurrency > RetainedGames {
		return nil, fmt.Errorf("live feed supports at most %d concurrent games", RetainedGames)
	}
	for _, s := range []string{cfg.Event, cfg.Site} {
		if len(s) > 256 {
			return nil, errors.New("live feed metadata exceeds 256 bytes")
		}
	}
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, err
	}
	// Refuse reuse rather than mix tournaments or remove unrelated files.
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	if !resume && len(entries) != 0 {
		return nil, errors.New("live directory must be empty; use a new directory for each tournament")
	}
	f := &Feed{dir: dir, cfg: cfg, games: make(map[int]Summary)}
	if resume && len(entries) != 0 {
		data, err := os.ReadFile(filepath.Join(dir, "index.json"))
		if err != nil {
			return nil, fmt.Errorf("read live index: %w", err)
		}
		var index Index
		if len(data) > maxJSONBytes || json.Unmarshal(data, &index) != nil || index.Version != 1 || index.Retained != RetainedGames || len(index.Games) > RetainedGames+cfg.Concurrency {
			return nil, errors.New("invalid live index")
		}
		for _, game := range index.Games {
			if game.ID <= 0 || f.games[game.ID].ID != 0 {
				return nil, errors.New("invalid live game ID")
			}
			f.games[game.ID] = game
			if game.State == "finished" || game.State == "error" {
				f.completed = append(f.completed, game.ID)
			}
		}
		f.sortCompleted()
		return f, nil
	}
	if err := f.atomicJSON("index.json", Index{Version: 1, Games: []Summary{}, Retained: RetainedGames}); err != nil {
		return nil, err
	}
	return f, nil
}

func (f *Feed) sortCompleted() {
	sort.SliceStable(f.completed, func(i, j int) bool {
		return f.games[f.completed[i]].UpdatedAt.Before(f.games[f.completed[j]].UpdatedAt)
	})
}

func (f *Feed) Start(p tournament.Pairing) {
	s := &session{updates: make(chan update, f.cfg.MaxPlies), finish: make(chan tournament.GameOutcome, 1), done: make(chan struct{})}
	f.active.Store(p.GameNumber, s)
	go f.writeGame(p, s)
}

func (f *Feed) Move(p tournament.Pairing, rec tournament.MoveRecord, fen string) {
	value, ok := f.active.Load(p.GameNumber)
	if !ok {
		return
	}
	// PV and analysis identifiers can be unbounded UCI input. The feed keeps
	// only bounded numerical analysis and the move itself.
	rec.Info.PV = nil
	rec.Info.EngineID = ""
	rec.Info.AnalysisID = ""
	rec.Info.PositionFEN = ""
	rec.Info.CurrMove = ""
	s := value.(*session)
	select {
	case s.updates <- update{rec, fen}:
	default:
		s.overflow.Store(true)
	}
}

func (f *Feed) Complete(o tournament.GameOutcome) {
	value, ok := f.active.Load(o.Pairing.GameNumber)
	if !ok {
		return
	}
	s := value.(*session)
	s.finish <- o
	<-s.done // Arbiter has returned; drain and publish the exact final PGN.
	f.active.Delete(o.Pairing.GameNumber)
}

// Err reports asynchronous write failures after all games have completed.
func (f *Feed) Err() error { f.mu.Lock(); defer f.mu.Unlock(); return f.err }

func (f *Feed) writeGame(p tournament.Pairing, s *session) {
	defer close(s.done)
	cfg := tournament.Config{WhiteName: p.White.Name, BlackName: p.Black.Name, Event: f.cfg.Event, Site: f.cfg.Site, Round: p.Round, StartFEN: p.StartFEN, StartMoves: p.StartMoves, TimeControl: f.cfg.TimeControl}
	result := &tournament.Result{StartedAt: time.Now(), Outcome: chess.Ongoing, Reason: chess.ReasonInProgress}
	g := Game{ID: p.GameNumber, White: p.White.Name, Black: p.Black.Name, State: "running", Result: "*", FEN: p.StartFEN, Moves: []tournament.MoveRecord{}, WhiteClock: f.cfg.TimeControl.Initial.Milliseconds(), BlackClock: f.cfg.TimeControl.Initial.Milliseconds()}
	dirty := true // the first timer tick also publishes games still starting
	apply := func(u update) {
		dirty = true
		g.Moves = append(g.Moves, u.rec)
		g.FEN = u.fen
		if u.rec.Side == chess.White {
			g.WhiteClock = u.rec.ClockAfter.Milliseconds()
		} else {
			g.BlackClock = u.rec.ClockAfter.Milliseconds()
		}
	}
	drain := func() {
		for {
			select {
			case u := <-s.updates:
				apply(u)
			default:
				return
			}
		}
	}
	publish := func(final bool) {
		result.Moves = g.Moves
		if !final {
			g.PGN = tournament.RenderPGN(cfg, result)
		}
		g.UpdatedAt = time.Now()
		if final && !result.EndedAt.IsZero() {
			g.UpdatedAt = result.EndedAt
		}
		if err := f.publish(g, final); err != nil {
			f.mu.Lock()
			if f.err == nil {
				f.err = err
			}
			f.mu.Unlock()
		}
	}
	ticker := time.NewTicker(50 * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case u := <-s.updates:
			apply(u) // coalesce writes at 20Hz, but retain every move in the snapshot
		case <-ticker.C:
			drain()
			if dirty {
				publish(false)
				dirty = false
			}
		case o := <-s.finish:
			drain()
			g.State = "finished"
			g.PGN = o.PGN
			if o.Result != nil {
				result.EndedAt = o.Result.EndedAt
				g.Result = string(o.Result.Outcome)
				g.WhiteClock = o.Result.WhiteClock.Milliseconds()
				g.BlackClock = o.Result.BlackClock.Milliseconds()
			}
			if o.Err != nil {
				g.State = "error"
				g.Error = o.Err.Error()
				if len(g.Error) > 512 {
					g.Error = g.Error[:512]
				}
			}
			if s.overflow.Load() {
				g.State = "error"
				g.Error = "live move capacity exceeded"
				f.mu.Lock()
				if f.err == nil {
					f.err = errors.New(g.Error)
				}
				f.mu.Unlock()
			}
			publish(true)
			return
		}
	}
}

func (f *Feed) publish(g Game, final bool) error {
	if len(g.White) > 256 || len(g.Black) > 256 {
		return errors.New("live engine name exceeds 256 bytes")
	}
	if err := f.atomicJSON(fmt.Sprintf("game-%d.json", g.ID), g); err != nil {
		return err
	}
	f.mu.Lock()
	defer f.mu.Unlock()
	summary := Summary{ID: g.ID, White: g.White, Black: g.Black, State: g.State, Result: g.Result, Plies: len(g.Moves), WhiteClock: g.WhiteClock, BlackClock: g.BlackClock, UpdatedAt: g.UpdatedAt}
	if len(g.Moves) > 0 {
		last := g.Moves[len(g.Moves)-1]
		summary.LastMove = &SummaryMove{last.UCI, last.SAN, last.Side, last.Info.Score}
	}
	f.games[g.ID] = summary
	var retired int
	if final {
		f.completed = append(f.completed, g.ID)
		f.sortCompleted()
		if len(f.completed) > RetainedGames {
			retired = f.completed[0]
			f.completed = f.completed[1:]
			delete(f.games, retired)
		}
	}
	index := Index{Version: 1, Games: make([]Summary, 0, len(f.games)), Retained: RetainedGames}
	for _, summary := range f.games {
		index.Games = append(index.Games, summary)
	}
	sort.Slice(index.Games, func(i, j int) bool { return index.Games[i].ID < index.Games[j].ID })
	if err := f.atomicJSON("index.json", index); err != nil {
		return err
	}
	// Retire files only after the index stops referencing them. Completed
	// games release their writer/mailbox immediately; last 64 remain replayable.
	if retired != 0 {
		return os.Remove(filepath.Join(f.dir, fmt.Sprintf("game-%d.json", retired)))
	}
	return nil
}

func (f *Feed) atomicJSON(name string, value any) error {
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}
	if len(data) > maxJSONBytes {
		return errors.New("live JSON exceeds size limit")
	}
	tmp, err := os.CreateTemp(f.dir, ".snapshot-*")
	if err != nil {
		return err
	}
	path := tmp.Name()
	defer os.Remove(path)
	if err = tmp.Chmod(0644); err == nil {
		_, err = tmp.Write(data)
	}
	closeErr := tmp.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(path, filepath.Join(f.dir, name))
}
