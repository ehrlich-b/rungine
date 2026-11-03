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
Missing evaluations remain unlabeled. PGN variations are parsed but only the
main line is displayed. A PGN `FEN` tag can supply a nonstandard start.

Listen for `rungine-position` events; `event.detail` contains `{ ply, fen }`.
Text in PGNs is rendered as text, never HTML. Fetch and parse errors appear
inline. There are no dialogs, autoplay on load, cookies or local storage.

Build from the repository root:

```sh
npm ci --prefix frontend
npm run build:viewer --prefix frontend
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `/web/examples/demo/` for an annotated demonstration. `/web/examples/ngn/`
records the two requested NGN games; their original scores must be supplied
before that example can replay them. No demonstration is labeled as an NGN game.

Record each original score's full `sourceSHA256` and the exported PGN's `sha256`
in `SOURCES.json`. The original JSON hashes have been recovered from the October
screen manifest identified by `sourceHashEvidence`; the game scores are still
needed. The source hash must match the recorded identity prefix.
Run `python3 web/viewer/tests/verify.py sources` to check provenance and game
identities. `node web/viewer/tests/browser.mjs --ngn` then replays both viewers
on the NGN example itself and captures it at desktop and phone sizes in both
system themes. Missing original scores fail this command. Without `--ngn`,
the browser suite exercises the separate demonstration and special-move fixtures.

The board, piece drawing, evaluation bar and move list are the same Svelte
components used by the desktop app. The viewer adapter supplies a main-line
analysis tree without importing the desktop bridge or workspace store.

`chess.js` is bundled under its BSD-2-Clause license, reproduced in
`THIRD_PARTY_NOTICES.txt`; Svelte is MIT licensed. No runtime dependency
requests are made. Rebuilding preserves the third-party notice in the bundle.
