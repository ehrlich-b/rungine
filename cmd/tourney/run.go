package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"rungine/internal/chess"
	"rungine/internal/database"
	"rungine/internal/tournament"
)

const (
	tournamentID = "tourney"
	dbName       = "tourney.db"
)

// savedSpec is everything resume needs; it never reads the config or book.
type savedSpec struct {
	Config   Config               `json:"config"`
	Engines  []savedEngine        `json:"engines"`
	Openings []tournament.Opening `json:"openings"`
}

type savedEngine struct {
	// Path is relative to the tournament folder for engines built into it.
	Path   string `json:"path"`
	SHA256 string `json:"sha256"`
}

func (e savedEngine) resolve(out string) string {
	if filepath.IsAbs(e.Path) {
		return e.Path
	}
	return filepath.Join(out, e.Path)
}

type session struct {
	out            string
	db             *database.DB
	spec           savedSpec
	started        time.Time
	concurrency    int
	stdout, stderr io.Writer
}

func runNew(ctx context.Context, configPath, out string, concurrency int, stdout, stderr io.Writer) error {
	cfg, err := loadConfig(configPath)
	if err != nil {
		return err
	}
	// Read the book before touching the folder, so a bad line costs nothing.
	openings, err := cfg.loadOpenings()
	if err != nil {
		return err
	}
	if out, err = filepath.Abs(out); err != nil {
		return err
	}
	if err := os.MkdirAll(out, 0o755); err != nil {
		return err
	}
	unlock, err := lockDir(out)
	if err != nil {
		return err
	}
	defer unlock()

	db, err := database.Open(filepath.Join(out, dbName))
	if err != nil {
		return err
	}
	defer db.Close()
	if _, err := db.GetTournament(ctx, tournamentID); err == nil {
		return fmt.Errorf("%s already holds a tournament; continue it with: tourney resume --out %s", out, out)
	} else if !errors.Is(err, database.ErrNotFound) {
		return err
	}
	if err := writePID(out); err != nil {
		return err
	}

	engines, err := prepareEngines(ctx, cfg, out, stderr)
	if err != nil {
		return err
	}
	s := &session{out: out, db: db, spec: savedSpec{Config: cfg, Engines: engines, Openings: openings},
		started: time.Now(), concurrency: concurrency, stdout: stdout, stderr: stderr}
	data, err := json.Marshal(s.spec)
	if err != nil {
		return err
	}
	if err := db.SaveTournament(ctx, database.TournamentRecord{
		ID: tournamentID, Spec: data, Status: "running", StartedAt: s.started, GamesTotal: len(s.spec.pairings(out)),
	}); err != nil {
		return err
	}
	return s.play(ctx)
}

func runResume(ctx context.Context, out string, concurrency int, stdout, stderr io.Writer) error {
	s, closeSession, err := openSession(ctx, out, stdout, stderr)
	if err != nil {
		return err
	}
	defer closeSession()
	s.concurrency = concurrency
	for i, e := range s.spec.Engines {
		if err := checkHash(s.spec.Config.Engines[i].Name, e.resolve(s.out), e.SHA256); err != nil {
			return err
		}
	}
	return s.play(ctx)
}

func runVerify(out string, stdout io.Writer) error {
	s, closeSession, err := openSession(context.Background(), out, stdout, io.Discard)
	if err != nil {
		return err
	}
	defer closeSession()
	return verifyPGN(filepath.Join(s.out, pgnName), len(s.spec.pairings(s.out)), stdout)
}

// openSession locks an existing tournament folder and loads its saved spec.
func openSession(ctx context.Context, out string, stdout, stderr io.Writer) (*session, func(), error) {
	out, err := filepath.Abs(out)
	if err != nil {
		return nil, nil, err
	}
	none := fmt.Errorf("%s holds no tournament", out)
	if _, err := os.Stat(filepath.Join(out, dbName)); errors.Is(err, fs.ErrNotExist) {
		return nil, nil, none
	}
	unlock, err := lockDir(out)
	if err != nil {
		return nil, nil, err
	}
	db, err := database.Open(filepath.Join(out, dbName))
	if err != nil {
		unlock()
		return nil, nil, err
	}
	closeSession := func() { db.Close(); unlock() }
	rec, err := db.GetTournament(ctx, tournamentID)
	s := &session{out: out, db: db, stdout: stdout, stderr: stderr}
	if errors.Is(err, database.ErrNotFound) {
		err = none
	} else if err == nil {
		s.started = rec.StartedAt
		err = json.Unmarshal(rec.Spec, &s.spec)
	}
	if err == nil {
		err = writePID(out)
	}
	if err != nil {
		closeSession()
		return nil, nil, err
	}
	return s, closeSession, nil
}

