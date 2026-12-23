package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/rand/v2"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"rungine/internal/tournament"
)

// Config is the tournament file. Relative paths are resolved from its folder.
type Config struct {
	Event  string `json:"event"`
	Format string `json:"format"` // "gauntlet" (first engine against the rest) or "round-robin"
	// GamesPerPair is even: each opening is played with both colours.
	GamesPerPair int      `json:"gamesPerPair"`
	Concurrency  int      `json:"concurrency"`
	Seed         uint64   `json:"seed"`
	Openings     Openings `json:"openings"`
	// Clock is a tournament-wide real clock such as "10+0.1" or "40/60+0.5".
	// Leave it empty to give every engine its own nodes, depth or movetime.
	Clock          string       `json:"clock,omitempty"`
	StartupTimeout string       `json:"startupTimeout,omitempty"`
	MoveTimeout    string       `json:"moveTimeout,omitempty"`
	Adjudication   Adjudication `json:"adjudication"`
	Engines        []Engine     `json:"engines"`
}

// Openings selects the opening book (PGN, or EPD by file extension).
type Openings struct {
	File  string `json:"file"`
	Plies int    `json:"plies,omitempty"`
	Order string `json:"order,omitempty"` // "sequential" (default) or "random"
}

// Adjudication mirrors the arbiter's knobs; zero moves disables a rule.
type Adjudication struct {
	ResignScore int `json:"resignScore,omitempty"`
	ResignMoves int `json:"resignMoves,omitempty"`
	DrawScore   int `json:"drawScore,omitempty"`
	DrawMoves   int `json:"drawMoves,omitempty"`
	DrawMinPly  int `json:"drawMinPly,omitempty"`
	MaxPlies    int `json:"maxPlies,omitempty"`
}

// Engine is one entrant: either a binary (path) or a Go package (build).
type Engine struct {
	Name     string            `json:"name"`
	Path     string            `json:"path,omitempty"`
	SHA256   string            `json:"sha256,omitempty"`
	Build    *Build            `json:"build,omitempty"`
	Nodes    int64             `json:"nodes,omitempty"`
	Depth    int               `json:"depth,omitempty"`
	Movetime string            `json:"movetime,omitempty"`
	Options  map[string]string `json:"options,omitempty"`
}

// Build names a Go package compiled before the first game.
type Build struct {
	Dir     string `json:"dir"`
	Package string `json:"package"`
}

func loadConfig(path string) (Config, error) {
	var c Config
	data, err := os.ReadFile(path)
	if err != nil {
		return c, err
	}
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&c); err != nil {
		return c, fmt.Errorf("%s: %w", path, err)
	}
	if _, err := dec.Token(); err != io.EOF {
		return c, fmt.Errorf("%s: data after the config object", path)
	}
	base, err := filepath.Abs(filepath.Dir(path))
	if err != nil {
		return c, err
	}
	resolve := func(p string) string {
		if p == "" || filepath.IsAbs(p) {
			return p
		}
		return filepath.Join(base, p)
	}
	c.Openings.File = resolve(c.Openings.File)
	for i := range c.Engines {
		c.Engines[i].Path = resolve(c.Engines[i].Path)
		if b := c.Engines[i].Build; b != nil {
			b.Dir = resolve(b.Dir)
		}
	}
	if err := c.validate(); err != nil {
		return c, fmt.Errorf("%s: %w", path, err)
	}
	return c, nil
}

func (c Config) validate() error {
	switch c.Format {
	case "gauntlet", "round-robin":
	default:
		return fmt.Errorf("format %q: want gauntlet or round-robin", c.Format)
	}
	if c.GamesPerPair < 2 || c.GamesPerPair%2 != 0 {
		return fmt.Errorf("gamesPerPair %d: want a positive even number", c.GamesPerPair)
	}
	if c.Concurrency < 0 {
		return errors.New("concurrency must not be negative")
	}
	if len(c.Engines) < 2 {
		return errors.New("at least two engines are required")
	}
	switch c.Openings.Order {
	case "", "sequential", "random":
	default:
		return fmt.Errorf("openings.order %q: want sequential or random", c.Openings.Order)
	}
	if c.Openings.File != "" && !isEPD(c.Openings.File) && c.Openings.Plies < 1 {
		return errors.New("openings.plies is required for a PGN book")
	}
	if _, _, err := c.timeouts(); err != nil {
		return err
	}
	if c.Clock != "" {
		if _, err := parseClock(c.Clock); err != nil {
			return err
		}
	}
	names := map[string]bool{}
	for i, e := range c.Engines {
		if e.Name == "" || strings.ContainsAny(e.Name, "\"\\\n\r") {
			return fmt.Errorf("engine %d: name is empty or holds a quote, backslash or newline", i+1)
		}
		if names[e.Name] {
			return fmt.Errorf("duplicate engine name %q", e.Name)
		}
		names[e.Name] = true
		if (e.Path == "") == (e.Build == nil) {
			return fmt.Errorf("engine %q: give exactly one of path and build", e.Name)
		}
		if e.Build != nil && (e.Build.Dir == "" || e.Build.Package == "" || strings.HasPrefix(e.Build.Package, "-")) {
			return fmt.Errorf("engine %q: build needs dir and package", e.Name)
		}
		limits := 0
		for _, set := range []bool{e.Nodes != 0, e.Depth != 0, e.Movetime != ""} {
			if set {
				limits++
			}
		}
		if c.Clock != "" && limits != 0 {
			return fmt.Errorf("engine %q: a clock tournament takes no per-engine limit", e.Name)
		}
		if c.Clock == "" {
			if limits != 1 {
				return fmt.Errorf("engine %q: give exactly one of nodes, depth and movetime", e.Name)
			}
			if _, err := e.limit(); err != nil {
				return err
			}
		}
	}
	return nil
}

