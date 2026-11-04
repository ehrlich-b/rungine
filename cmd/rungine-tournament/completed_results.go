package main

import "rungine/internal/tournament"

// The CLI reports scalar results and already-rendered PGN. Retaining every
// board and analysis record until a long match ends makes completed games
// participate in garbage collection while other engines' clocks are running.
// Library callers and the live viewer retain their full results as before.
func releaseCompletedDetails(out tournament.GameOutcome) {
	if out.Result == nil {
		return
	}
	out.Result.Game = nil
	out.Result.Moves = nil
}
