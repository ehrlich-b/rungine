#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="$(realpath "$1")"
python3 scripts/verify-ngn-source.py
"${CLANG:-clang}" --target=wasm32 -O3 -msimd128 -nostdlib \
  -Wl,--no-entry -Wl,--import-memory -Wl,-z,stack-size=0 \
  -Wl,--export=update16 -Wl,--export=update32 -Wl,--export=dot16 -Wl,--export=dot32 \
  -o "$out/ngn-simd.wasm" third_party/ngn/simd/kernels.c
(cd third_party/ngn && GOOS=js GOARCH=wasm GOWASM=satconv,signext CGO_ENABLED=0 \
  go build -p 2 -tags ngn_simd -trimpath -buildvcs=false -ldflags='-s -w' -o "$out/ngn.wasm" ./cmd/rungine-browser)
