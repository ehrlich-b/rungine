# Tournament runner A/A validation

A local 2,000-game control used two labels, `ngn-A` and `ngn-B`, for the same
ngn executable at commit `faaf3741eaf0e2add133ffe6574a3c24db415907`.
The runner base was `a20a192b521990ba7340afbda37e604ca309e999`, with the opening
fixes described below. Both labels used the engine's default options.
No engine code was changed.

## Reproduce

From the repository root, build the pinned ngn checkout and the CLI:

```sh
mkdir -p ../sources ../tmp ../evidence/aa-final
git clone /work/cache/git/faaf3741eaf0e2add133ffe6574a3c24db415907.git ../sources/ngn
git -C ../sources/ngn checkout faaf3741eaf0e2add133ffe6574a3c24db415907
(cd ../sources/ngn && nice -n 10 go build -p 2 -o ../../tmp/ngn .)
nice -n 10 go build -p 2 -buildvcs=false -o ../tmp/rungine-tournament ./cmd/rungine-tournament
python3 scripts/validation/run_aa.py --runner ../tmp/rungine-tournament --engine ../tmp/ngn --openings ../sources/ngn/experiments/2026-09-05-nnue-smp-b0-openings-100.pgn --evidence ../evidence/aa-final --pgn ../tmp/aa-final.pgn
```

The monitor launches this command and samples the runner's own CPU separately
from its reaped engine children:

```sh
nice -n 10 taskset -c 12-15 ../tmp/rungine-tournament --engine ngn-A=../tmp/ngn --engine ngn-B=../tmp/ngn --games 2000 --tc 1+0.01 --concurrency 3 --openings ../sources/ngn/experiments/2026-09-05-nnue-smp-b0-openings-100.pgn --sample-ply 6 --pair-mode=true --max-plies 1000 --output ../tmp/aa-final.pgn --event 'NGN A/A 2000' --site NewPC
```

The book contains 100 distinct six-ply lines. The default eight-ply sample would
skip every line, so this run explicitly uses `--sample-ply 6`. Each of ten book
cycles plays every opening twice with reversed labels/colors: 1,000 pairs,
2,000 games, 20 games per opening, and exactly 1,000 White games per label.
The 1,000-ply safety ceiling never adjudicated a game. No resign or score-draw
adjudication was enabled.

## Measured result

| Measure | Result |
| --- | --- |
| ngn-A W / D / L | 597 / 791 / 612 |
| ngn-B W / D / L | 612 / 791 / 597 |
| White wins / draws / Black wins | 666 / 791 / 543 |
| Score for ngn-A | 49.625% |
| Elo delta, CLI trinomial 95% interval | -2.61, [-14.45, +9.23] |
| Elo 95% interval using pairs | [-13.77, +8.55] |
| Illegal moves / crashes / time forfeits | 0 / 0 / 0 |
| Games / replayed plies | 2,000 / 356,754 |
| Wall time | 2410.60 seconds |
| Games per hour | 2986.8 |
| Runner CPU | 1062.74 CPU seconds; 44.09% of one logical CPU |
| Engine CPU | 6374.38 CPU seconds |
| Runner share of runner + engine CPU | 14.290% |

Both Elo intervals include zero. The CLI interval is reconstructed independently
from the W/D/L trinomial variance and checked against its displayed rounding.
The pair interval uses each pair's mean score and the sample variance across
1,000 pairs with a 1.96 normal multiplier, then applies the logistic Elo transform.
This control validates execution and accounting at this workload; it does not
establish an engine strength improvement.

Terminations: {"checkmate": 1209, "fifty-move rule": 103, "insufficient material": 176, "stalemate": 2, "threefold repetition": 510}.
There were 528 read errors reporting an already-closed pipe during
normal engine shutdown. These are preserved in the raw log; all 4,000 engine
initializations and 2,000 game completions reconcile with the PGN, and no engine
crash was reported. No engine defect was found.

## Host and measurement qualification

Host: `NewPC`, AMD Ryzen 7 9800X3D 8-Core Processor, 16 logical CPUs,
`6.6.87.2-microsoft-standard-WSL2` on x86_64. Live process inspection confirmed
CPU affinity 12–15. Started 2026-11-04T20:08:00.894363+00:00; load averages at start were
[4.3095703125, 4.61767578125, 4.20068359375] and at completion [3.59912109375, 5.66552734375, 6.40625]. The sampled one-minute load
ranged from 3.60 to 11.53.

The required `nice -n 10 taskset -c 12-15` invocation inherited niceness
19 from the host, so its effective niceness remained 19.
The ordinary-user priority-change attempt was denied (RLIMIT_NICE was zero).
No privileged workaround was used. An initial incomplete pilot was interrupted
while investigating this and is retained separately; it contributes no accepted
games or statistics. A monitor precondition then rejected one launch before any
engine started. The full result above comes only from `aa-final`.

