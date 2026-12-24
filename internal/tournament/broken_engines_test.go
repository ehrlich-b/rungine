//go:build unix

package tournament

import (
	"context"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/pgn"
)

// brokenFixtures builds testdata/broken-engine once and copies it to one
// file per behaviour.
func brokenFixtures(t *testing.T, names ...string) string {
	t.Helper()
	dir := t.TempDir()
	built := filepath.Join(dir, "fixture")
	if out, err := exec.Command("go", "build", "-o", built, "./testdata/broken-engine").CombinedOutput(); err != nil {
		t.Fatalf("build fixture: %v\n%s", err, out)
	}
	data, err := os.ReadFile(built)
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range names {
		if err := os.WriteFile(filepath.Join(dir, name), data, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

// processesUnder lists live processes whose executable is inside dir.
func processesUnder(dir string) []string {
	links, _ := filepath.Glob("/proc/[0-9]*/exe")
	var found []string
	for _, link := range links {
		if target, err := os.Readlink(link); err == nil && strings.HasPrefix(target, dir+"/") {
			found = append(found, link+" -> "+target)
		}
	}
	return found
}

func TestBrokenEngines(t *testing.T) {
	// good2 is last: its games show the tournament went on after every fault.
	names := []string{"good", "crash", "illegal", "nouciok", "hang", "good2"}
	dir := brokenFixtures(t, names...)
	specs := make([]EngineSpec, len(names))
	for i, name := range names {
		specs[i] = EngineSpec{Name: name, BinaryPath: filepath.Join(dir, name), StartupTimeout: 10 * time.Second,
			Limit: &TimeControl{FixedNodes: 1}}
	}
	scheduler, err := NewScheduler(SchedulerConfig{
		Concurrency: 2, MaxPlies: 40, MaxMoveTime: 5 * time.Second, ReadyTimeout: 10 * time.Second,
		OmitTimes: true, Factory: DefaultEngineFactory,
	})
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
	defer cancel()
	outcomes := scheduler.Run(ctx, BuildGauntlet(GauntletSpec{Challenger: specs[0], Field: specs[1:], GamesPerOpponent: 2}))

	want := map[string]struct {
		reason chess.Reason
		fault  string
	}{
		"crash":   {chess.ReasonEngineFailure, "engine crashed"},
		"illegal": {chess.ReasonIllegalMove, "illegal move a1a1"},
		"nouciok": {chess.ReasonTimeForfeit, "no uciok"},
		"hang":    {chess.ReasonTimeForfeit, "no move in time"},
	}
	if len(outcomes) != 10 {
		t.Fatalf("%d games, want 10", len(outcomes))
	}
	losses := map[string]map[bool]bool{}
	for _, o := range outcomes {
		if o.Err != nil || o.Result == nil || o.Result.Outcome == chess.Ongoing {
			t.Fatalf("game %d did not finish: %v", o.Pairing.GameNumber, o.Err)
		}
		opponent, white := o.Pairing.Black.Name, false
		if opponent == "good" {
			opponent, white = o.Pairing.White.Name, true
		}
		t.Logf("game %d: %s vs %s %s %s %s", o.Pairing.GameNumber, o.Pairing.White.Name, o.Pairing.Black.Name,
			o.Result.Outcome, o.Result.Reason, o.Result.Fault)

		game, err := pgn.NewParser(strings.NewReader(o.PGN)).ParseGame()
		if err != nil {
			t.Fatalf("re-read game %d: %v\n%s", o.Pairing.GameNumber, err, o.PGN)
		}
		if game.Result != string(o.Result.Outcome) || game.Tags["Result"] != game.Result {
			t.Fatalf("game %d: PGN result %q, tag %q", o.Pairing.GameNumber, game.Result, game.Tags["Result"])
		}
		replay, err := chess.NewReplay(game.Tags["FEN"])
		if err != nil {
			t.Fatal(err)
		}
		for node := game.Moves.Next; node != nil; node = node.Next {
			if err := replay.PushSAN(node.Move); err != nil {
				t.Fatalf("game %d: %v", o.Pairing.GameNumber, err)
			}
		}

		expected, broken := want[opponent]
		if !broken {
			if o.Result.Fault != "" || game.Tags["Forfeit"] != "" {
				t.Fatalf("good engines forfeited: %s", o.PGN)
			}
			continue
		}
		winner := chess.BlackWins
		if !white {
			winner = chess.WhiteWins
		}
		if o.Result.Outcome != winner || o.Result.Loser != opponent {
			t.Fatalf("%s did not lose: %s", opponent, o.PGN)
		}
		if game.Tags["Termination"] != string(expected.reason) || game.Tags["Forfeit"] != opponent+": "+expected.fault {
			t.Fatalf("%s: Termination %q, Forfeit %q", opponent, game.Tags["Termination"], game.Tags["Forfeit"])
		}
		if losses[opponent] == nil {
			losses[opponent] = map[bool]bool{}
		}
		losses[opponent][white] = true
	}
	for name := range want {
		if len(losses[name]) != 2 {
			t.Fatalf("%s should lose with both colours: %v", name, losses[name])
		}
	}
	if left := processesUnder(dir); len(left) > 0 {
		t.Fatalf("fixture processes survived: %v", left)
	}
}

// An engine that exits while starting can fail on the write or on the closed
// pipe; the recorded reason must not depend on which.
func TestBrokenEnginesDeadAtStartup(t *testing.T) {
	dir := brokenFixtures(t, "good", "dead")
	spec := func(name string) EngineSpec {
		return EngineSpec{Name: name, BinaryPath: filepath.Join(dir, name), StartupTimeout: 10 * time.Second,
			Limit: &TimeControl{FixedNodes: 1}}
	}
	scheduler, err := NewScheduler(SchedulerConfig{
		Concurrency: 4, MaxPlies: 10, MaxMoveTime: 5 * time.Second, ReadyTimeout: 10 * time.Second,
		OmitTimes: true, Factory: DefaultEngineFactory,
	})
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
	defer cancel()
	outcomes := scheduler.Run(ctx, BuildGauntlet(GauntletSpec{
		Challenger: spec("good"), Field: []EngineSpec{spec("dead")}, GamesPerOpponent: 20}))
	if len(outcomes) != 20 {
		t.Fatalf("%d games, want 20", len(outcomes))
	}
	for _, o := range outcomes {
		if o.Err != nil || o.Result == nil {
			t.Fatalf("game %d did not finish: %v", o.Pairing.GameNumber, o.Err)
		}
		winner := chess.WhiteWins
		if o.Pairing.White.Name == "dead" {
			winner = chess.BlackWins
		}
		if o.Result.Outcome != winner || o.Result.Loser != "dead" ||
			!strings.Contains(o.PGN, `[Forfeit "dead: failed to start"]`) {
			t.Fatalf("game %d: %s", o.Pairing.GameNumber, o.PGN)
		}
	}
}