func writePID(out string) error {
	return os.WriteFile(filepath.Join(out, pidName), []byte(fmt.Sprintf("%d\n", os.Getpid())), 0o644)
}

func prepareEngines(ctx context.Context, cfg Config, out string, stderr io.Writer) ([]savedEngine, error) {
	built := map[Build]string{}
	engines := make([]savedEngine, len(cfg.Engines))
	for i, e := range cfg.Engines {
		saved := savedEngine{Path: e.Path}
		if e.Build != nil {
			path, ok := built[*e.Build]
			if !ok {
				path = filepath.Join("engines", fmt.Sprintf("engine%d", len(built)+1))
				fmt.Fprintf(stderr, "building %s in %s\n", e.Build.Package, e.Build.Dir)
				cmd := exec.CommandContext(ctx, "go", "build", "-trimpath", "-buildvcs=false",
					"-o", filepath.Join(out, path), e.Build.Package)
				cmd.Dir = e.Build.Dir
				cmd.Env = append(os.Environ(), "CGO_ENABLED=0")
				if output, err := cmd.CombinedOutput(); err != nil {
					return nil, fmt.Errorf("engine %q: build: %w\n%s", e.Name, err, output)
				}
				built[*e.Build] = path
			}
			saved.Path = path
		}
		full := saved.resolve(out)
		info, err := os.Stat(full)
		if err != nil || info.IsDir() || info.Mode()&0o111 == 0 {
			return nil, fmt.Errorf("engine %q: no executable at %s", e.Name, full)
		}
		saved.SHA256 = tournament.ComputeBinaryHash(full)
		if e.SHA256 != "" && !strings.EqualFold(e.SHA256, saved.SHA256) {
			return nil, fmt.Errorf("engine %q: %s has SHA-256 %s, the config wants %s", e.Name, full, saved.SHA256, e.SHA256)
		}
		engines[i] = saved
	}
	return engines, nil
}

func checkHash(name, path, want string) error {
	if got := tournament.ComputeBinaryHash(path); got != want {
		return fmt.Errorf("engine %q: %s is missing or has changed since the tournament started", name, path)
	}
	return nil
}

// specs returns the entrants in config order.
func (s savedSpec) specs(out string) []tournament.EngineSpec {
	startup, _, _ := s.Config.timeouts()
	specs := make([]tournament.EngineSpec, len(s.Config.Engines))
	for i, e := range s.Config.Engines {
		specs[i] = tournament.EngineSpec{Name: e.Name, BinaryPath: s.Engines[i].resolve(out), Options: e.Options, StartupTimeout: startup}
		if s.Config.Clock == "" {
			specs[i].Limit, _ = e.limit() // validated on load
		}
	}
	return specs
}

func (s savedSpec) pairings(out string) []tournament.Pairing {
	specs := s.specs(out)
	if s.Config.Format == "round-robin" {
		return tournament.BuildRoundRobin(tournament.RoundRobinSpec{
			Engines: specs, Cycles: s.Config.GamesPerPair / 2, Openings: s.Openings, PairMode: true,
		})
	}
	return tournament.BuildGauntlet(tournament.GauntletSpec{
		Challenger: specs[0], Field: specs[1:], GamesPerOpponent: s.Config.GamesPerPair,
		Openings: s.Openings, PairMode: true,
	})
}

// finished reports whether an outcome is a completed game worth storing.
func finished(o tournament.GameOutcome) bool {
	return o.Err == nil && o.Result != nil && o.Result.Outcome != "" && o.Result.Outcome != chess.Ongoing
}

