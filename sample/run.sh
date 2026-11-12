#!/bin/bash
# Local sample: packs this branch, installs it plus the local configs tarball, runs CJS and ESM. Never publishes.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
CONFIGS_TGZ="${CONFIGS_TGZ:-/tmp/splitsoftware-configs-1.0.0-beta4.tgz}"
REGISTRY="${REGISTRY:-https://registry.npmjs.org/}"
cd "$REPO" && npm run build:npm >/dev/null
rm -rf "$HERE/.tarballs" "$HERE/node_modules" && mkdir -p "$HERE/.tarballs"
(cd "$REPO" && npm pack --pack-destination "$HERE/.tarballs" >/dev/null)
cd "$HERE"
npm install --no-package-lock --no-save --registry "$REGISTRY" .tarballs/splitsoftware-splitio-*.tgz "$CONFIGS_TGZ" >/dev/null
node app.cjs
node app.mjs
