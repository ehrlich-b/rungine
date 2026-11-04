package main

import (
	"context"
	"encoding/json"
	"flag"
	"io"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"rungine/internal/uci"
)

// Register usage here to keep the compliance flags separate from tournament flags.
var complianceFlag = flag.String("compliance", "", "check UCI compliance: --compliance ENGINE [ARGS...] (JSON on stdout)")

func complianceCommand(args []string, out io.Writer) (handled bool, code int) {
	if len(args) == 0 || (args[0] != "--compliance" && args[0] != "-compliance" && !strings.HasPrefix(args[0], "--compliance=") && !strings.HasPrefix(args[0], "-compliance=")) {
		return false, 0
	}
	engine := ""
	engineArgs := args[1:]
	if eq := strings.IndexByte(args[0], '='); eq >= 0 {
		engine = args[0][eq+1:]
	} else if len(args) > 1 {
		engine = args[1]
		engineArgs = args[2:]
	}
	report := uci.ComplianceReport{Engine: engine, Checks: []uci.ComplianceCheck{}}
	if engine == "" {
		report.FailedStep = "arguments"
		report.Error = "usage: --compliance ENGINE [ARGS...]"
	} else {
		ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
		defer cancel()
		report = uci.CheckCompliance(ctx, engine, engineArgs, 5*time.Second)
	}
	encoder := json.NewEncoder(out)
	encoder.SetIndent("", "  ")
	if err := encoder.Encode(report); err != nil {
		return true, 1
	}
	if !report.Passed {
		return true, 1
	}
	return true, 0
}
