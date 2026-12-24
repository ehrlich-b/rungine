//go:build unix

package main

import (
	"bufio"
	"bytes"
	"context"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"

	"rungine/internal/database"
)

const testBook = `[Opening "open"]

1. e4 e5 *

[Opening "queen"]

1. d4 d5 *

[Opening "english"]

1. c4 e5 *
`

// fixtureTournament builds the runner and the fixture engines and writes a
// round robin of two slow good engines and one that crashes.
func fixtureTournament(t *testing.T) (runner, config string) {
	t.Helper()
	dir := t.TempDir()
	build := func(out, pkg string) {
		if output, err := exec.Command("go", "build", "-o", out, pkg).CombinedOutput(); err != nil {
			t.Fatalf("build %s: %v\n%s", pkg, err, output)
		}
	}
	runner = filepath.Join(dir, "tourney")
	build(runner, ".")
	fixture := filepath.Join(dir, "slow")
	build(fixture, "../../internal/tournament/testdata/broken-engine")
	data, err := os.ReadFile(fixture)
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"slow2", "crash"} {
		if err := os.WriteFile(filepath.Join(dir, name), data, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	config = filepath.Join(dir, "config.json")
	write := func(path, content string) {
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	write(filepath.Join(dir, "book.pgn"), testBook)
	write(config, `{"event": "test", "format": "round-robin", "gamesPerPair": 6, "concurrency": 2, "seed": 7,
		"openings": {"file": "book.pgn", "plies": 2, "order": "random"}, "startupTimeout": "20s", "moveTimeout": "20s",
		"adjudication": {"maxPlies": 40},
		"engines": [
			{"name": "A", "path": "slow", "nodes": 100},
			{"name": "B", "path": "slow2", "nodes": 200},
			{"name": "C", "path": "crash", "depth": 3}]}`)
	return runner, config
}

func storedGames(t *testing.T, out string) int {
	t.Helper()
	db, err := database.Open(filepath.Join(out, dbName))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	games, err := db.ListGames(context.Background(), tournamentID)
	if err != nil {
		t.Fatal(err)
	}
	return len(games)
}

func TestKillAndResume(t *testing.T) {
	runner, config := fixtureTournament(t)
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
	defer cancel()
	run := func(args ...string) (string, error) {
		output, err := exec.CommandContext(ctx, runner, args...).CombinedOutput()
		return string(output), err
	}
	whole := filepath.Join(t.TempDir(), "whole")
	output, err := run("run", "--config", config, "--out", whole)
	if err != nil || !strings.Contains(output, "PGN re-read: 18 games, 0 errors") {
		t.Fatalf("uninterrupted run: %v\n%s", err, output)
	}
	want, err := os.ReadFile(filepath.Join(whole, pgnName))
	if err != nil {
		t.Fatal(err)
	}
	if output, err = run("run", "--config", config, "--out", whole); err == nil || !strings.Contains(output, "tourney resume") {
		t.Fatalf("a used folder was accepted: %v\n%s", err, output)
	}

	killed := filepath.Join(t.TempDir(), "killed")
	victim := exec.CommandContext(ctx, runner, "run", "--config", config, "--out", killed, "--concurrency", "1")
	progress, err := victim.StderrPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err := victim.Start(); err != nil {
		t.Fatal(err)
	}
	lines := bufio.NewScanner(progress)
	for lines.Scan() {
		if strings.HasPrefix(lines.Text(), "[4/18]") {
			break
		}
	}
	// While the first runner lives, a second one is turned away.
	if output, err := run("resume", "--out", killed); err == nil || !strings.Contains(output, "another runner") {
		t.Fatalf("second runner: %v\n%s", err, output)
	}
	if err := victim.Process.Kill(); err != nil { // SIGKILL
		t.Fatal(err)
	}
	io.Copy(io.Discard, progress)
	victim.Wait()
	stored := storedGames(t, killed)
	if stored < 4 || stored >= 18 {
		t.Fatalf("%d games stored at the kill", stored)
	}

	output, err = run("resume", "--out", killed)
	if err != nil {
		t.Fatalf("resume: %v\n%s", err, output)
	}
	got, err := os.ReadFile(filepath.Join(killed, pgnName))
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, want) {
		t.Fatalf("resumed PGN differs:\n%s\n---\n%s", got, want)
	}
	if !strings.Contains(string(want), `[Forfeit "C: engine crashed"]`) {
		t.Fatal("no forfeit in the fixture tournament")
	}

	// A damaged file is caught by the re-read.
	damaged := strings.Replace(string(want), " 1/2-1/2\n", "\n", 1)
	if damaged == string(want) {
		damaged = strings.Replace(string(want), " 1-0\n", "\n", 1)
	}
	if err := os.WriteFile(filepath.Join(killed, pgnName), []byte(damaged), 0o644); err != nil {
		t.Fatal(err)
	}
	if output, err := run("verify", "--out", killed); err == nil || !strings.Contains(output, "PGN error") {
		t.Fatalf("verify accepted a damaged PGN: %v\n%s", err, output)
	}
}

// A service stop signals the engines and the runner together, so an engine can
// die before the runner notices; that game must not be stored as its loss.
func TestStopRecordsNoFalseForfeit(t *testing.T) {
	runner, config := fixtureTournament(t)
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
	defer cancel()
	whole := filepath.Join(t.TempDir(), "whole")
	if output, err := exec.CommandContext(ctx, runner, "run", "--config", config, "--out", whole).CombinedOutput(); err != nil {
		t.Fatalf("uninterrupted run: %v\n%s", err, output)
	}
	want, err := os.ReadFile(filepath.Join(whole, pgnName))
	if err != nil {
		t.Fatal(err)
	}

	// Hold every search, so that no game can end before the engines are killed.
	hold := filepath.Join(filepath.Dir(runner), "hold")
	if err := os.Mkdir(hold, 0o755); err != nil {
		t.Fatal(err)
	}
	stopped := filepath.Join(t.TempDir(), "stopped")
	victim := exec.CommandContext(ctx, runner, "run", "--config", config, "--out", stopped)
	progress, err := victim.StderrPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err := victim.Start(); err != nil {
		t.Fatal(err)
	}
	stored, ended := make(chan struct{}, 18), make(chan struct{})
	go func() {
		defer close(ended)
		for lines := bufio.NewScanner(progress); lines.Scan(); {
			if strings.HasPrefix(lines.Text(), "[") {
				stored <- struct{}{}
			}
		}
	}()
	for deadline := time.Now().Add(30 * time.Second); ; time.Sleep(10 * time.Millisecond) {
		if searching, _ := os.ReadDir(hold); len(searching) == 2 { // one in each of two games
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("no game was running")
		}
	}
	links, _ := filepath.Glob("/proc/[0-9]*/exe")
	killed := 0
	for _, link := range links {
		target, err := os.Readlink(link)
		if err != nil || target == runner || !strings.HasPrefix(target, filepath.Dir(runner)+"/") {
			continue
		}
		if pid, err := strconv.Atoi(filepath.Base(filepath.Dir(link))); err == nil {
			syscall.Kill(pid, syscall.SIGKILL)
			killed++
		}
	}
	if killed < 2 {
		t.Fatalf("%d engines killed", killed)
	}
	// A runner that stores the loss does so at once; one that waits for the stop
	// must get it within its one second.
	select {
	case <-stored:
	case <-time.After(300 * time.Millisecond):
	}
	if err := victim.Process.Kill(); err != nil {
		t.Fatal(err)
	}
	<-ended
	victim.Wait()
	if err := os.RemoveAll(hold); err != nil {
		t.Fatal(err)
	}

	if output, err := exec.CommandContext(ctx, runner, "resume", "--out", stopped).CombinedOutput(); err != nil {
		t.Fatalf("resume: %v\n%s", err, output)
	}
	got, err := os.ReadFile(filepath.Join(stopped, pgnName))
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, want) {
		t.Fatalf("resumed PGN differs:\n%s\n---\n%s", got, want)
	}
}