func (e Engine) limit() (*tournament.TimeControl, error) {
	switch {
	case e.Nodes > 0:
		return &tournament.TimeControl{FixedNodes: e.Nodes}, nil
	case e.Depth > 0:
		return &tournament.TimeControl{FixedDepth: e.Depth}, nil
	case e.Movetime != "":
		d, err := time.ParseDuration(e.Movetime)
		if err == nil && d >= time.Millisecond {
			return &tournament.TimeControl{FixedMovetime: d}, nil
		}
	}
	return nil, fmt.Errorf("engine %q: the search limit must be positive", e.Name)
}

// reproducible reports whether every search has a budget that does not
// depend on the clock, so that the PGN can leave all times out.
func (c Config) reproducible() bool {
	if c.Clock != "" {
		return false
	}
	for _, e := range c.Engines {
		if e.Movetime != "" {
			return false
		}
	}
	return true
}

func (c Config) timeouts() (startup, move time.Duration, err error) {
	parse := func(name, value string, fallback time.Duration) (time.Duration, error) {
		if value == "" {
			return fallback, nil
		}
		d, err := time.ParseDuration(value)
		if err != nil || d <= 0 {
			return 0, fmt.Errorf("%s %q: want a positive duration such as 60s", name, value)
		}
		return d, nil
	}
	if startup, err = parse("startupTimeout", c.StartupTimeout, 60*time.Second); err != nil {
		return
	}
	move, err = parse("moveTimeout", c.MoveTimeout, 10*time.Minute)
	return
}

// parseClock reads [moves/]seconds[+increment].
func parseClock(s string) (tournament.TimeControl, error) {
	var tc tournament.TimeControl
	bad := fmt.Errorf("clock %q: want [moves/]seconds[+increment]", s)
	rest := s
	if moves, after, found := strings.Cut(rest, "/"); found {
		n, err := strconv.Atoi(moves)
		if err != nil || n < 1 {
			return tc, bad
		}
		tc.MovesPerPeriod, rest = n, after
	}
	seconds := func(v string) (time.Duration, error) {
		f, err := strconv.ParseFloat(v, 64)
		if err != nil || !(f >= 0 && f <= 1e6) {
			return 0, bad
		}
		return time.Duration(f * float64(time.Second)), nil
	}
	base, inc, hasInc := strings.Cut(rest, "+")
	var err error
	if tc.Initial, err = seconds(base); err != nil || tc.Initial <= 0 {
		return tc, bad
	}
	if hasInc {
		if tc.Increment, err = seconds(inc); err != nil {
			return tc, bad
		}
	}
	return tc, nil
}

func isEPD(path string) bool { return strings.EqualFold(filepath.Ext(path), ".epd") }

// loadOpenings reads the book and applies the seeded order.
func (c Config) loadOpenings() ([]tournament.Opening, error) {
	if c.Openings.File == "" {
		return nil, nil
	}
	f, err := os.Open(c.Openings.File)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	var openings []tournament.Opening
	if isEPD(c.Openings.File) {
		openings, err = tournament.LoadOpeningsFromEPD(f)
	} else {
		openings, err = tournament.LoadOpeningsFromPGN(f, c.Openings.Plies)
	}
	if err != nil {
		return nil, fmt.Errorf("%s: %w", c.Openings.File, err)
	}
	if len(openings) == 0 {
		return nil, fmt.Errorf("%s: no usable openings", c.Openings.File)
	}
	if c.Openings.Order == "random" {
		rng := rand.New(rand.NewPCG(c.Seed, 0))
		rng.Shuffle(len(openings), func(i, j int) { openings[i], openings[j] = openings[j], openings[i] })
	}
	return openings, nil
}
