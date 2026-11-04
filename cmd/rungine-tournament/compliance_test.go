package main

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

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
