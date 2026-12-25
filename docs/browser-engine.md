# Local browser analysis

Open `/#/analyze`, load a FEN or PGN, and press **Analyze**. The same toggle
is available beside a replay board. ngn evaluates the position currently shown;
choose **Lines** (1, 3, 5 or 8) for ranked candidate lines in SAN and their
board arrows. The evaluation bar follows rank one from White's perspective.
Only complete rounds at the same depth are shown; changing the position or line
count clears the previous results immediately. Move navigation and switching analysis
workspaces cancel the previous search. Toggle off to stop immediately.

## Build and run

Go 1.25+ and Node.js are required. No engine service or desktop shell is needed:

```sh
npm ci --prefix frontend
python3 scripts/verify-ngn-source.py
nice -n 10 npm run build --prefix frontend
npm run preview --prefix frontend -- --host 127.0.0.1
```

The frontend build runs `scripts/build-ngn.sh`. Its Go build is:

```sh
cd third_party/ngn
GOOS=js GOARCH=wasm CGO_ENABLED=0 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o ../../frontend/public/engine/ngn.wasm ./cmd/rungine-browser
```

The script copies `wasm_exec.js` from that same Go toolchain; keep it paired
with `ngn.wasm`. Both generated files are excluded from Git and copied into
`frontend/dist/build/engine` by Vite. Serve `frontend/dist/build` as plain static assets; `frontend/dist/index.html` is only a placeholder for an unbuilt checkout.
To use the development server, run `npm run build:engine --prefix frontend`
once before `npm run dev --prefix frontend`. Paths support Vite's base URL.
No cross-origin isolation, SharedArrayBuffer, executable download at runtime,
or remote chess engine is required. The first search downloads the local
WASM asset (about 11 MB uncompressed); the default is one Go search worker and a 16 MB transposition table, plus
engine and Go runtime memory. Hash and Threads are configurable; Go Wasm
executes on one browser worker CPU even when Threads is greater than one.
The embedded evaluator is decoded once per worker lifetime.

## Provenance

The NGN files were copied from development commit
`bd2a55e92d806dd5927a2970d847e05285c90c6e` (2026-11-02), which is not in the public
history of `github.com/ehrlich-b/ngn`. Every engine file is identical to one published there,
apart from the changes below.
`third_party/ngn/SOURCE.json` records SHA-256 hashes of every
vendored input: the portable engine package, internal support packages,
embedded network, module file and license notices. Network data is unmodified. Engine code is unmodified
apart from `third_party/ngn/patches/0001-wasm-simd128.patch`, which changes two evaluation kernel files
and adds two WebAssembly ones with their C source. Trailing spaces in the bundled
ODbL notice were normalized; its original upstream hash is also recorded.
The source subset has no external module dependencies. Its original native assembly implementations
remain available but are excluded by Go's platform selection in this build.
The new browser adapter is `third_party/ngn/cmd/rungine-browser/main_js.go`.
NGN's GPLv3 license and upstream third-party notices are in that directory's
`LICENSE`, `NOTICE` and `LICENSES/`. The Go runtime license is retained there.

## Worker protocol and cancellation

```js
const engine = new Worker('/engine/ngn-worker.js');
engine.onmessage = ({ data: line }) => console.log(line);
engine.postMessage('uci');                 // id name, id author, uciok
engine.postMessage('isready');             // readyok after Wasm initialization
engine.postMessage('setoption name Hash value 32');
engine.postMessage('setoption name MultiPV value 3');
engine.postMessage('ucinewgame');           // clear game-scoped hash and histories
engine.postMessage('position startpos moves e2e4');
// Or: position fen <six-field FEN> [moves <UCI moves>]
engine.postMessage('go depth 4');           // info ... score cp|mate ... pv ...; bestmove
engine.postMessage('go movetime 1000');
engine.postMessage('go wtime 1000 btime 1000 winc 10 binc 10 movestogo 30');
engine.postMessage('go nodes 10000 depth 10');
engine.postMessage('stop');                // latest completed PV, or a legal current-position fallback
engine.postMessage('quit');
```

Each input/output message is one UCI string. `uci` advertises Hash (1–1024 MB,
16 MB default), MultiPV (1–256), Threads, Move Overhead, OwnBook, EvalFile,
UseNNUE and every upstream tunable search parameter. `setoption name ... value ...`
applies those options while idle; numeric options clamp to their advertised ranges.
OwnBook is opt-in. UseNNUE=false selects the engine's HCE. EvalFile accepts the
embedded default, `<embedded>`, `<empty>` or an empty value; an unavailable external
file produces a diagnostic and retains the embedded network. Browser workers have
no native filesystem. No external network is fetched for EvalFile.

`go` accepts wtime, btime, winc, binc, movestogo, nodes, depth, movetime and
infinite, including combined limits. Clock values are milliseconds. The upstream
time manager allocates the side-to-move budget and reserves Move Overhead
(default 100 ms); zero overhead is useful for controlled movetime measurements.
Pure depth/node searches have no clock deadline. The default depth ceiling is the
engine's MaximumDepth. An explicitly exhausted side-to-move clock returns a legal
fallback immediately, even with a depth, node or movetime limit; `infinite`
continues to disable clock limits. Terminal positions return `bestmove 0000`. Invalid input
and load failures produce `info string` diagnostics. `isready` waits for worker
initialization and prior configuration. During an active search, the supervisor answers `isready` immediately without
stopping the search.

