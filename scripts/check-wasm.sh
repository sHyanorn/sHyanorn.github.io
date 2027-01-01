#!/bin/sh
# Vets and tests each Go module under wasm/, here and for the browser. A file
# that needs the browser carries `//go:build js`, so this machine skips it.
set -eu
for dir in wasm/*/; do
  echo "$dir"
  (
    cd "$dir"
    go vet ./...
    GOOS=js GOARCH=wasm go vet ./...
    go test -count=1 ./...
  )
done
