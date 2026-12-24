# Kibitz

Kibitz is a web-first chess game viewer, engine runner and tournament runner.
The embeddable viewer runs entirely in the browser, without a server API or a
desktop shell. Its npm package is `kibitz-chess`.

```html
<script src="./rungine-viewer.js" defer></script>
<rungine-viewer src="./game.pgn"></rungine-viewer>
```

Copy the viewer bundle to your site and serve the PGN from the same origin or
with CORS enabled. See the [viewer guide](web/viewer/README.md) and
[example](web/examples/demo/index.html) for inline PGN, playback and events.
The existing element and event names retain their `rungine` spelling.

## What runs where

- The viewer and PGN replay run in the browser. Browser analysis runs the
  bundled NGN engine locally in WebAssembly; see [browser analysis](docs/browser-engine.md).
- Engine management, native UCI processes and tournament execution currently
  use the local Go backend through the Wails desktop app or tournament CLI.
  Browser analysis does not require the desktop backend.
- The Wails shell remains available for desktop workflows; local engine and
  tournament data lives in `~/.rungine` (override with `RUNGINE_DATA_DIR`).

## Build and test

Go 1.25+ and Node.js are required. From the repository root:

```sh
npm ci --prefix frontend
npm run build:viewer --prefix frontend
npm run build --prefix frontend
go vet ./...
go test ./...
```

Serve `frontend/dist/build` as static assets after the frontend build. The
viewer bundle is `web/viewer/rungine-viewer.js`. For the desktop app, `make
build` also requires the Wails v2 CLI and its platform dependencies. See
[V1.md](V1.md) for project direction; [DESIGN.md](DESIGN.md) and
[TODO.md](TODO.md) are historical.

Avoid real-engine checks on battery; stored replays and browser mocks cover UI changes.

## Verification scoreboard

Run `python3 scripts/scoreboard.py --json ../rungine-scoreboard.json` with
Python 3, Go 1.25+, Node.js and Clang with the WebAssembly linker installed.
The report includes six verification groups, asset sizes and page wiring.
Set `PLAYWRIGHT_BROWSERS_PATH` to an installed browser cache for the Chromium
smoke, or pass `--skip-browser`. Pass `--measure-wasm` to sample WASM speed.

## Local data

Engine registrations and tournament history are stored in `~/.rungine`. Set `RUNGINE_DATA_DIR` to use a separate directory for manual testing. Analysis tabs are stored in the desktop WebView's local storage. PGN exports use the native save dialog.

## Web viewer

Embed a chess replay with one self-contained script and `<rungine-viewer>`.
See [usage and build instructions](web/viewer/README.md) and the
[annotated example](web/examples/demo/index.html). The browser viewer needs
no Wails backend.

## License

Rungine is available under the [MIT License](LICENSE). Copyright (c) 2026
Bryan Ehrlich. Bundled third-party notices accompany the web viewer.
## UCI compliance

Check a local engine before entering it in a tournament:

```sh
go build -o rungine-tournament ./cmd/rungine-tournament
./rungine-tournament --compliance /path/to/engine [engine arguments...] > compliance.json
```

Put `--compliance` first. Every argument after the executable is passed directly
as an engine argument, including flags; paths with spaces work with normal shell
quoting. Stdout contains one JSON report and the command exits 0 for a pass or 1
for a failure. `failed_step`, `during`, and `error` identify the first failure and
its search context. `checks` lists completed probes; `options` and `info_lines`
count validated output.

The check covers identification, advertised option grammar, readiness, new game,
startpos/FEN with moves, depth/nodes/movetime/clocks, info grammar, legal bestmove
and ponder moves, stop during infinite search, and clean exit after quit. Each
response has a five-second deadline; a failed engine is killed and reaped. An
advertised `OwnBook` check option is disabled to exercise search and stop.
Unknown UCI extension tokens are tolerated. This is a bounded protocol smoke
check; it does not certify playing strength or exhaustive protocol behavior.

The normal Go suite builds a scripted peer from
`internal/uci/testdata/compliance-engine.go` and tests missing uciok, illegal
bestmove, malformed info, ignored stop, crashes, hangs, and other protocol faults
without requiring an installed chess engine.
### Paired tournament statistics and progress

A two-engine match uses paired openings by default. Its final report includes
pentanomial counts for pair scores 0, 0.5, 1, 1.5 and 2, logistic Elo,
normalized Elo (nElo), 95% normal confidence intervals, and likelihood of
superiority (LOS). Pairs with errors or an unfinished game are excluded from
paired statistics. Zero pair variance makes nElo and its interval undefined;
LOS then uses its limiting value. Normal intervals can be unreliable for small
samples or a degenerate empirical distribution.

