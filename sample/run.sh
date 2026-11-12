#!/bin/bash
# Local sample: packs this branch, installs it (configs comes from public npm as a dependency), runs CJS and ESM. Never publishes.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
REGISTRY="${REGISTRY:-https://registry.npmjs.org/}"
cd "$REPO" && npm run build:npm >/dev/null
rm -rf "$HERE/.tarballs" "$HERE/node_modules" && mkdir -p "$HERE/.tarballs"
(cd "$REPO" && npm pack --pack-destination "$HERE/.tarballs" >/dev/null)
cd "$HERE"
npm install --no-package-lock --no-save --registry "$REGISTRY" .tarballs/splitsoftware-splitio-*.tgz >/dev/null
node app.cjs
node app.mjs
