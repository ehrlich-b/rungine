# Corpus checks

The optional corpus contains 18 `games.pgn` files and 30,207 recorded engine
games. Set `PGN_CORPUS` to the absolute path of its `night` directory. Relative
paths in Go tests resolve from the package directory.

```sh
PGN_CORPUS=/absolute/path/to/night PGN_REPORT=/absolute/path/to/corpus.json \
  go test -p 2 ./internal/pgn -run '^TestCorpusReplay$' -count=1 -v
```

The test verifies input hashes and per-file game counts against
`testdata/corpus-manifest.json`. The default test parses every game and replays games 300, 600, 900, etc. from
**each file** (94 games in the pinned corpus). It validates every selected SAN
move and checks checkmate/stalemate termination tags against the final position.
The sample must finish in under 60 seconds. The JSON report includes input
hashes, file counts, selected one-based game indices, final FENs, move counts,
terminal checks, elapsed time, and every refused game by file and index.

`chess.Replay` checks positions without live-game draw adjudication. Some engine
records continue with legal moves after insufficient material or a claimable
draw. Live games still use `chess.Game` and its draw policy. Result tags and
nonterminal termination labels are recorded metadata, not position oracles.

To replay every game, add `PGN_ALL=1` to the command. No partial-game limit is
supported. Full replay does not use the sample's 60-second threshold.

To measure parsing throughput separately from chess replay:

```sh
PGN_CORPUS=/absolute/path/to/night \
  go test -p 2 ./internal/pgn -run '^$' -bench '^BenchmarkCorpusParse$' -benchtime=1x -count=1
```

The benchmark preloads the corpus outside the timer, parses all files once per
iteration, and reports `games/s`. It does not assert a performance threshold.