CPU counters are Linux `/proc/PID/stat` `utime+stime` for the runner and
`cutime+cstime` for its engine children. The monitor reads the final zombie's
counters before reaping it. Five-second polling bounds wall-time detection
overshoot below five seconds; throughput includes startup and shutdown.

## Independent audits and regression

`audit_aa.py` parses Result tags and movetext without importing runner code,
checks all book cycles and reversed-color pairs, verifies every completion log
and standings row, and independently computes the Elo intervals.
`replay_ngn.go` imports the pinned ngn engine, matches every SAN token against
`GenerateLegalMoves` and `MoveToSAN`, applies it with `GameMakeMove`, and verifies
checkmate, stalemate, repetition, fifty-move and material draw endings. Their
W/D/L, Result-tag counts, game counts and ply counts agree exactly.
The oracle also accepts small checkmate/stalemate fixtures and rejects an
illegal SAN fixture at game 1, ply 1.

```sh
python3 scripts/validation/restore_pgn.py ../evidence/aa-final
python3 scripts/validation/audit_aa.py --evidence ../evidence/aa-final --openings ../sources/ngn/experiments/2026-09-05-nnue-smp-b0-openings-100.pgn --check
(cd ../sources/ngn && nice -n 10 go run ../../repo/scripts/validation/replay_ngn.go ../../evidence/aa-final/aa.pgn.gz)
nice -n 10 go test -p 2 ./internal/tournament -run TestArbiterOpeningRoundTrip -count=1
```

Two runner defects were fixed before the control: `broadcastPosition` duplicated
`StartMoves` even though they were already in the game history, and PGN export
omitted those moves and used incorrect numbering for the remaining moves.
`TestArbiterOpeningRoundTrip` failed on the base and now verifies engine-position
histories and PGN replay through even/odd openings and a black-to-move FEN.

The measured artifacts live outside the checkout: `../evidence/aa.json` is the
summary; `../evidence/aa-final/` contains the lossless PGN, command, host snapshot,
raw stdout/stderr, CPU/load samples and both audit outputs. The committed
`scripts/validation/aa-inputs.json` pins their hashes. The pinned ngn source can
be restored from the local Git cache for repeat audits.

### Source provenance after relocation

The original executables were built without `-trimpath`. Their hashes in
`run.json` identify those measured binaries, but cannot identify rebuilds in
another directory: Go embeds absolute source paths, and ngn's build metadata
also records an absolute `default.pgo` path. The original binary hashes and
measurement files are preserved unchanged. This check verifies source
provenance separately; it makes no claim that new builds reproduce those bytes.

`source-provenance.json` records the runner inputs at
`3646951525c79577a3c795a6095d968628ff2a43` (the measured source with the opening
fixes) and engine inputs at `faaf3741eaf0e2add133ffe6574a3c24db415907`.
`source_provenance.py` discovers the current main-module dependency closure
with `go list -deps -json`, hashes its selected source files, embedded assets,
module files and default PGO profile, and requires the complete input map to
match. It also verifies each manifest hash against the corresponding Git object
at the recorded revision. This covers 17 runner inputs and 46 engine inputs,
including the embedded neural network, without depending on checkout paths.
The retained build-info log records the original toolchain and dependency
version; the pinned module files preserve the dependency checksums.

```sh
nice -n 10 python3 scripts/validation/check_validation.py A3
```

The small real-Go-module regression accepts identical inputs in two different
absolute directories and rejects edited Go code, module metadata, embedded
content and added source files. A3 executes it as well as checking both actual
source trees. Reusing the measured control avoids changing the experiment while
repairing its verification; the Python audit and full ngn replay still validate
all 2,000 retained games independently.

The 2,659,630-byte compressed PGN is also retained as three consecutive
`aa.pgn.gz.part-000` through `aa.pgn.gz.part-002` files, each at most 1 MiB.
These portable parts preserve the entire original gzip byte stream when an
artifact transfer limits individual file sizes. `restore_pgn.py` verifies every
part against `aa-inputs.json`, joins them in order, and verifies the original
archive hash before publishing `aa.pgn.gz`. The Python audit and acceptance
checks restore it automatically when absent. The separate 347-game pilot at
`../evidence/aa.pgn.gz` is incomplete and is never an audit input.

The frontend must be installed and built before the root Go gates because the
base embeds `frontend/dist`. Required gates are `npm ci --prefix frontend`,
`npm run build --prefix frontend`, `go vet ./...`, `go test -p 2 ./...` and
`git diff --check a20a192b521990ba7340afbda37e604ca309e999 HEAD`.
