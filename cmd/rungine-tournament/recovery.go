package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"rungine/internal/chess"
	"rungine/internal/live"
	"rungine/internal/tournament"
)

// Keep recovery flags together so the saved invocation can be replayed verbatim.
func recoveryFlags() (*string, *bool, *int64, *time.Duration) {
	return flag.String("state", "", "checkpoint file, saved after every completed game"),
		flag.Bool("resume", false, "resume --state FILE using its saved tournament arguments"),
		flag.Int64("seed", 1, "seed for deterministic opening order"),
		flag.Duration("engine-timeout", time.Minute, "maximum startup handshake or move wait")
}

type savedGame struct {
	Pairing tournament.Pairing
	Outcome chess.Outcome
	Reason  chess.Reason
	Loser   string
	PGN     string
	EndedAt time.Time // Zero in checkpoints written before completion times were saved.
}

type savedSPRT struct {
	Wins, Draws, Losses int
	Stopped             bool
}

type checkpoint struct {
	Version   int
	Args      []string
	Completed map[int]savedGame
	SPRT      *savedSPRT `json:",omitempty"`
}

type recovery struct {
	mu         sync.Mutex
	path       string
	state      checkpoint
	err        error
	sprtConfig *tournament.SPRTConfig
	candidate  string
	onDecision func(tournament.SPRTResult)
}

// A resume invocation supplies only --state and --resume. Tournament settings
// come from the checkpoint, so accidental default changes cannot alter a match.
func resumeArguments(args []string) ([]string, error) {
	fs := flag.NewFlagSet("resume", flag.ContinueOnError)
	path := fs.String("state", "", "")
	resume := fs.Bool("resume", false, "")
	var recoveryArgs []string
	for i := 0; i < len(args); i++ {
		a := args[i]
		if a == "--resume" || a == "-resume" || strings.HasPrefix(a, "--resume=") || strings.HasPrefix(a, "-resume=") {
			recoveryArgs = append(recoveryArgs, a)
		} else if a == "--state" || a == "-state" {
			if i+1 == len(args) {
				return nil, errors.New("--state requires a file")
			}
			recoveryArgs = append(recoveryArgs, a, args[i+1])
			i++
		} else if strings.HasPrefix(a, "--state=") || strings.HasPrefix(a, "-state=") {
			recoveryArgs = append(recoveryArgs, a)
		}
	}
	if err := fs.Parse(recoveryArgs); err != nil {
		return nil, err
	}
	if !*resume {
		return args, nil
	}
	if *path == "" {
		return nil, errors.New("--resume requires --state FILE")
	}
	if len(args) != len(recoveryArgs) {
		return nil, errors.New("--resume accepts only --state FILE; settings are restored from the checkpoint")
	}
	state, err := readCheckpoint(*path)
	if err != nil {
		return nil, err
	}
	return append(append([]string{}, state.Args...), "--state="+*path, "--resume"), nil
}

func readCheckpoint(path string) (checkpoint, error) {
	var state checkpoint
	data, err := os.ReadFile(path)
	if err != nil {
		return state, fmt.Errorf("read state: %w", err)
	}
	if err = json.Unmarshal(data, &state); err != nil {
		return state, fmt.Errorf("decode state: %w", err)
	}
	if state.Version != 1 || len(state.Args) == 0 || state.Completed == nil {
		return state, errors.New("invalid checkpoint")
	}
	for id, g := range state.Completed {
		if id != g.Pairing.GameNumber || g.PGN == "" || (g.Outcome != chess.WhiteWins && g.Outcome != chess.BlackWins && g.Outcome != chess.Drawn) {
			return state, errors.New("invalid completed game in checkpoint")
		}
	}
	return state, nil
}

func newRecovery(path string, resume bool, args []string) (*recovery, error) {
	r := &recovery{path: path, state: checkpoint{Version: 1, Args: args, Completed: map[int]savedGame{}}}
	if path == "" {
		return r, nil
	}
	if resume {
		state, err := readCheckpoint(path)
		if err != nil {
			return nil, err
		}
		r.state = state
	} else {
		if _, err := os.Stat(path); err == nil {
			return nil, errors.New("state file already exists; use --resume or a new --state file")
		} else if !os.IsNotExist(err) {
			return nil, err
		}
		if err := r.save(); err != nil {
			return nil, err
		}
	}
	return r, nil
}

func (r *recovery) save() error {
	data, err := json.MarshalIndent(r.state, "", "  ")
	if err != nil {
		return err
	}
	return atomicWrite(r.path, data)
}

// A checkpoint rename is the commit point. PGN is rebuilt from those same
// records on resume, so a crash between checkpoint and PGN writes cannot duplicate games.
func atomicWrite(path string, data []byte) error {
	f, err := os.CreateTemp(filepath.Dir(path), "."+filepath.Base(path)+"-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	if _, err = f.Write(data); err == nil {
		err = f.Sync()
	}
	closeErr := f.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	if err = os.Rename(f.Name(), path); err != nil {
		return err
	}
	dir, err := os.Open(filepath.Dir(path))
	if err != nil {
		return err
	}
	defer dir.Close()
	return dir.Sync()
}

