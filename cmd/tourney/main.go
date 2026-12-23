// Command tourney runs engine gauntlets and round robins unattended from a
// config file, stores every finished game, and resumes after being killed.
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"log/slog"
	"os"
	"os/signal"
	"strings"
	"syscall"
)

const usage = `usage:
  tourney run    --config FILE --out DIR [--concurrency N]
  tourney resume --out DIR [--concurrency N]
  tourney verify --out DIR
`

func main() {
	slog.SetDefault(slog.New(quietHandler{slog.NewTextHandler(os.Stderr, &slog.HandlerOptions{Level: slog.LevelError})}))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := command(ctx, os.Args[1:], os.Stdout, os.Stderr); err != nil {
		fmt.Fprintln(os.Stderr, "tourney:", err)
		os.Exit(1)
	}
}

func command(ctx context.Context, args []string, stdout, stderr io.Writer) error {
	if len(args) == 0 {
		return errors.New("missing subcommand\n" + usage)
	}
	name := args[0]
	flags := flag.NewFlagSet("tourney "+name, flag.ContinueOnError)
	flags.SetOutput(stderr)
	out := flags.String("out", "", "tournament folder")
	var config *string
	var concurrency *int
	switch name {
	case "run":
		config = flags.String("config", "", "tournament config file (JSON)")
		concurrency = flags.Int("concurrency", 0, "games at once (overrides the config)")
	case "resume":
		concurrency = flags.Int("concurrency", 0, "games at once (overrides the config)")
	case "verify":
	default:
		return fmt.Errorf("unknown subcommand %q\n%s", name, usage)
	}
	if err := flags.Parse(args[1:]); err != nil {
		return err
	}
	if flags.NArg() > 0 {
		return fmt.Errorf("unexpected argument %q", flags.Arg(0))
	}
	if *out == "" {
		return errors.New("--out is required")
	}
	switch name {
	case "run":
		if *config == "" {
			return errors.New("--config is required")
		}
		return runNew(ctx, *config, *out, *concurrency, stdout, stderr)
	case "resume":
		return runResume(ctx, *out, *concurrency, stdout, stderr)
	}
	return runVerify(*out, stdout)
}

// quietHandler drops the pipe-closed message every stopped engine logs.
type quietHandler struct{ slog.Handler }

func (h quietHandler) Handle(ctx context.Context, r slog.Record) error {
	closed := false
	if r.Message == "read error" {
		r.Attrs(func(a slog.Attr) bool {
			closed = closed || strings.Contains(a.Value.String(), "file already closed")
			return true
		})
	}
	if closed {
		return nil
	}
	return h.Handler.Handle(ctx, r)
}

func (h quietHandler) WithAttrs(attrs []slog.Attr) slog.Handler {
	return quietHandler{h.Handler.WithAttrs(attrs)}
}

func (h quietHandler) WithGroup(name string) slog.Handler {
	return quietHandler{h.Handler.WithGroup(name)}
}
