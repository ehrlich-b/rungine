# Rungine viewer

Copy `rungine-viewer.js` to your static site. It contains the Svelte runtime,
board, SVG pieces, move list, PGN parser and styles. It needs no server API,
fonts, framework downloads or desktop shell. Serve PGN URLs with the same
origin or with CORS enabled.

```html
<script src="rungine-viewer.js" defer></script>
<rungine-viewer src="game.pgn"></rungine-viewer>

<rungine-viewer>
  <script type="application/x-chess-pgn">
[White "White"]
[Black "Black"]
[Result "*"]

1. e4 {[%eval 0.25]} e5 2. Nf3 *
  </script>
</rungine-viewer>
```

You can also set the `pgn` attribute or JavaScript `element.pgn` property.
`src` takes precedence. Attribute and property changes reset playback;
disconnecting the element cancels loading and playback. Each instance has an
isolated shadow root. The viewer follows `prefers-color-scheme`.

First, Previous, Play/Pause, Next and Last replay the main line. Click a move
to jump to it. Focus a playback control and use Left/Right or Home/End. The result
stays visible while browsing. An evaluation bar appears only when the PGN
has `[%eval]` comments, using White's point of view, including mate scores.
The evaluation graph uses the same White point of view, clamps scores at
±10 pawns and marks mate scores as M; click it to seek. White and Black clocks
show their most recent annotated move, and Move time shows the current ply's
`[%emt]`. A missing clock on a side's move clears that side's value until a
new annotation appears. Missing evaluations remain unlabeled. PGN variations are parsed but only the
main line is displayed. A PGN `FEN` tag can supply a nonstandard start.

Listen for `rungine-position` events; `event.detail` contains `{ ply, fen }`.
Text in PGNs is rendered as text, never HTML. Fetch and parse errors appear
inline. There are no dialogs, autoplay on load, cookies or local storage.

For callable commands, copy the separate ESM asset `../embed/controller.js`:

```html
<rungine-viewer id="game"></rungine-viewer>
<script type="module">
  import { createViewer } from './controller.js';
  const viewer = createViewer(document.querySelector('#game'), { instanceId: 'game' });
  const ready = await viewer.ready;
  viewer.on('position', event => console.log(event.ply, event.fen));
  // envelope is a version 1 GameEnvelope, including the SHA-256 of its PGN.
  // await viewer.load(envelope);
  // await viewer.seek({ ply: 12 });
  // viewer.play(); viewer.pause(); viewer.snapshot(); viewer.destroy();
</script>
```

The module registers the element itself and can also attach to an element
registered by the classic script. Attach once to a connected element. Types
are exported by `../embed/controller.ts`, including `GameEnvelope`,
`ViewerController`, command results, snapshots and the event map. `ready`
reports protocol version 1 and the supported capabilities. The current viewer
has no orientation API: `setOrientation('black')` returns `unsupported`, the
initial `orientation` option has no effect, and readiness omits `orientation`.
An inherited `element.setOrientation` API is used when present.

`load` and `seek` always resolve to `{ status: 'ok' | 'error' | 'superseded',
snapshot }`; errors add `code` and `message`. A load validates envelope metadata,
the exact PGN byte hash and the existing PGN parser before replacing the game.
Invalid loads preserve the current game, cursor and playback. New loads, legacy
source changes, disconnects and destruction supersede pending loads. New seeks
and loads supersede pending seeks. Ply is an integer from zero through the
main-line length, including a custom FEN start at zero. Seeking pauses playback.
`play` and `pause` return command results synchronously.

Every snapshot and `ready`, `position`, `load`, `destroy` event carries
`instanceId`, `loadId`, `runId`, `gameId`, `ply`, `fen` and `playing`.
`loadId` identifies the last accepted controller load; legacy sources use zero
and have null game/run identities unless admitted as a pack. The promise
correlates a superseded request; its snapshot describes the current game.
`on(type, listener)` returns an unsubscribe function. Destruction stops playback,
unmounts the view, removes subscriptions and makes that controller inert;
its final snapshot remains readable. A new controller may attach afterward.
Explicit controller/pack loads take precedence until the next legacy source
change; legacy `src` still takes precedence over property, attribute and inline PGN.
The classic script preserves its existing isolated global scope and event.

Build the ESM asset with `npm run build:controller --prefix frontend`.

Build from the repository root:

