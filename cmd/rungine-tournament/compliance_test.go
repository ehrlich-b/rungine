package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/live"
	"rungine/internal/tournament"
	"rungine/internal/uci"
)

func TestComplianceCLI(t *testing.T) {
	dir := t.TempDir()
	runner := filepath.Join(dir, "rungine-tournament")
	engine := filepath.Join(dir, "fake engine")
	for _, build := range []struct{ out, source string }{{runner, "."}, {engine, "../../internal/uci/testdata/compliance-engine.go"}} {
		if out, err := exec.Command("go", "build", "-o", build.out, build.source).CombinedOutput(); err != nil {
			t.Fatalf("build: %v\n%s", err, out)
		}
	}
	for _, tc := range []struct {
		name string
		args []string
		code int
		step string
	}{
		{"valid", []string{"--compliance", engine, "--mode", "valid"}, 0, ""},
		{"combo keywords", []string{"--compliance", engine, "--mode", "combo-keywords"}, 0, ""},
		{"info extension", []string{"--compliance", engine, "--mode", "info-extension"}, 0, ""},
		{"shutdown info", []string{"--compliance", engine, "--mode", "quit-info"}, 0, ""},
		{"equals", []string{"--compliance=" + engine, "--mode", "valid"}, 0, ""},
		{"illegal", []string{"--compliance", engine, "--mode", "illegal-bestmove"}, 1, "bestmove"},
		{"handshake bestmove", []string{"--compliance", engine, "--mode", "handshake-bestmove"}, 1, "bestmove"},
		{"handshake legal bestmove", []string{"--compliance", engine, "--mode", "handshake-legal-bestmove"}, 1, "bestmove"},
		{"malformed", []string{"--compliance", engine, "--mode", "malformed-info"}, 1, "info"},
		{"trailing malformed", []string{"--compliance", engine, "--mode", "trailing-info"}, 1, "info"},
		{"quit malformed", []string{"--compliance", engine, "--mode", "quit-malformed-info"}, 1, "info"},
		{"crash", []string{"--compliance", engine, "--mode", "crash"}, 1, "go depth"},
		{"missing argument", []string{"--compliance"}, 1, "arguments"},
		{"missing executable", []string{"--compliance", filepath.Join(dir, "absent")}, 1, "start"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			ctx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
			defer cancel()
			command := exec.CommandContext(ctx, runner, tc.args...)
			var stdout, stderr bytes.Buffer
			command.Stdout = &stdout
			command.Stderr = &stderr
			code := 0
			if err := command.Run(); err != nil {
				if exit, ok := err.(*exec.ExitError); ok {
					code = exit.ExitCode()
				} else {
					t.Fatal(err)
				}
			}
			if code != tc.code || stderr.Len() != 0 {
				t.Fatalf("exit=%d stderr=%q", code, stderr.String())
			}
			decoder := json.NewDecoder(&stdout)
			var report uci.ComplianceReport
			if err := decoder.Decode(&report); err != nil {
				t.Fatal(err)
			}
			if report.Passed != (tc.code == 0) || report.FailedStep != tc.step {
				t.Fatalf("report: %+v", report)
			}
			if err := decoder.Decode(new(any)); err != io.EOF {
				t.Fatalf("stdout contains more than one JSON report: %v", err)
			}
			if tc.name == "valid" && (len(report.Args) != 2 || report.Args[0] != "--mode" || report.Args[1] != "valid") {
				t.Fatalf("lost engine arguments: %+v", report.Args)
			}
		})
	}
}

func TestLiveTournamentResume(t *testing.T) {
	dir := t.TempDir()
	runner, engine := filepath.Join(dir, "runner"), filepath.Join(dir, "engine")
	for _, build := range []struct{ out, source string }{{runner, "."}, {engine, "../../internal/uci/testdata/compliance-engine.go"}} {
		if out, err := exec.Command("go", "build", "-o", build.out, build.source).CombinedOutput(); err != nil {
			t.Fatalf("build: %v %s", err, out)
		}
	}
	state, liveDir := filepath.Join(dir, "state.json"), filepath.Join(dir, "live")
	for _, args := range [][]string{
		{"--engine", "A=" + engine, "--engine", "B=" + engine, "--games", "1", "--pair-mode=false", "--max-plies", "2", "--state", state, "--live-dir", liveDir},
		{"--resume", "--state", state},
	} {
		ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
		out, err := exec.CommandContext(ctx, runner, args...).CombinedOutput()
		cancel()
		if err != nil {
			t.Fatalf("%v: %v\n%s", args, err, out)
		}
	}
	data, err := os.ReadFile(filepath.Join(liveDir, "index.json"))
	if err != nil {
		t.Fatal(err)
	}
	var index struct{ Games []struct{ ID int } }
	if err := json.Unmarshal(data, &index); err != nil || len(index.Games) != 1 || index.Games[0].ID != 1 {
		t.Fatalf("resumed index: %s (%v)", data, err)
	}
}

