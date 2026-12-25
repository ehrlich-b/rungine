package book

import (
	"math/rand"
	"testing"
)

// weightedCounts draws trials times from WeightedRandom driven by r and
// returns how often each entries index was selected.
func weightedCounts(t *testing.T, r *rand.Rand, entries []Entry, trials int) []int {
	t.Helper()
	counts := make([]int, len(entries))
	for i := 0; i < trials; i++ {
		e, ok := WeightedRandom(entries, r)
		if !ok {
			t.Fatalf("WeightedRandom(%d entries) returned ok=false on trial %d", len(entries), i)
		}
		idx := -1
		for j := range entries {
			if entries[j] == e {
				idx = j
				break
			}
		}
		if idx < 0 {
			t.Fatalf("WeightedRandom returned entry %+v not present in entries", e)
		}
		counts[idx]++
	}
	return counts
}

func TestWeightedRandomEmpty(t *testing.T) {
	r := rand.New(rand.NewSource(1))
	if e, ok := WeightedRandom(nil, r); ok || e != (Entry{}) {
		t.Fatalf("WeightedRandom(nil) = %+v, ok=%v; want zero Entry and false", e, ok)
	}
}

func TestWeightedRandomSingleEntry(t *testing.T) {
	// Even with weight 0 a lone entry is always selected; verify across
	// many different seeds so the uniform fallback path is exercised.
	entries := []Entry{{Move: encMove("e2", "e4", 0), Weight: 0}}
	for seed := int64(0); seed < 32; seed++ {
		r := rand.New(rand.NewSource(seed))
		for i := 0; i < 100; i++ {
			if e, ok := WeightedRandom(entries, r); !ok || e != entries[0] {
				t.Fatalf("seed %d draw %d: WeightedRandom = %+v, ok=%v; want %+v, true", seed, i, e, ok, entries[0])
			}
		}
	}
}

func TestWeightedRandomZeroWeightNeverSelected(t *testing.T) {
	// Weights [1, 0]: total weight is 1, so r.Intn(1) is always 0 and the
	// weight-1 entry is reached first. Over a fixed seed the weight-0 entry
	// must never be picked.
	entries := []Entry{
		{Move: encMove("e2", "e4", 0), Weight: 1},
		{Move: encMove("d2", "d4", 0), Weight: 0},
	}
	r := rand.New(rand.NewSource(7))
	const trials = 5000
	counts := weightedCounts(t, r, entries, trials)
	if counts[0] != trials {
		t.Fatalf("weight-1 entry picked %d/%d times, want all %d", counts[0], trials, trials)
	}
	if counts[1] != 0 {
		t.Fatalf("weight-0 entry picked %d/%d times, want 0", counts[1], trials)
	}
}

func TestWeightedRandomAllZeroWeightsUniform(t *testing.T) {
	// Three entries all weighted 0 fall back to uniform selection (~33.3%
	// each). Over a fixed, deterministic sequence of 5000 draws each entry
	// must appear at least once and none may exceed 40% of the draws: with
	// uniform draws the standard deviation per entry is ~33, so 40% is a
	// >10-sigma bound, wide enough to be non-flaky yet tight enough to
	// catch "always pick entries[0]".
	entries := []Entry{
		{Move: encMove("e2", "e4", 0), Weight: 0},
		{Move: encMove("d2", "d4", 0), Weight: 0},
		{Move: encMove("g1", "f3", 0), Weight: 0},
	}
	r := rand.New(rand.NewSource(11))
	const trials = 5000
	counts := weightedCounts(t, r, entries, trials)
	for i, c := range counts {
		if c == 0 {
			t.Fatalf("all-zero entries: entry %d never selected in %d draws; uniform fallback requires each at least once", i, trials)
		}
		if c > trials*40/100 {
			t.Fatalf("all-zero entries: entry %d selected %d/%d times (%.1f%%), want uniform (<=40%%)", i, c, trials, 100*float64(c)/float64(trials))
		}
	}
}

func TestWeightedRandomProportion(t *testing.T) {
	// Weights [1, 3] give the weight-3 entry a true probability of 3/4 =
	// 75%. With 10,000 draws the expected count is 7500 with a standard
	// deviation of sqrt(10000*0.75*0.25) ~= 43, so the 65%-85% band
	// (6500-8500) is roughly +/-11.6 sigma: wide enough to never flake on
	// any fixed seed, tight enough that a uniform picker (~50%) or an
	// inverted picker (~25%) fails by a huge margin.
	entries := []Entry{
		{Move: encMove("e2", "e4", 0), Weight: 1},
		{Move: encMove("d2", "d4", 0), Weight: 3},
	}
	r := rand.New(rand.NewSource(99))
	const trials = 10000
	counts := weightedCounts(t, r, entries, trials)
	share := 100 * float64(counts[1]) / float64(trials)
	if share < 65 || share > 85 {
		t.Fatalf("weight-3 entry selected %d/%d times (%.1f%%), want 65%%-85%% around 75%%", counts[1], trials, share)
	}
}

func TestWeightedRandomDeterministic(t *testing.T) {
	// Two generators seeded identically must reproduce the identical
	// sequence of picks over the same entries slice.
	entries := []Entry{
		{Move: encMove("e2", "e4", 0), Weight: 1},
		{Move: encMove("d2", "d4", 0), Weight: 3},
		{Move: encMove("g1", "f3", 0), Weight: 2},
	}
	ra := rand.New(rand.NewSource(1234))
	rb := rand.New(rand.NewSource(1234))
	const draws = 100
	for i := 0; i < draws; i++ {
		ea, _ := WeightedRandom(entries, ra)
		eb, _ := WeightedRandom(entries, rb)
		if ea != eb {
			t.Fatalf("draw %d: identically seeded generators diverged: %+v != %+v", i, ea, eb)
		}
	}
}

func TestWeightedRandomSingleNonzeroAmongZeros(t *testing.T) {
	// Weights [0, 5, 0]: not every weight is zero, so this is proportional
	// selection, not the uniform fallback. Total weight is 5, r.Intn(5) is
	// in [0, 5), and the running remainder only goes negative on the
	// weight-5 entry, so it must win every draw.
	entries := []Entry{
		{Move: encMove("e2", "e4", 0), Weight: 0},
		{Move: encMove("d2", "d4", 0), Weight: 5},
		{Move: encMove("g1", "f3", 0), Weight: 0},
	}
	r := rand.New(rand.NewSource(5))
	const trials = 1000
	counts := weightedCounts(t, r, entries, trials)
	if counts[0] != 0 || counts[2] != 0 {
		t.Fatalf("zero-weight entries selected %d and %d times, want 0", counts[0], counts[2])
	}
	if counts[1] != trials {
		t.Fatalf("weight-5 entry selected %d/%d times, want all %d", counts[1], trials, trials)
	}
}