```sh
npm ci --prefix frontend
npm run build:viewer --prefix frontend
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `/web/examples/demo/` for an annotated demonstration. `/web/examples/ngn/`
replays NGN's wins against Black Marlin 9.0 and Berserk 12 from October 19, 2026.

`SOURCES.json` records each video-render input's path, SHA-256 and provenance,
alongside the original JSON identities from the October screen manifest. The
committed PGNs preserve the verified inputs byte for byte.
Run `python3 web/viewer/tests/verify.py sources` to check provenance and game
identities. `node web/viewer/tests/browser.mjs --ngn` then replays both viewers
on the NGN example itself and captures it at desktop and phone sizes in both
system themes. Missing or altered scores fail verification. Without `--ngn`,
the browser suite exercises the separate demonstration and special-move fixtures.

The browser checks support Chromium, Firefox and WebKit through Playwright's
installed browser cache. Set `PLAYWRIGHT_BROWSERS_PATH` to that cache; these
commands never download a browser. Run from the repository root, choosing a
separate evidence directory for each engine:

```sh
VIEWER_EVIDENCE=../evidence/firefox/viewer node web/viewer/tests/browser.mjs --browser=firefox
VIEWER_EVIDENCE=../evidence/firefox/viewer node web/viewer/tests/browser.mjs --browser=firefox --ngn
node web/viewer/tests/first-board.mjs
```

Repeat the first two commands with `--browser=chromium` or `--browser=webkit`.
The first-board check writes `../evidence/cross-browser.json` (override with
`FIRST_BOARD_EVIDENCE`). At 390 px it measures five fresh contexts per available
cached engine, from navigation start to a complete board followed by two
animation frames. It records every sample, the median, the browser version,
and missing or unsupported inputs. These local samples make no broad browser
performance claim.

The board, piece drawing, evaluation bar and move list are the same Svelte
components used by the desktop app. The viewer adapter supplies a main-line
analysis tree without importing the desktop bridge or workspace store.

`chess.js` is bundled under its BSD-2-Clause license, reproduced in
`THIRD_PARTY_NOTICES.txt`; Svelte is MIT licensed. No runtime dependency
requests are made. Rebuilding preserves the third-party notice in the bundle.

The position track becomes an evaluation river when the game has `[%eval]`
comments. Its fixed White-POV scale is `50 - 42 × tanh(cp / 200)` in a
100-unit plot: small swings stay visible while large advantages and mate compress
near the edges. White advantage uses the accent tone above zero; Black advantage
uses the ink tone below. The separate Game value follows the scrub position.
Unscored intervals remain empty; games without recorded evaluations say
“No game evaluations” and still accept seeking. Local engine results stay in the
evaluation bar and the Engine now panel, with their depth, rather than becoming
recorded game scores. Drag or touch the track
to seek, or focus it and use the arrow keys. Large evaluation changes have dots.

Adjacent positions glide, including castling, captures and promotions in both
directions. Long seeks cancel
piece motion. Checks pulse briefly. Reduced motion disables these effects and
principal variation previews. A supplied `analysis` line previews up to six
legal UCI moves as translucent pieces; it is accepted only for its root FEN.
Set `viewer.previewing = false` to pause that preview while retaining the line,
and set it to `true` while the line is hovered or focused.

For the bounded browser checks, build with
`python3 web/home/build.py --with-engine`, then run
`PLAYWRIGHT_BROWSERS_PATH=/work/cache/ms-playwright node web/viewer/tests/motion.mjs`,
`node web/viewer/tests/promotion.mjs`, `node web/viewer/tests/pv.mjs`
and `node web/home/tests/design.mjs` from the repository root, with the same
browser cache environment for each browser command. The promotion probe covers
both colors, all promotion types, captures, repeated Previous/Next and adjacent
river seeking, with full position oracles and reduced motion. The river fixture
contains depth-four local NGN scores for the existing Black Marlin game; the
terminal position has no invented evaluation.

The focused river check is `node web/viewer/tests/river.mjs` after building the
home pages. Add `--record` to capture twenty seconds of sample-game scrubbing
as VP9. It checks the scale against a +32.87-pawn endpoint, missing scores, gaps,
source labels, and PGN value/FEN oracles at both widths and themes.

PGN variations, comments and numeric or symbolic annotations remain selectable in
the move list. Flip board changes orientation; Left/Right follow a line, Up/Down
select sibling variations, and Home/End seek the mainline boundaries. The public
`.ply` and `.goto(ply)` setters continue to seek the mainline. Live analysis is
keyed to the selected FEN, so branches never inherit another position’s score.

Parser and bundle regressions: run `node web/viewer/tests/parser.mjs` and
`node web/embed/tests/entry-pgn.mjs` from the repository root. The latter covers
`createViewer`, `load`, and `seek` with CR, LF, and CRLF comments through both
classic and ESM registration. `tournament-black.pgn` retains the browser
exporter's exact `1. ... c5 *` output, including its standalone ellipsis.
Rebuild with `npm run build:viewer --prefix frontend` and
`npm run build:controller --prefix frontend`; both tracked bundles must reproduce.
