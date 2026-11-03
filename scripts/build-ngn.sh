#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="$PWD/frontend/public/engine"
mkdir -p "$out"
(cd third_party/ngn && GOOS=js GOARCH=wasm CGO_ENABLED=0 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o "$out/ngn.wasm" ./cmd/rungine-browser)
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" "$out/wasm_exec.js"
printf 'Built NGN %s using %s\n' "$(cat third_party/ngn/UPSTREAM_COMMIT)" "$(go version)"
