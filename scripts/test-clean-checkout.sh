#!/bin/sh
# Pass a new destination outside the source checkout; it is retained for inspection.
set -eu
repo=$(git rev-parse --show-toplevel)
dest=${1:?usage: scripts/test-clean-checkout.sh NEW_CLONE_DIRECTORY}
git clone --no-local "$repo" "$dest"
cd "$dest"
test ! -e frontend/node_modules
test "$(cat frontend/dist/index.html)" = '<!doctype html><title>Rungine</title><p>frontend not built; run make build</p>'
printf '%s\n' '$ go vet ./...'
nice -n 10 go vet ./...
printf '%s\n' '$ go test -p 2 ./...'
nice -n 10 go test -p 2 ./...
printf '%s\n' '$ npm ci --prefix frontend'
nice -n 10 npm ci --prefix frontend
printf '%s\n' '$ npm run build --prefix frontend'
nice -n 10 npm run build --prefix frontend
printf '%s\n' '$ git diff --check a20a192b521990ba7340afbda37e604ca309e999 HEAD'
git diff --check a20a192b521990ba7340afbda37e604ca309e999 HEAD
printf '%s\n' '$ verify static deployment from frontend/dist/build'
nice -n 10 python3 scripts/test-static-deployment.py