With pair mode enabled, `--sprt elo0,elo1,alpha,beta` uses a pentanomial
constrained multinomial GSPRT. Hypotheses remain in **logistic Elo** units.
Without pair mode it retains the existing trinomial SPRT. The independent
reference in `scripts/sprt_reference.py` documents the Fishtest mathematics.

`--progress-json FILE` writes match progress as NDJSON, at most four updates per
second plus one terminal event. Each event has `games`, `wins`, `draws`,
`losses`, `pairs`, `pentanomial`, `llr`, `lower_bound`, `upper_bound`, `decision`
and `terminal`. It works with or without `--sprt`; without SPRT, LLR is zero.
Only the final event has `terminal: true`; its decision is `accept H0`,
`accept H1`, `completed`, or `cancelled`. Boundary decisions are retained while
in-flight games finish, and final counts include those games. Failed games are
excluded. Cancellation flushes a terminal event when shutdown is graceful.

To independently compare 24 numerical vectors and tally a real 40-game match,
run `python3 scripts/check_sprt.py --engine /path/to/ngn --output /path/to/results`
from the repository root. It writes the producing commands, PGN, progress stream,
Go results, and `sprt-check.json` under the output directory. A zero-variance
self-match still verifies W/D/L and pair counts; it does not estimate strength.

For retained verification, place those outputs (except the generated executable)
under `evidence/` in a separate Git packet. Include a `manifest.json` with the
full `candidate_sha` and `engine.sha256`, and a `SHA256SUMS` inventory covering
every packet file except the inventory itself. Keep the matching engine with
the packet inputs. From a fresh extraction of the candidate, run:

```sh
python3 scripts/replay_sprt.py --packet /path/to/extracted-packet \
  --candidate-revision FULL_SHA --engine /path/to/ngn --output /path/to/replay
```

This verifies every retained file, repeats the independent comparison and PGN
tally, then regenerates Go vectors and runs a fresh bounded 40-game match.

Native tournaments can publish live games as plain static files with `--live-dir`.
See [Live matches](web/live/README.md) for the feed format and browser page.

## Licenses

Kibitz's rungine code is [MIT](LICENSE). The separately distributed viewer
contains chess.js (BSD-2-Clause) and Svelte (MIT); its notices accompany the
bundle. The browser engine under [third_party/ngn](third_party/ngn) is
GPL-3.0-only, with source and training-data attribution alongside it. See
[NOTICE](NOTICE) for the boundary and details.

### Browser tournaments

The browser Tournaments page runs local ngn engines with sudden-death clocks
and an increment, entered in seconds. Match uses two players; round robin plays
each pair; gauntlet pits the first player against the field. Games per pair is
even: every opening is repeated with colors reversed. Parallel games defaults
to the number of logical processors minus one, with a minimum of one. Each game
owns two workers and releases them when it finishes, including forfeits.

Load EPD positions or PGN opening lines before starting. EPD operations are
ignored except the optional `id`; PGN setup FENs and mainline moves are preserved.
Search time is charged against the moving side's clock; only a surviving move
earns increment. An illegal move or engine failure forfeits that game, and the
remaining schedule continues. PGN exports include setup, termination, time
control, remaining clocks (`%clk`) and elapsed move times (`%emt`).

Adjudication follows the Go arbiter: resign counts losing scores on each side's
own moves (negative mate scores count as losing); missing scores preserve that
side's resign streak. Draw counts consecutive plies with a reported centipawn
score inside the threshold, after the minimum ply; missing or mate scores reset
the draw streak. Zero moves disables either rule. Standings report W/D/L,
points, score percentage and Elo difference against opponents played, with the
same trinomial 95% interval and ±800 Elo cap as the Go scoring package. Results
retain their original player names when the next tournament's roster is edited.

The latest browser tournament is saved in IndexedDB as a versioned checkpoint:
engine asset SHA-256s, players and options, clock and adjudication settings,
openings, pairings, completed games and PGNs, and active pairing numbers. Reload
restores completed results without starting engines. Choose **Resume tournament**
to restart unfinished pairings from their openings, with fresh clocks; completed
games are never replayed. Changed engine assets, unsupported versions and corrupt
records refuse resume inline. **Start new tournament** replaces the saved run.

If storage is blocked or full, play and PGN export still work, with an inline
notice. A failed write leaves the last successful checkpoint intact, so reload
may recover an older completed prefix. In an opaque sandbox no checkpoint is
available; its assets must permit CORS, and local engines use blob workers.