func TestLiveTournamentResumeCompletionRetention(t *testing.T) {
	dir := t.TempDir()
	runner := filepath.Join(dir, "runner")
	if out, err := exec.Command("go", "build", "-p", "2", "-o", runner, ".").CombinedOutput(); err != nil {
		t.Fatalf("build: %v %s", err, out)
	}
	statePath, liveDir := filepath.Join(dir, "state.json"), filepath.Join(dir, "live")
	if err := os.Mkdir(liveDir, 0755); err != nil {
		t.Fatal(err)
	}
	writeJSON := func(path string, value any) {
		t.Helper()
		data, err := json.Marshal(value)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, data, 0644); err != nil {
			t.Fatal(err)
		}
	}
	// No engine should start: every game has a durable checkpoint result.
	state := checkpoint{Version: 1, Args: []string{"--engine", "A=" + runner, "--engine", "B=" + runner, "--games", "66", "--max-plies", "2", "--live-dir", liveDir}, Completed: map[int]savedGame{}}
	index := live.Index{Version: 1, Retained: live.RetainedGames}
	for id := 1; id <= 66; id++ {
		p := tournament.Pairing{GameNumber: id, White: tournament.EngineSpec{Name: "A"}, Black: tournament.EngineSpec{Name: "B"}}
		pgn := tournament.RenderPGN(tournament.Config{}, &tournament.Result{Outcome: chess.Drawn})
		state.Completed[id] = savedGame{Pairing: p, Outcome: chess.Drawn, PGN: pgn}
		if id == 2 {
			continue
		} // Already evicted while game 1 was running.
		snapshot := live.Game{ID: id, State: "finished", Result: "1/2-1/2", PGN: pgn, UpdatedAt: time.Unix(int64(id), 0)}
		if id == 1 {
			snapshot.State, snapshot.Result, snapshot.PGN = "running", "*", ""
		}
		writeJSON(filepath.Join(liveDir, fmt.Sprintf("game-%d.json", id)), snapshot)
		index.Games = append(index.Games, live.Summary{ID: id, State: snapshot.State, Result: snapshot.Result, UpdatedAt: snapshot.UpdatedAt})
	}
	writeJSON(filepath.Join(liveDir, "index.json"), index)
	writeJSON(statePath, state)
	for attempt := 0; attempt < 2; attempt++ {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		out, err := exec.CommandContext(ctx, runner, "--resume", "--state", statePath).CombinedOutput()
		cancel()
		if err != nil {
			t.Fatalf("resume: %v %s", err, out)
		}
		data, err := os.ReadFile(filepath.Join(liveDir, "index.json"))
		if err != nil {
			t.Fatal(err)
		}
		if err := json.Unmarshal(data, &index); err != nil {
			t.Fatal(err)
		}
		if len(index.Games) != live.RetainedGames {
			t.Fatalf("retained %d games", len(index.Games))
		}
		indexed := map[int]bool{}
		for _, game := range index.Games {
			if game.State != "finished" || game.Result != "1/2-1/2" {
				t.Fatalf("stale game: %+v", game)
			}
			indexed[game.ID] = true
		}
		for id := 1; id <= 66; id++ {
			_, err := os.Stat(filepath.Join(liveDir, fmt.Sprintf("game-%d.json", id)))
			want := id == 1 || id >= 4
			if indexed[id] != want || (err == nil) != want {
				t.Fatalf("attempt %d game %d: indexed=%v file error=%v want=%v", attempt, id, indexed[id], err, want)
			}
		}
	}
}