// configureSPRT restores the observed tally and decision, without replaying
// game-number-ordered results. Older checkpoints lack the completion order.
func (r *recovery) configureSPRT(cfg tournament.SPRTConfig, candidate string, onDecision func(tournament.SPRTResult)) error {
	if r.state.SPRT == nil {
		if len(r.state.Completed) != 0 {
			return errors.New("cannot resume legacy SPRT checkpoint: stopping state was not saved")
		}
		r.state.SPRT = &savedSPRT{}
	}
	r.sprtConfig, r.candidate, r.onDecision = &cfg, candidate, onDecision
	return nil
}

func (r *recovery) hook(cfg *tournament.SchedulerConfig, cancel context.CancelFunc) {
	previous := cfg.OnGameComplete
	if r.sprtConfig != nil {
		cfg.ShouldStop = func(tournament.GameOutcome) bool {
			r.mu.Lock()
			defer r.mu.Unlock()
			return r.state.SPRT.Stopped
		}
	}
	cfg.OnGameComplete = func(o tournament.GameOutcome) {
		if o.Err == nil && o.Result != nil && (o.Result.Outcome == chess.WhiteWins || o.Result.Outcome == chess.BlackWins || o.Result.Outcome == chess.Drawn) {
			r.mu.Lock()
			if r.err == nil {
				// Persist the same completion time used by the live feed before
				// either final snapshot or index publication can fail.
				if o.Result.EndedAt.IsZero() {
					o.Result.EndedAt = time.Now()
				}
				r.state.Completed[o.Pairing.GameNumber] = savedGame{Pairing: o.Pairing, Outcome: o.Result.Outcome, Reason: o.Result.Reason, Loser: o.Result.Loser, PGN: o.PGN, EndedAt: o.Result.EndedAt}
				if r.sprtConfig != nil && !r.state.SPRT.Stopped {
					tally := r.state.SPRT
					white := o.Pairing.White.Name == r.candidate
					if white || o.Pairing.Black.Name == r.candidate {
						switch o.Result.Outcome {
						case chess.Drawn:
							tally.Draws++
						case chess.WhiteWins:
							if white {
								tally.Wins++
							} else {
								tally.Losses++
							}
						case chess.BlackWins:
							if white {
								tally.Losses++
							} else {
								tally.Wins++
							}
						}
						result := r.sprtConfig.Evaluate(tally.Wins, tally.Draws, tally.Losses)
						if result.Decision != tournament.SPRTContinue {
							tally.Stopped = true
							if r.onDecision != nil {
								r.onDecision(result)
							}
						}
					}
				}
				if r.path != "" {
					r.err = r.save()
					if r.err != nil {
						cancel()
					}
				}
			}
			r.mu.Unlock()
		}
		if previous != nil {
			previous(o)
		}
	}
}

func (r *recovery) run(ctx context.Context, sch *tournament.Scheduler, pairings []tournament.Pairing) []tournament.GameOutcome {
	var pending []tournament.Pairing
	for _, p := range pairings {
		if _, ok := r.state.Completed[p.GameNumber]; !ok {
			pending = append(pending, p)
		}
	}
	var fresh []tournament.GameOutcome
	if r.state.SPRT != nil && r.state.SPRT.Stopped {
		for _, p := range pending {
			fresh = append(fresh, tournament.GameOutcome{Pairing: p, Err: tournament.ErrSchedulerStopped})
		}
	} else {
		fresh = sch.Run(ctx, pending)
	}
	byID := make(map[int]tournament.GameOutcome, len(pairings))
	for _, o := range fresh {
		byID[o.Pairing.GameNumber] = o
	}
	result := make([]tournament.GameOutcome, 0, len(pairings))
	for _, p := range pairings {
		if g, ok := r.state.Completed[p.GameNumber]; ok {
			result = append(result, tournament.GameOutcome{Pairing: g.Pairing, Result: &tournament.Result{Outcome: g.Outcome, Reason: g.Reason, Loser: g.Loser, EndedAt: g.EndedAt}, PGN: g.PGN})
		} else {
			result = append(result, byID[p.GameNumber])
		}
	}
	return result
}

// Reconcile committed results before the scheduler skips their games.
func (r *recovery) resumeFeed(dir string, cfg tournament.SchedulerConfig) (*live.Feed, error) {
	completed := make([]tournament.GameOutcome, 0, len(r.state.Completed))
	for _, game := range r.state.Completed {
		completed = append(completed, tournament.GameOutcome{Pairing: game.Pairing, Result: &tournament.Result{Outcome: game.Outcome, EndedAt: game.EndedAt}, PGN: game.PGN})
	}
	return live.Resume(dir, cfg, completed...)
}
