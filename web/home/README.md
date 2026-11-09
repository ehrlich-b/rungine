# Home frame

The screen answers: what does NGN think of the position being replayed?

From the repository root, using Go, Node.js and the frontend dependencies:

```sh
nice -n 10 npm ci --prefix frontend
nice -n 10 python3 web/home/build.py --with-engine
nice -n 10 python3 -m http.server 8000 --bind 127.0.0.1 --directory web/home/dist
```

Open `http://127.0.0.1:8000/`. The home page stays below 200,000 bytes;
**Analyze** opens `analyze.html` inside the current frame and starts the shown position. Both pages carry the
two checked-in NGN games. Their URL fragment records the game ID and mainline
ply, for example `#game=black-marlin&ply=40`. **Games** returns to that position.
Without `--with-engine`, the builder produces the viewer page without its
Analyze link. Generated pages are ignored by Git and are reproducible from source.

The Analyze page is limited to 7,000,000 bytes. It embeds gzip-compressed,
base64-encoded Wasm, the matching Go runtime, and a blob worker's source.
`DecompressionStream('gzip')` decodes the engine in the page. The page compiles
it once and sends the compiled module to each worker. The page also supervises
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
