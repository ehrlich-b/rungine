# Live matches

Run a native tournament, writing into a new empty directory:

```sh
go run ./cmd/rungine-tournament --engine White=/path/to/ngn --engine Black=/path/to/ngn --games 8 --tc 5+0.05 --concurrency 2 --live-dir web/live/feed --output games.pgn
```

Serve the repository as ordinary static files, then open `/web/live/`.
For another directory use `/web/live/?feed=/matches/my-match/`. Keep that
URL on the same origin, or configure CORS on the static host. The runner
starts no server. Serve `index.json` and `game-<id>.json` without caching;
the page also requests them with `cache: no-store` every 200 ms.

The page answers “which games are playing, and what is happening in the
selected game?” It shows eight compact rows with an inline expansion and
replays the selected game's PGN in the existing viewer. Each PGN replacement
resets playback and steps through newly received positions; this is not appendMove mode.

JSON schema version 1: the index contains summaries with game ID, names,
state, result, plies, millisecond clocks and update time. Each game file adds
PGN, FEN and every MoveRecord including SAN, UCI, numerical engine scores,
clocks and bestmove receipt time. Summary and top-level clocks are milliseconds;
MoveRecord ClockAfter and Elapsed use Go duration nanoseconds.
Scores in MoveRecord are engine POV;
PGN evaluations are White POV. All JSON replacements are same-directory
atomic renames. Readers can see an older complete snapshot and retry a
retired game that returns 404. Reusing a nonempty directory is rejected.

The writer coalesces moves at 50 ms, retaining all moves. Move callbacks
never do file I/O, format PGN, or wait on a mutex. Each game has a mailbox
large enough for its entire configured game, capped at 2048 plies; at most
64 games may run concurrently. Writer/mailbox storage is released at game
end. The latest 64 completed games remain replayable, plus running games;
older files are removed after index replacement. Each JSON file is capped
at 2 MiB. `--output` preserves the full tournament irrespective of retention.
Disk errors are reported by the command with a nonzero exit after games
finish, leaving play independent of storage. Shutdown/cancellation flushes
finished and interrupted games before returning.