### Headless tournaments from a config file

`cmd/tourney` plays gauntlets and round robins unattended, stores every
finished game in SQLite and resumes after being killed. It needs a Unix system.

```sh
go run ./cmd/tourney run --config testdata/tourney/gauntlet.json --out results/g1
go run ./cmd/tourney resume --out results/g1   # continue after a stop or crash
go run ./cmd/tourney verify --out results/g1   # re-read and replay games.pgn
```

The committed gauntlet plays the NGN in `third_party/ngn` at 5,000, 20,000 and
80,000 nodes a move against Stockfish 17 at 3,000 nodes: 240 games from 40
openings with both colours. Stockfish is not in this repository; the config
names a binary and its SHA-256 on the build host, so change `path` and `sha256`
to run it elsewhere.

The config is JSON; relative paths are resolved from its folder and unknown
fields are rejected.

| Field | Meaning |
|---|---|
| `format` | `gauntlet` (first engine against each other one) or `round-robin` |
| `gamesPerPair` | even; each opening is played with both colours |
| `concurrency`, `seed` | games at once; seed for `openings.order: "random"` |
| `openings` | `file` (PGN with `plies`, or EPD) and `order` (`sequential`, `random`) |
| `engines[]` | `name`, either `path` (optional `sha256`) or `build` (`dir`, `package`), UCI `options`, and one of `nodes`, `depth`, `movetime` |
| `clock` | instead of per-engine limits, such as `10+0.1` or `40/60+0.5` |
| `adjudication` | `resignScore`/`resignMoves`, `drawScore`/`drawMoves`/`drawMinPly`, `maxPlies` |
| `startupTimeout`, `moveTimeout` | defaults `60s` and `10m` |

The output folder holds `tourney.db`, `games.pgn` (in game order), `summary.txt`
and `runner.pid`. To stop a runner, signal that PID; killing `go run` leaves the
runner playing. Stopping the runner, also with `systemctl stop`, does not count
its unfinished games; `resume` plays them. A folder takes one runner at a time, and `resume` refuses an
engine binary that has changed. `resume` uses the config and openings saved in
the folder, not the files they came from.

An engine that crashes, sends an illegal move, never answers `uciok` or stops
answering loses that game, the PGN's `Forfeit` tag names it and the reason, and
the tournament goes on. An engine that dies while starting is recorded as
`failed to start`. When every engine uses `nodes` or `depth`, the PGN has no
dates or times; with one thread per engine and engines that search
deterministically, the same config gives a byte-identical file.

The summary gives each entrant's Elo against the first with a 95% interval from
the win, draw and loss counts. Games come in colour-swapped pairs and are not
fully independent. At a score of 0% or 100% only a one-sided bound exists.

### CLI opening books and PGN

Run a reproducible paired match with a PGN book:

```sh
go run ./cmd/rungine-tournament \
  --engine Alpha=/path/to/engine-a --engine Beta=/path/to/engine-b \
  --games 40 --tc 10+0.1 --openings openings.pgn \
  --openings-format pgn --openings-order random --seed 42 --plies 6 \
  --pair-mode --output match.pgn
```

`--openings-format` accepts `epd` or `pgn` and defaults to the file extension.
`--openings-order sequential` (the default) cycles in file order; `random`
shuffles once with `--seed` before cycling. `--plies` (also `--sample-ply`)
selects a PGN prefix; shorter games are skipped, and an empty usable book is
an error. All mainline moves are validated, including moves beyond the prefix;
illegal lines report their source line number. PGN FEN starts are supported.
EPD books use one four-field position per line, with optional `id`, `hmvc` and
`fmvn` operations. Blank lines and `#` comment lines are ignored.

Pair mode gives the same opening to the same opponents with colors reversed.
Match and gauntlet game counts must be even; Swiss plays two games per board
in each round. Round robin schedules both legs consecutively.

PGNs retain forced opening moves and Opening/ECO/Variation tags when supplied.
White/Black hold display aliases; WhiteEngine/BlackEngine hold UCI engine names.
Clock games write standard TimeControl values such as `10+0.1`, with `[%clk]`
and wall elapsed `[%emt]` for each searched move, plus white-relative `[%eval]`
(mates use `#N`) and reported depth, nodes and nps. Fractional clock seconds
preserve exact timing; viewers can round them for display. Forced book moves
have no search annotations. Diagnostic depth/nodes/movetime games use
`TimeControl "-"` and a separate SearchLimit tag, with elapsed time but no clock.
