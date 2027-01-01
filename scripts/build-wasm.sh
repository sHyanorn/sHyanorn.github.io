#!/bin/sh
# Builds each Go module under wasm/ for the browser: public/wasm/<name>.wasm.gz,
# and beside it the loader of the Go version that built it. The page unpacks
# the .gz itself, so the size does not depend on what the server compresses.
set -eu
out="$PWD/public/wasm"
rm -rf "$out"
mkdir -p "$out"
for dir in wasm/*/; do
  name=$(basename "$dir")
  (
    cd "$dir"
    GOOS=js GOARCH=wasm go build -trimpath -ldflags='-s -w' -o "$out/$name.wasm" .
    cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" "$out/$name.exec.js"
  )
  gzip -9 -n "$out/$name.wasm"
done
ls -l "$out"