One search engine, evaluator and transposition table survive completed searches
and `position` commands. `ucinewgame` clears game-scoped hash/history without
reloading the evaluator. Hash resize, evaluator changes, an explicit stop or replacing an unfinished
search can invalidate the table. Options are replayed
when a stopped worker is recreated. The position is submitted before every go.

MultiPV=1 uses the upstream iterative search directly. Because the engine exposes
no root-move exclusion API, MultiPV>1 searches each legal child with the shared
engine and ranks complete rounds of equal depth. Depth one evaluates each legal
child; deeper rounds search its replies. Scores are converted back to the root
side's perspective, including mate distance. Only completed rounds are published,
with distinct moves, searched continuations and `multipv 1`, `2`, etc.; interrupted rounds retain the last
complete result. This costs more than single-PV search, especially at large widths.
UCI cancellation is tracked separately from the engine's helper shutdown flags,
so threaded child searches can complete every requested MultiPV round.

The supervisor keeps the latest completed rank-one PV, or a legal move for the
current position until that first PV completes. This includes initialization
and searches after a previous completed search. The build bundles the existing
chess.js rules as `chess-rules.js` for the supervisor; FEN and UCI move lists are
applied before accepting a position. Only positions without legal moves return
`0000`.

Production stops terminate the synchronous child immediately and return the
saved bestmove. The next go recreates the child and restores options.
The opt-in experiment (`ngn-worker.js?cooperative`) returns from the JavaScript
callback before running search in a Go goroutine; sleeping inside an active
JavaScript callback would block browser messages. This goroutine sleeps 1 ms
after each completed iteration, allowing `ngnStop` to request cancellation while
preserving the engine and hash. A 50 ms timer terminates a child whose iteration
cannot yield promptly. A browser test verifies that a cooperative stop and next
go reuse the same Wasm child, without another Wasm fetch.
Eight paired 30,000-node trials, after two warmups per worker, measured a median
throughput loss of 5.04%, above the 2% allowance, so production keeps immediate
termination. The `stop` fragment below records both modes, their cancellation
and restart timings, and a fresh throughput recommendation in
`stop-decision.json`; measurements may recommend either policy rather than
asserting a predetermined winner.

The UI discards all messages from an obsolete session, clears its score and arrow
immediately, and allows a new search while the old worker shuts down. Frontend chess rules and PGN replay use chess.js when the native
Wails move service is absent. Native analysis engine controls remain available.

## Headless checks

```sh
npm run build --prefix frontend
PLAYWRIGHT_BROWSERS_PATH=/path/to/browser-cache npm run test:e2e --prefix frontend -- wasm-engine.spec.ts game-replay.spec.ts browser-tournament.spec.ts --workers=2
```

Playwright defines Chromium, Firefox and WebKit projects. Add `--project=firefox`
or `--project=webkit` to select one; no browser is downloaded by the test command.
These specs use the development server, including module imports for the
tournament ending checks. The worker tests run actual Go WASM and assert exact bestmoves
for three fixed FENs: both colors' back-rank mates and a forced check evasion.
They also check cancellation during search and startup, and restarting.
Browser tests use no Wails backend or mocked engine; replay tests use stored
game fixtures and the real worker. Screenshots cover 390 and 1440 px, with
0, 1, 8 and 12 moves/workspaces and long game names. Browser PGN import follows the mainline;
native import also preserves variations. Browser PGN export downloads a file. Eight workspace titles
and eight PV moves are shown initially, with `+N more` inline.

The bounded UCI fragments also run actual Chromium and write evidence outside the
checkout (default `../evidence`; override with `UCI_EVIDENCE`):

```sh
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node scripts/test-browser-uci.mjs protocol
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node scripts/test-browser-uci.mjs early-stop
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node scripts/test-browser-uci.mjs hash
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node scripts/test-browser-uci.mjs stop
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node scripts/test-browser-uci.mjs parity
(cd third_party/ngn && go test -p 2 ./cmd/rungine-browser)
```

`protocol.json` records the options, three ranked lines and 30 consecutive moves
with decrementing 1,000 ms clocks and 10 ms increments. `early-stop.json` checks
legal immediate-stop moves and restarts on cold, initialized and previously
searched workers, including UCI move lists, promotions, mate and stalemate.
Initialized-worker stops must finish within 100 ms; cold-worker timings also
include loading the supervisor script and its rules bundle.
`hash-reuse.json` pairs
40 replay positions at go movetime 200, with zero Move Overhead, against a newly
initialized engine each move. Orders alternate to limit timing bias. `parity.json`
compares bestmove, score and nodes on 20 late-game FENs at requested depth 10
against the unmodified engine's native UCI with the same embedded net and 16 MB
hash. Fixtures are derived from the stored ngn–Berserk game. These are acceptance
fragments, not playing-strength benchmarks.

## Embedded home frame

`nice -n 10 python3 web/home/build.py --with-engine` also builds a small replay
home page and a separate, self-contained Analyze page. It works inside an
opaque-origin `allow-scripts allow-popups` frame, using compressed embedded Wasm
and a blob compute worker supervised by the page. Game and ply travel in the URL
fragment. See `web/home/README.md` for budgets, build commands and the bounded
real-engine sandbox check.
