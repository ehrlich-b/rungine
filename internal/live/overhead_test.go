package live

import (
	"context"
	"encoding/json"
	"math"
	"math/rand"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"
	"time"

	"rungine/internal/tournament"
	"rungine/internal/uci"
)

// instantEngine returns a legal four-ply mate immediately, with no search,
// sleeps, subprocess start time, or clock control to hide publication cost.
type instantEngine struct {
	moves []string
	at    int
	best  chan uci.BestMove
	info  chan uci.AnalysisInfo
}

func (e *instantEngine) SetPosition(string, []string) error { return nil }
func (e *instantEngine) Go(uci.GoParams) error {
	m := e.moves[e.at]
	e.at++
	e.best <- uci.BestMove{Move: m, ReceivedAt: time.Now()}
	return nil
}
func (e *instantEngine) StopSearch() error                    { return nil }
func (e *instantEngine) BestMoveChannel() <-chan uci.BestMove { return e.best }
func (e *instantEngine) InfoChannel() <-chan uci.AnalysisInfo { return e.info }
func instantFactory(_ context.Context, s tournament.EngineSpec) (*tournament.RunningEngine, error) {
	moves := []string{s.Options["m0"], s.Options["m1"]}
	return &tournament.RunningEngine{Engine: &instantEngine{moves: moves, best: make(chan uci.BestMove, 1), info: make(chan uci.AnalysisInfo)}, Stop: func() error { return nil }}, nil
}
func percentile(values []float64, p float64) float64 {
	v := append([]float64(nil), values...)
	sort.Float64s(v)
	return v[int(math.Ceil(float64(len(v))*p))-1]
}

func TestInstantEngineOverhead(t *testing.T) {
	path := os.Getenv("LIVE_OVERHEAD")
	if path == "" {
		t.Skip("explicit overhead measurement only")
	}
	if !filepath.IsAbs(path) {
		t.Fatal("LIVE_OVERHEAD must be absolute and outside the checkout")
	}
	var fixture struct {
		Seed         int64 `json:"seed"`
		White, Black []string
	}
	input, err := os.ReadFile("../evidence/live-overhead.json")
	if err != nil {
		t.Fatal(err)
	}
	if err = json.Unmarshal(input, &fixture); err != nil {
		t.Fatal(err)
	}
	if len(fixture.White) != 2 || len(fixture.Black) != 2 {
		t.Fatal("invalid instant engine fixture")
	}
	status, err := os.ReadFile("/proc/self/status")
	if err != nil {
		t.Fatal(err)
	}
	affinity := ""
	for _, line := range strings.Split(string(status), "\n") {
		if strings.HasPrefix(line, "Cpus_allowed_list:") {
			affinity = strings.TrimSpace(strings.TrimPrefix(line, "Cpus_allowed_list:"))
		}
	}
	if affinity != "12-15" {
		t.Fatalf("expected taskset CPUs 12-15, got %q", affinity)
	}
	const games = 512
	seed := fixture.Seed // scripted deterministic engine; same transcript in both modes
	run := func(enabled bool) []float64 {
		samples := []float64{}
		cfg := tournament.SchedulerConfig{Concurrency: 1, MaxPlies: 4, TimeControl: tournament.TimeControl{FixedDepth: 1}, Factory: instantFactory}
		var f *Feed
		if enabled {
			var err error
			f, err = New(t.TempDir(), cfg)
			if err != nil {
				t.Fatal(err)
			}
			cfg.OnGameStart = f.Start
			cfg.OnGameComplete = f.Complete
		}
		cfg.OnGameMove = func(p tournament.Pairing, rec tournament.MoveRecord, fen string) {
			if f != nil {
				f.Move(p, rec, fen)
			}
			samples = append(samples, float64(time.Since(rec.BestMoveAt).Nanoseconds())/1e6)
		}
		scheduler, err := tournament.NewScheduler(cfg)
		if err != nil {
			t.Fatal(err)
		}
		pairings := make([]tournament.Pairing, games)
		random := rand.New(rand.NewSource(seed))
		for i := range pairings {
			pairings[i] = pairing(i + 1)
			first := fixture.White[0]
			if random.Intn(2) == 1 {
				first = "f2f4"
			}
			pairings[i].White.Options = map[string]string{"m0": first, "m1": fixture.White[1]}
			pairings[i].Black.Options = map[string]string{"m0": fixture.Black[0], "m1": fixture.Black[1]}
		}
		for _, o := range scheduler.Run(context.Background(), pairings) {
			if o.Err != nil || o.Result.PlyCount != 4 {
				t.Fatalf("bad instant game: %+v", o)
			}
		}
		if f != nil && f.Err() != nil {
			t.Fatal(f.Err())
		}
		return samples
	}
	// Warm both paths before measuring the declared pair.
	run(false)
	run(true)
	without, with := run(false), run(true)
	delta := make([]float64, len(with))
	for i := range delta {
		delta[i] = with[i] - without[i]
	}
	overhead := percentile(with, .99) - percentile(without, .99)
	report := map[string]any{"seed": seed, "engine": "instant scripted UCI interface, fools mate", "concurrency": 1, "gamesPerMode": games, "samplesPerMode": len(with), "measurement": "bestmove receipt through validation, SAN, FEN and OnGameMove return; milliseconds", "withoutMs": without, "withMs": with, "pairedDeltaMs": delta, "withoutP99Ms": percentile(without, .99), "withP99Ms": percentile(with, .99), "overheadP99Ms": overhead, "pairedDeltaP99Ms": percentile(delta, .99), "statistic": "p99(with live-dir) minus p99(without live-dir), identical seeded move transcript", "thresholdMs": 1, "cpus": affinity}
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		t.Fatal(err)
	}
	data, _ := json.MarshalIndent(report, "", "  ")
	if err := os.WriteFile(path, append(data, '\n'), 0644); err != nil {
		t.Fatal(err)
	}
	if overhead > 1 {
		t.Fatalf("p99 overhead %.3fms exceeds 1ms", overhead)
	}
	t.Logf("p99 with %.3fms minus without %.3fms = %.3fms, %d samples", percentile(with, .99), percentile(without, .99), overhead, len(delta))
}
