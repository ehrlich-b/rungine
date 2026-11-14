The browser engine uses Go with SIMD128 integer
evaluation kernels. Building requires clang with a wasm32 target and wasm-ld,
in addition to Go and the existing frontend dependencies. `CLANG` can select
another clang executable. `npm run build --prefix frontend` builds both Wasm
modules and includes them in the plain static site.

The Go module exports its linear memory. A small Wasm function-table bridge
lets the SIMD module import that same memory after the Go instance is created.
JavaScript binds the table before starting Go; evaluation calls remain in Wasm.
Rows stay in Go memory; no row copies, private allocator, shared
memory, cross-origin isolation, or SIMD relaxation are required. Integer lanes
retain modular arithmetic, and output products widen before summation. The
portable kernels remain available by building without the `ngn_simd` tag.
The source changes are recorded in `third_party/ngn/patches` and `SOURCE.json`.
The feature-only `satconv,signext` trial remains reproducible below; production
uses the default Go features because that trial did not show a repeatable gain.

To reproduce a comparison, build the portable Go module, its feature-enabled
variant, and the native engine, writing artifacts outside the checkout:

```sh
cd third_party/ngn
GOOS=js GOARCH=wasm go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o /tmp/ngn-generic.wasm ./cmd/rungine-browser
GOOS=js GOARCH=wasm GOWASM=satconv,signext go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o /tmp/ngn-features.wasm ./cmd/rungine-browser
GOAMD64=v3 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o /tmp/ngn-native ./cmd/rungine-browser
cd ../..
nice -n 10 node scripts/wasm-nps.mjs --wasm /tmp/ngn-generic.wasm --output /tmp/nps-before.json
nice -n 10 node scripts/native-nps.mjs --native /tmp/ngn-native --output /tmp/nps-native.json
nice -n 10 node scripts/wasm-nps.mjs --wasm /tmp/ngn-features.wasm --output /tmp/nps-features.json
nice -n 10 node scripts/wasm-nps.mjs --wasm frontend/public/engine/ngn.wasm --simd frontend/public/engine/ngn-simd.wasm --output /tmp/nps-after.json
nice -n 10 node scripts/wasm-parity.mjs --baseline /tmp/ngn-generic.wasm --wasm frontend/public/engine/ngn.wasm --simd frontend/public/engine/ngn-simd.wasm --output /tmp/parity.json
nice -n 10 node scripts/test-ngn-simd.mjs frontend/public/engine/ngn-simd.wasm
```

Both NPS tools use the same three FENs, one thread, 16 MB hash, zero move
overhead, no opening book, five 5-second searches per position, and a cleared
hash before each search. They warm the runtime first and record load averages
and niceness. NPS comes from the last completed depth's matching UCI nodes and
time; wall time is also retained. Compare each position's median separately;
the aggregate is the median of those three medians. On a busy host, repeat or
alternate variants when a small gain is inconclusive. A depth-limited parity
check is independent of timed search throughput.

NPS, parity and summary outputs must be new paths outside the checkout. The
tools refuse to overwrite an existing result, including an interrupted run.
Use a separate directory for each comparison and retain that directory with
the report. The summary records SHA-256 hashes of all four measurement inputs;
cite the numbers from those exact files when reporting throughput.

`--profile /tmp/profile` captures the engine child's Node CPU profile (create
the directory first); `--runs 1` provides a shorter diagnostic measurement.
