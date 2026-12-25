package book

import "math/rand"

// WeightedRandom picks one entry from entries proportionally to its
// Weight, using r as the source of randomness. entries is typically
// the result of Book.Lookup, already sorted by weight, but
// WeightedRandom does not depend on any particular order.
//
// If entries is empty, it returns the zero Entry and false.
// If every entry has Weight == 0, selection is uniform across entries
// (this avoids a zero-total-weight division and matches what a caller
// reasonably expects from a book with unweighted or corrupted entries,
// rather than always returning entries[0]).
// Otherwise, each entry is selected with probability proportional to
// its Weight relative to the sum of all entries' weights, using a
// single call to r.Intn on the total weight.
func WeightedRandom(entries []Entry, r *rand.Rand) (Entry, bool) {
	if len(entries) == 0 {
		return Entry{}, false
	}

	total := 0
	for _, e := range entries {
		total += int(e.Weight)
	}
	if total == 0 {
		return entries[r.Intn(len(entries))], true
	}

	n := r.Intn(total)
	for _, e := range entries {
		n -= int(e.Weight)
		if n < 0 {
			return e, true
		}
	}
	// Unreachable for consistent weights: n starts in [0, total) and the
	// running remainder goes negative before the last entry is exhausted.
	return entries[len(entries)-1], true
}