// play runs every game not yet stored, then writes the outputs. It is the
// only path after setup, for both run and resume.
func (s *session) play(ctx context.Context) error {
	cfg := s.spec.Config
	pairings := s.spec.pairings(s.out)
	stored, err := s.db.ListGames(ctx, tournamentID)
	if err != nil {
		return err
	}
	done := map[int]bool{}
	for _, g := range stored {
		done[g.GameNumber] = true
	}
	var todo []tournament.Pairing
	for _, p := range pairings {
		if !done[p.GameNumber] {
			todo = append(todo, p)
		}
	}
	concurrency := s.concurrency
	if concurrency <= 0 {
		concurrency = max(cfg.Concurrency, 1)
	}
	fmt.Fprintf(s.stderr, "%d games, %d already stored, playing %d with %d at once\n",
		len(pairings), len(done), len(todo), concurrency)

	startup, move, err := cfg.timeouts()
	if err != nil {
		return err
	}
	var clock tournament.TimeControl
	if cfg.Clock != "" {
		if clock, err = parseClock(cfg.Clock); err != nil {
			return err
		}
	}
	runCtx, cancel := context.WithCancel(ctx)
	defer cancel()
	var mu sync.Mutex
	var saveErr error
	count, played := len(done), 0
	adj := cfg.Adjudication
	scheduler, err := tournament.NewScheduler(tournament.SchedulerConfig{
		Concurrency: concurrency, TimeControl: clock,
		MaxPlies: adj.MaxPlies, MaxMoveTime: move, ReadyTimeout: startup, OmitTimes: cfg.reproducible(),
		ResignScore: adj.ResignScore, ResignMoves: adj.ResignMoves,
		DrawScore: adj.DrawScore, DrawMoves: adj.DrawMoves, DrawMinPly: adj.DrawMinPly,
		Event: cfg.Event, Factory: tournament.DefaultEngineFactory,
		OnGameComplete: func(o tournament.GameOutcome) {
			if !finished(o) {
				if o.Err != nil && runCtx.Err() == nil {
					fmt.Fprintf(s.stderr, "game %d did not finish: %v\n", o.Pairing.GameNumber, o.Err)
				}
				return
			}
			// Stopping a service signals the engines along with the runner, and an
			// engine's closed pipe can be seen before the signal is. Leave such a
			// game unstored so that resume plays it.
			if o.Result.Reason == chess.ReasonEngineFailure {
				select {
				case <-runCtx.Done():
					return
				case <-time.After(time.Second):
				}
			}
			mu.Lock()
			defer mu.Unlock()
			if err := s.save(o); err != nil {
				saveErr = errors.Join(saveErr, fmt.Errorf("save game %d: %w", o.Pairing.GameNumber, err))
				cancel()
				return
			}
			count++
			played++
			ending := string(o.Result.Reason)
			if o.Result.Fault != "" {
				ending += " (" + o.Result.Loser + ": " + o.Result.Fault + ")"
			}
			fmt.Fprintf(s.stderr, "[%d/%d] #%d %s vs %s %s %s\n", count, len(pairings), o.Pairing.GameNumber,
				o.Pairing.White.Name, o.Pairing.Black.Name, o.Result.Outcome, ending)
		},
	})
	if err != nil {
		return err
	}
	begin := time.Now()
	scheduler.Run(runCtx, todo)
	wall := time.Since(begin)

	switch {
	case saveErr != nil:
		return saveErr
	case ctx.Err() != nil:
		return fmt.Errorf("interrupted with %d of %d games stored; continue with: tourney resume --out %s", count, len(pairings), s.out)
	}
	return s.report(len(pairings), played, wall)
}

func (s *session) save(o tournament.GameOutcome) error {
	detail, err := json.Marshal(tournament.ToPersistedOutcome(o))
	if err != nil {
		return err
	}
	// A cancelled run must still store a game that has already finished.
	return s.db.SaveGame(context.Background(), database.GameRecord{
		TournamentID: tournamentID, GameNumber: o.Pairing.GameNumber, Round: o.Pairing.Round,
		White: o.Pairing.White.Name, Black: o.Pairing.Black.Name,
		Outcome: string(o.Result.Outcome), Reason: string(o.Result.Reason), Plies: o.Result.PlyCount,
		PGN: o.PGN, Detail: detail,
	})
}
