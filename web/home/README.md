# Home frame

The screen answers: what does NGN think of the position being replayed?

From the repository root, using Go, Node.js and the frontend dependencies:

```sh
nice -n 10 npm ci --prefix frontend
nice -n 10 python3 web/home/build.py --with-engine
nice -n 10 python3 -m http.server 8000 --bind 127.0.0.1 --directory web/home/dist
```

Open `http://127.0.0.1:8000/`. The replay page stays below 200,000 bytes and loads annotated gallery PGNs from
its companion `gallery.js` on selection; keep both files together. The analysis
page embeds every game and the engine for standalone use;
**Analyze** opens `analyze.html` inside the current frame and starts the shown position. Both pages offer all 320 screen games, including losses, with original annotations.
The inline Games panel filters by opponent, result and color and shows eight rows with +N more.
The two original game links remain valid. Their URL fragment records the game ID and mainline
ply, for example `#game=black-marlin&ply=40`. **Games** returns to that position.
Without `--with-engine`, the builder produces the viewer page without its
Analyze link. Generated pages are ignored by Git and are reproducible from source.

The Analyze page is limited to 7,000,000 bytes. It embeds gzip-compressed,
base64-encoded Wasm, the matching Go runtime, and a blob worker's source.
`DecompressionStream('gzip')` decodes the engine in the page. The page compiles
it once and sends the compiled module and its embedded SIMD module to each worker.
The worker binds the SIMD bridge to the Go memory before starting the engine. The page also supervises
searches, terminating a worker on stop or a new position, in keeping with the
browser adapter's production cancellation policy. Generation IDs reject old
messages. Position changes clear the score, PV and arrow immediately; the viewer
also checks the line's FEN before displaying an arrow. No asset fetch, storage,
URL worker, nested worker or external service is needed by the Analyze page.
The engine and its source retain the notices described in `docs/browser-engine.md`.

The shared viewer accepts `.ply = number` to seek and `.analysis = line` to
present a FEN-bound engine line. Its `compact` attribute caps visible mainline
moves at 24, with an inline `+N more` button. Other viewer instances keep their
existing layout and complete move list. The compact layout derives from the
existing home-frame viewer; engine parsing is shared with browser analysis.

Bounded real-engine checks, with evidence outside the checkout:

```sh
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright nice -n 10 node web/home/tests/sandbox.mjs
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright nice -n 10 node web/home/tests/sandbox.mjs --layout
```

The loopback parent reproduces the desk's exact `allow-scripts allow-popups`
sandbox, without `allow-same-origin`. The functional fragment starts at NGN vs
Black Marlin ply 40, measures home-link click-to-score/PV/arrow (including navigation) and stop, checks retargeting,
rapid navigation, startup cancellation, game switching and return navigation,
and records real worker termination and all network requests. Layout captures
use the desk's 16:10 frame at 390 and 1440 pixels, light and dark themes, with
0/1/8/24/25 long-name move states and actual NGN analysis. The video uses actual
searches without accelerated clocks. `verify.py` checks build budgets,
reproducibility, embedded Wasm identity, ancestry, commit identities and media.

The default Black Marlin replay uses `ngn-vs-black-marlin-annotated.pgn`, copied
verbatim from the checked-in October 19 corpus game `Black Marlin 9.0-26-white`.
The original video-render PGN stays intact. The river test verifies that all 97
plies match it and that the annotations match the corpus. The game river uses
these recorded evaluations; the separately labelled Engine now score retains
its depth when stopped. The unannotated Berserk game explicitly says that it
has no game evaluations.

To replace the default examples with an offline spectator pack:

```sh
python3 tools/spectator_pack.py \
  --game web/examples/ngn/ngn-vs-black-marlin.pgn tools/tests/fixtures/black-marlin.json \
  --game web/examples/ngn/ngn-vs-berserk.pgn tools/tests/fixtures/berserk.json \
  --sources web/examples/ngn/SOURCES.json --output /path/to/new-pack
python3 web/home/build.py --spectator-pack /path/to/new-pack
```

The builder uses the shared pack admission rules, checks each PGN's hash and
parses every game before writing the page. Pack paths must remain inside the
pack directory. Game identities include both run and source game IDs. All games
and recognized provenance are embedded as escaped text; the page needs no pack
files, runner, storage or requests after loading. `--with-engine` can also be
used with a pack. The existing 200,000 byte home and 7,000,000 byte analysis
limits still apply; an oversized home page fails without replacing the output.
Without `--spectator-pack`, the original annotated examples and options remain.

Bounded pack and offline browser regression check:

```sh
PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright nice -n 10 python3 web/home/tests/pack.py
```

To prepare a standalone preview of both authentic games without building or
starting an engine, from the repository root:

```sh
nice -n 10 python3 web/home/prepare_preview.py --output /path/to/preview
```

This rebuilds the existing local preview destination, `web/home/dist/index.html`
(the `http://127.0.0.1:8000/` preview above). It also retains a standalone
`index.html`, the exact pack, input hashes, `PREVIEW.txt` with the rebuild command,
and `SHA256SUMS` in the requested directory outside the checkout. It does not
change any installed preview or desktop state. Packs show both recorded player
names in the selector and heading; the built-in gallery keeps its existing labels.

The viewer-only sandbox regression builds this artifact, selects both authentic
games, compares their terminal FENs with the independent Go oracle, restores a
ply-40 bookmark for each, and checks an Alice–Bob pack. It serves the parent and
page with `text/html` without a charset or CORS headers, plus `nosniff`, in an
`allow-scripts allow-popups` frame. It asserts that only the parent and page are
requested, and captures the compact 0/1/8/24/25-ply states at 390 and 1440 pixels:

```sh
GOMAXPROCS=2 GOFLAGS=-p=2 PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright \
  TMPDIR=/path/to/short/tmp HOME_EVIDENCE=/path/to/evidence \
  nice -n 10 node web/home/tests/sandbox.mjs --pack
```

Use a short writable temporary directory for Chromium's Unix socket paths.
Evidence, including `home-pack.json` and `pack-states/`, stays outside the checkout.

Long-label regression: `python3 web/home/tests/long-pack.py` followed by
`node web/home/tests/long-pack.mjs` renders eight authentic annotated games with
long labels built from their engine, event, date, and game identities. It checks
390×844 and 1440×900 geometry, the selector and Analyze link, heading overlap,
and compact move counts 0, 1, 8, 24, and 25. The render probe executes the
production builder through `index = page()` with `--with-engine`, stopping before
engine compilation. It tests the real link and replay layout without executing
an engine. Manifest and PGN FIFOs must be rejected without waiting for a writer.