func TestConfigRejected(t *testing.T) {
	good := `{"format": "gauntlet", "gamesPerPair": 2, "engines": [
		{"name": "a", "path": "x", "nodes": 1}, {"name": "b", "path": "y", "nodes": 2}]}`
	load := func(text string) error {
		path := filepath.Join(t.TempDir(), "c.json")
		if err := os.WriteFile(path, []byte(text), 0o644); err != nil {
			t.Fatal(err)
		}
		_, err := loadConfig(path)
		return err
	}
	if err := load(good); err != nil {
		t.Fatal(err)
	}
	for _, change := range [][2]string{
		{`"format": "gauntlet"`, `"format": "swiss"`},
		{`"gamesPerPair": 2`, `"gamesPerPair": 3`},
		{`"gamesPerPair": 2`, `"gamesPerPair": 2, "typo": 1`},
		{`"name": "b"`, `"name": "a"`},
		{`"path": "y", `, ``},
		{`"nodes": 2`, `"nodes": 2, "depth": 3`},
		{`, "nodes": 2`, ``},
		{`"nodes": 2`, `"nodes": -2`},
		{`"nodes": 2`, `"movetime": "soon"`},
		{`"gamesPerPair": 2`, `"gamesPerPair": 2, "clock": "10+0.1"`},
		{`"gamesPerPair": 2`, `"gamesPerPair": 2, "startupTimeout": "-1s"`},
	} {
		text := strings.Replace(good, change[0], change[1], 1)
		if text == good {
			t.Fatalf("bad case %q", change[0])
		}
		if load(text) == nil {
			t.Errorf("accepted %s -> %s", change[0], change[1])
		}
	}
}

func TestParseClock(t *testing.T) {
	tc, err := parseClock("40/60+0.5")
	if err != nil || tc.MovesPerPeriod != 40 || tc.Initial != time.Minute || tc.Increment != 500*time.Millisecond {
		t.Fatal(tc, err)
	}
	for _, bad := range []string{"", "x", "0+1", "10+", "0/10", "NaN", "-5"} {
		if _, err := parseClock(bad); err == nil {
			t.Errorf("accepted %q", bad)
		}
	}
}
