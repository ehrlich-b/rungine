package main

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"rungine/internal/database"
	"rungine/internal/tournament"
)

// The stored game shape lives in internal/tournament, shared with cmd/tourney.
type (
	persistedOutcome    = tournament.PersistedOutcome
	persistedEngineSpec = tournament.PersistedEngineSpec
)

func computeBinaryHash(path string) string { return tournament.ComputeBinaryHash(path) }

func toPersistedEngineSpec(s tournament.EngineSpec) persistedEngineSpec {
	return tournament.ToPersistedEngineSpec(s)
}

func toPersistedOutcome(o tournament.GameOutcome) persistedOutcome {
	return tournament.ToPersistedOutcome(o)
}

func fromPersistedOutcome(po persistedOutcome) tournament.GameOutcome {
	return tournament.FromPersistedOutcome(po)
}

// persistGame stores one finished game's outcome to the database.
func (m *TournamentManager) persistGame(tournamentID string, o tournament.GameOutcome) error {
	if m.db == nil {
		return nil
	}
	po := toPersistedOutcome(o)
	detail, err := json.Marshal(po)
	if err != nil {
		return fmt.Errorf("marshal game detail: %w", err)
	}
	rec := database.GameRecord{
		TournamentID: tournamentID,
		GameNumber:   o.Pairing.GameNumber,
		Round:        o.Pairing.Round,
		White:        o.Pairing.White.Name,
		Black:        o.Pairing.Black.Name,
		PGN:          o.PGN,
		Detail:       detail,
		CompletedAt:  time.Now(),
	}
	if o.Err != nil {
		rec.Error = o.Err.Error()
	}
	if o.Result != nil {
		rec.Outcome = string(o.Result.Outcome)
		rec.Reason = string(o.Result.Reason)
		rec.Plies = o.Result.PlyCount
	}
	return m.db.SaveGame(context.Background(), rec)
}

// persistTournamentHeader saves the initial tournament header on Start.
func (m *TournamentManager) persistTournamentHeader(run *tournamentRun) error {
	if m.db == nil {
		return nil
	}
	spec, err := json.Marshal(run.spec)
	if err != nil {
		return fmt.Errorf("marshal spec: %w", err)
	}
	rec := database.TournamentRecord{
		ID:         run.id,
		Spec:       spec,
		Status:     run.status,
		Error:      run.errStr,
		StartedAt:  run.started,
		GamesTotal: run.total,
	}
	return m.db.SaveTournament(context.Background(), rec)
}

// persistTournamentFinal updates the header after the scheduler exits.
func (m *TournamentManager) persistTournamentFinal(run *tournamentRun) error {
	if m.db == nil {
		return nil
	}
	run.mu.Lock()
	id := run.id
	status := run.status
	errMsg := run.errStr
	var finished *int64
	if run.finished != nil {
		v := run.finished.UnixMilli()
		finished = &v
	}
	var sprt []byte
	if run.sprt != nil {
		if b, err := json.Marshal(run.sprt); err == nil {
			sprt = b
		}
	}
	run.mu.Unlock()
	return m.db.UpdateTournamentStatus(context.Background(), id, status, errMsg, finished, sprt)
}

// hydrateFromDB loads stored tournaments and games into the in-memory
// runs map so List/Get serve historical entries after a restart.
func (m *TournamentManager) hydrateFromDB(ctx context.Context) error {
	if m.db == nil {
		return nil
	}
	tournaments, err := m.db.ListTournaments(ctx)
	if err != nil {
		return fmt.Errorf("list tournaments: %w", err)
	}
	// ListTournaments returns newest first. We want oldest first in m.order
	// so the GUI's append-on-create model still works.
	for i := len(tournaments) - 1; i >= 0; i-- {
		t := tournaments[i]
		var spec TournamentSpec
		if len(t.Spec) > 0 {
			if err := json.Unmarshal(t.Spec, &spec); err != nil {
				return fmt.Errorf("decode spec for %s: %w", t.ID, err)
			}
		}
		run := &tournamentRun{
			id:      t.ID,
			spec:    spec,
			status:  t.Status,
			errStr:  t.Error,
			started: t.StartedAt,
			total:   t.GamesTotal,
		}
		if t.FinishedAt != nil {
			f := *t.FinishedAt
			run.finished = &f
		}
		// Status fixup: a "running" row from a prior process is now stale.
		if run.status == "running" {
			run.status = "interrupted"
		}
		if len(t.Sprt) > 0 {
			var s SprtState
			if err := json.Unmarshal(t.Sprt, &s); err == nil {
				run.sprt = &s
			}
		}
		games, err := m.db.ListGames(ctx, t.ID)
		if err != nil {
			return fmt.Errorf("list games for %s: %w", t.ID, err)
		}
		for _, g := range games {
			var po persistedOutcome
			if len(g.Detail) > 0 {
				if err := json.Unmarshal(g.Detail, &po); err != nil {
					return fmt.Errorf("decode game %s/%d: %w", t.ID, g.GameNumber, err)
				}
			} else {
				po = persistedOutcome{
					GameNumber: g.GameNumber, Round: g.Round,
					White: persistedEngineSpec{Name: g.White},
					Black: persistedEngineSpec{Name: g.Black},
					PGN:   g.PGN,
				}
			}
			run.outcomes = append(run.outcomes, fromPersistedOutcome(po))
		}
		m.mu.Lock()
		if _, exists := m.runs[t.ID]; !exists {
			m.runs[t.ID] = run
			m.order = append(m.order, t.ID)
			// Bump counter past hydrated IDs so new tournaments don't collide.
			if n := parseRunCounter(t.ID); n > m.counter {
				m.counter = n
			}
		}
		m.mu.Unlock()
	}
	return nil
}

// parseRunCounter pulls the numeric suffix from "tNNN" run IDs, returning
// 0 for unparseable IDs (e.g. user-supplied or future formats).
func parseRunCounter(id string) int {
	if len(id) < 2 || id[0] != 't' {
		return 0
	}
	n := 0
	for _, c := range id[1:] {
		if c < '0' || c > '9' {
			return 0
		}
		n = n*10 + int(c-'0')
	}
	return n
}
