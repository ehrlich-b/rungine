# Rungine

A chess workspace with local browser analysis and a desktop engine and tournament runner, built with Go, Svelte, and Wails.

[Run ngn in the browser](docs/browser-engine.md): build plain web assets, import a PGN or FEN, and toggle Analyze for a local evaluation and best line.

The v1 iteration builds on a working single-match prototype:

- **Play:** choose two engines, watch one game, review moves, and rematch.
- **Analyze:** explore positions and variations, compare engine lines, and keep analysis in local tabs.
- **Tournaments:** configure a match, round robin, or gauntlet; watch live games, inspect results, and rerun.
- **Engines:** install a curated engine or register a local UCI executable.

See [V1.md](V1.md) for the current direction and verification gates. The older [DESIGN.md](DESIGN.md) and [TODO.md](TODO.md) describe historical architecture and backlog.

## Development

Requires Go, Node.js, and the Wails v2 CLI.

```sh
make dev
```

Build the native app:

```sh
make build
```

The Makefile selects Go 1.25.8 for Wails binding generation; override
`WAILS_GO_TOOLCHAIN` if using a compatible toolchain. Native builds also require
the platform dependencies documented by Wails.

On macOS the build is at `build/bin/rungine.app`.

A fresh checkout includes a placeholder frontend so Go checks work before the
frontend is built. If the app shows “frontend not built; run make build”, run
`make build` to build the frontend and native app. The build writes generated assets under `frontend/dist/build`, which is ignored
by Git; the app uses those assets when present and otherwise serves the placeholder.
The tracked placeholder remains unchanged after a build, so it cannot accidentally
be committed with references to ignored assets.

## Verification

```sh
go test ./...
npm run build --prefix frontend
npm run test:e2e:install --prefix frontend
npm run test:e2e --prefix frontend -- --workers=1
```

The normal backend suite uses synthetic fixtures. Actual engines are opt-in:

```sh
RUNGINE_TEST_ENGINE=/absolute/path/to/stockfish go test -run TestV0RealEngineLifecycle .
```

Avoid real-engine checks on battery; stored replays and browser mocks cover UI changes.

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
