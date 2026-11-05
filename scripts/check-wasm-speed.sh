#!/usr/bin/env bash
# Reproducible, bounded acceptance fragments; keep generated output external.
set -euo pipefail
cd "$(dirname "$0")/.."
out="$(realpath "${NGN_EVIDENCE:-../evidence}")"
scratch="$(realpath "${NGN_SCRATCH:-../scratch}")"
case "$1" in
  baseline)
    (cd third_party/ngn
      GOOS=js GOARCH=wasm CGO_ENABLED=0 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o "$scratch/ngn-generic.wasm" ./cmd/rungine-browser
      GOAMD64=v3 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o "$scratch/ngn-native" ./cmd/rungine-browser)
    node scripts/wasm-nps.mjs --wasm "$scratch/ngn-generic.wasm" --output "$out/nps-before.json"
    node scripts/native-nps.mjs --native "$scratch/ngn-native" --output "$out/nps-native.json"
    ;;
  simd)
    clang --version
    clang --print-targets
    (cd third_party/ngn && GOOS=js GOARCH=wasm GOWASM=satconv,signext CGO_ENABLED=0 go build -p 2 -trimpath -buildvcs=false -ldflags='-s -w' -o "$scratch/ngn-features.wasm" ./cmd/rungine-browser)
    node scripts/wasm-nps.mjs --wasm "$scratch/ngn-features.wasm" --output "$out/nps-features.json"
    bash scripts/build-ngn-eval.sh "$scratch"
    git apply --reverse --check third_party/ngn/patches/0001-wasm-simd128.patch
    node scripts/test-ngn-simd.mjs "$scratch/ngn-simd.wasm" | tee "$out/simd-kernels.json"
    ;;
  parity)
    node scripts/wasm-nps.mjs --wasm "$scratch/ngn.wasm" --simd "$scratch/ngn-simd.wasm" --output "$out/nps-after.json"
    node scripts/wasm-parity.mjs --baseline "$scratch/ngn-generic.wasm" --wasm "$scratch/ngn.wasm" --simd "$scratch/ngn-simd.wasm" --output "$out/parity.json"
    ;;
  summary)
    node scripts/wasm-nps-summary.mjs "$out/nps-before.json" "$out/nps-after.json" "$out/nps-native.json" "$out/nps-features.json" "$out/performance-summary.json"
    if ! node -e 'process.exit(JSON.parse(require("fs").readFileSync(process.argv[1])).targetMet ? 0 : 1)' "$out/performance-summary.json"; then
      mkdir -p "$out/profile"
      # Keep the name section for useful sampled Go function names. This changes
      # debug metadata only; the NPS comparison above uses the stripped build.
      (cd third_party/ngn && GOOS=js GOARCH=wasm GOWASM= CGO_ENABLED=0 go build -p 2 -tags ngn_simd -trimpath -buildvcs=false -ldflags='-w' -o "$scratch/ngn-profile.wasm" ./cmd/rungine-browser)
      node scripts/wasm-nps.mjs --wasm "$scratch/ngn-profile.wasm" --simd "$scratch/ngn-simd.wasm" --output "$out/nps-profile.json" --profile "$out/profile" --runs 1
      node scripts/ngn-profile-summary.mjs "$out/profile/ngn.cpuprofile" "$out/nps-before.json" "$out/nps-after.json" "$out/profile-summary.json"
    fi
    ;;
  *) echo 'expected baseline, simd, parity or summary' >&2; exit 1 ;;
esac
