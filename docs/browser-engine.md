# Local browser analysis

Open `/#/analyze`, load a FEN or PGN, and press **Analyze**. The same toggle
is available beside a replay board. ngn evaluates the position currently shown;
its first move appears as a board arrow, its principal variation as SAN, and
its score from White's perspective. Move navigation and switching analysis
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
WASM asset (about 11 MB uncompressed); each search uses one CPU and a 16 MB
transposition table plus engine and Go runtime memory.

## Provenance

NGN is pinned to `github.com/ehrlich-b/ngn` commit
`bd2a55e92d806dd5927a2970d847e05285c90c6e` (2026-11-02).
`third_party/ngn/SOURCE.json` records SHA-256 hashes of every
vendored input: the portable engine package, internal support packages,
embedded network, module file and license notices. Engine code and network data are unmodified. Trailing spaces in the bundled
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
engine.postMessage('isready');             // readyok
engine.postMessage('position startpos moves e2e4');
// Or: position fen <six-field FEN> [moves <UCI moves>]
engine.postMessage('go depth 4');           // info ... score cp|mate ... pv ...; bestmove
engine.postMessage('go movetime 1000');
engine.postMessage('stop');                // immediate bestmove from the latest completed PV
engine.postMessage('quit');
```

Each input/output message is one UCI string. Supported commands are `uci`,
`isready`, `ucinewgame`, `position`, `go depth`, `go movetime`, `go infinite`,
`stop` and `quit`; engine options, MultiPV, pondering and tournament time
controls are outside this adapter. `isready` means the command dispatcher is
ready; WASM initializes on `go`. The default search ceiling is depth 64.
Terminal positions return `bestmove 0000`. Invalid positions and load failures
produce `info string` diagnostics. `stop` during initialization returns `0000`.

The public worker supervises a child worker that owns Go and its synchronous
search. Stopping terminates the child before acknowledging `bestmove`; it
never waits for Go's search loop to yield. A new search creates fresh engine
state. The UI discards all messages from an obsolete session, clears its
score and arrow immediately, and allows a new search while the old worker
shuts down. Frontend chess rules and PGN replay use chess.js when the native
Wails move service is absent. Native analysis engine controls remain available.

## Headless checks

```sh
npm run build --prefix frontend
RUNGINE_PREVIEW=1 PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright npm run test:e2e --prefix frontend -- wasm-engine.spec.ts browser-analysis.spec.ts browser-screenshots.spec.ts game-replay.spec.ts --workers=2
```

The worker tests run actual Go WASM in Chromium and assert exact bestmoves
for three fixed FENs: both colors' back-rank mates and a forced check evasion.
They also check cancellation during search and startup, and restarting.
Browser tests use no Wails backend or mocked engine; replay tests use stored
game fixtures and the real worker. Screenshots cover 390 and 1440 px, with
0, 1, 8 and 12 moves/workspaces and long game names. Browser PGN import follows the mainline;
native import also preserves variations. Browser PGN export downloads a file. Eight workspace titles
and eight PV moves are shown initially, with `+N more` inline.
