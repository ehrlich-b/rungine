package uci

import (
	"context"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func buildComplianceFixture(t *testing.T) string {
	t.Helper()
	path := filepath.Join(t.TempDir(), "scripted engine")
	cmd := exec.Command("go", "build", "-o", path, "testdata/compliance-engine.go")
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("build fixture: %v\n%s", err, out)
	}
	return path
}

func TestComplianceFaults(t *testing.T) {
	engine := buildComplianceFixture(t)
	for _, tc := range []struct{ mode, step, during string }{
		{"valid", "", ""},
		{"combo-keywords", "", ""},
		{"info-extension", "", ""},
		{"quit-info", "", ""},
		{"no-uciok", "uciok", "uciok"},
		{"handshake-bestmove", "bestmove", "uciok"},
		{"handshake-legal-bestmove", "bestmove", "uciok"},
		{"illegal-bestmove", "bestmove", "go depth"},
		{"malformed-info", "info", "go depth"},
		{"ignored-stop", "stop", "stop"},
		{"crash", "go depth", "go depth"},
		{"hang", "go depth", "go depth"},
		{"bad-id", "id", "uciok"},
		{"missing-id", "id", "uciok"},
		{"bad-option", "option", "uciok"},
		{"no-readyok", "isready", "isready"},
		{"ignore-position", "bestmove", "go nodes"},
		{"bad-exit", "exit", "exit"},
		{"quit-hang", "exit", "exit"},
		{"quit-close-stdout-hang", "exit", "exit"},
		{"quit-flood", "exit", "exit"},
		{"quit-long-info", "exit", "exit"},
		{"trailing-info", "info", "exit"},
		{"trailing-bestmove", "bestmove", "exit"},
		{"quit-malformed-info", "info", "exit"},
		{"early-bestmove", "stop", "stop"},
		{"flood", "go depth", "go depth"},
	} {
		t.Run(tc.mode, func(t *testing.T) {
			start := time.Now()
			report := CheckCompliance(context.Background(), engine, []string{"--mode", tc.mode}, 350*time.Millisecond)
			if elapsed := time.Since(start); elapsed > 3*time.Second {
				t.Fatalf("unbounded check: %v", elapsed)
			}
			if report.Passed != (tc.step == "") || report.FailedStep != tc.step || report.During != tc.during {
				t.Fatalf("report: %+v; want step %q during %q", report, tc.step, tc.during)
			}
			if !report.Passed && report.Error == "" {
				t.Fatal("failure has no diagnostic")
			}
			if report.Passed {
				if tc.mode == "quit-info" && report.InfoLines != 133 {
					t.Errorf("lost shutdown output: got %d info lines, want 133", report.InfoLines)
				}
				for _, step := range []string{"uci", "id", "option", "uciok", "isready", "ucinewgame", "position startpos", "position fen", "position moves", "position fen moves", "go depth", "go nodes", "go movetime", "go clocks", "go infinite", "stop", "info", "quit", "exit"} {
					found := false
					for _, check := range report.Checks {
						if check.Step == step && check.Passed {
							found = true
						}
					}
					if !found {
						t.Errorf("missing successful probe %s", step)
					}
				}
			}
			t.Logf("mode=%s passed=%v failed_step=%s during=%s elapsed=%s", tc.mode, report.Passed, report.FailedStep, report.During, time.Since(start))
		})
	}
}
func TestComplianceCancellationAndStart(t *testing.T) {
	engine := buildComplianceFixture(t)
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	start := time.Now()
	report := CheckCompliance(ctx, engine, []string{"hang"}, time.Second)
	if report.Passed || time.Since(start) > time.Second {
		t.Fatalf("cancellation: %+v", report)
	}
	report = CheckCompliance(context.Background(), filepath.Join(t.TempDir(), "absent"), nil, time.Second)
	if report.FailedStep != "start" {
		t.Fatalf("start: %+v", report)
	}
}

func TestComplianceGrammar(t *testing.T) {
	for _, line := range []string{
		"name Hash type spin default 16 min 1 max 128",
		"name Offset type spin default -3 min -10 max 10",
		"name Book type check default true",
		"name Style type combo default Very Solid var Very Solid var Aggressive",
		"name Strength type combo default max strength var max strength var Safe",
		"name Strength type combo default min strength var min strength var max strength",
		"name Strength type combo default min max var min max var Safe",
		"name File type string default", "name File type string default /a path/file",
		"name Clear Hash type button", "name File type string default my min max var path",
	} {
		if err := validateComplianceOption(strings.Fields(line)); err != nil {
			t.Errorf("valid option %q: %v", line, err)
		}
	}
	for _, line := range []string{
		"name type spin", "name Hash type", "name Hash type weird", "name Hash type spin default abc",
		"name Hash type spin min 10 max 1", "name Hash type spin min 1 max 10 default 11",
		"name Hash type spin min 1 min 2", "name Book type check default yes", "name Book type check min 1",
		"name Clear type button default true", "name Hash type spin var 3", "name Style type combo default Bad var Good",
		"name Style type combo default Safe var", "name Style type combo var var Safe",
	} {
		if err := validateComplianceOption(strings.Fields(line)); err == nil {
			t.Errorf("invalid option accepted: %q", line)
		}
	}
	for _, line := range []string{
		"depth 1 seldepth 2 score cp -20 lowerbound nodes 42 nps 4 time 1 pv e2e4 e7e5",
		"score mate -3 upperbound multipv 1 hashfull 1000 currmove a7a8q currmovenumber 1",
		"string any malformed depth banana is just text", "wdl 10 900 90 tbhits 0 sbhits 0 cpuload 1000",
		"refutation e2e4 e7e5 currline 1 d2d4 d7d5", "pv e2e4 depth 1", "vendor extension depth 1",
		"pv e2e4 vendor 7", "pv e2e4 e7e5 vendor 7 depth 2",
		"refutation e2e4 vendor 7 nodes 42", "currline 1 d2d4 d7d5 vendor 7 depth 1",
	} {
		if err := validateComplianceInfo(strings.Fields(line)); err != nil {
			t.Errorf("valid info %q: %v", line, err)
		}
	}
	for _, line := range []string{
		"", "depth", "depth banana", "nodes -1", "nodes 18446744073709551616", "score cp", "score bad 1", "score mate nope",
		"hashfull 1001", "multipv 0", "currmove a1a9", "pv e2e9", "currline 1", "wdl 1 2", "lowerbound",
		"pv e2e4 vendor 7 depth banana", "refutation e2e4 vendor 7 score cp nope",
		"currline 1 d2d4 vendor 7 nodes -1", "pv vendor 7",
	} {
		if err := validateComplianceInfo(strings.Fields(line)); err == nil {
			t.Errorf("invalid info accepted: %q", line)
		}
	}
	for _, tc := range []struct {
		line  string
		valid bool
	}{
		{"bestmove e2e4", true}, {"bestmove e2e4 ponder e7e5", true},
		{"bestmove e2e5", false}, {"bestmove 0000", false}, {"bestmove (none)", false},
		{"bestmove", false}, {"bestmove e2e4 extra", false}, {"bestmove e2e4 ponder e2e3", false},
	} {
		err := validateComplianceBestMove(strings.Fields(tc.line), "", nil)
		if (err == nil) != tc.valid {
			t.Errorf("bestmove %q: %v", tc.line, err)
		}
	}
}
