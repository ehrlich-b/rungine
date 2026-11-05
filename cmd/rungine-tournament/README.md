Run a tournament with per-game fault recovery:

```sh
go run ./cmd/rungine-tournament --engine A=/path/to/a --engine B=/path/to/b \
  --games 30 --state match.json --output match.pgn --seed 1104
```

A crash, closed engine output, failed startup or illegal move loses that game.
A startup handshake or move that exceeds `--engine-timeout` (default `1m`)
loses on time. Real clocks still apply their own, shorter deadlines. Each game
starts fresh engine processes. On Unix, cleanup kills the engine process group.

The checkpoint saves settings and completed games atomically after each result.
SIGINT stops dispatch and cancels active games. Resume with only the checkpoint:

```sh
go run ./cmd/rungine-tournament --state match.json --resume
```

Unfinished games restart from their opening; finished games keep their game
numbers and results. PGN is regenerated from checkpoint results, so repeated
resume does not append duplicates. Standings and SPRT counts include saved
games. Match, round-robin, gauntlet and Swiss schedules are reconstructed from
the saved arguments. `--seed` determines the opening order. Keep engine binaries
and opening files available at the same paths with the same contents. Use a new
state filename to start a new tournament; an existing checkpoint is never
silently replaced. A checkpoint write failure stops the tournament with an error.

SPRT checkpoints retain the observed tally and stopping decision as games finish.
Older checkpoints with completed SPRT games cannot be resumed because their
original stopping decision was not recorded.
