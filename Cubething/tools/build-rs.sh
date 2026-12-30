#!/bin/sh
# Rebuild web/js/rs/ (random-state scramblers) from cubing.js. Needs node + network for npm.
set -e
D=$(mktemp -d); cp "$(dirname "$0")/rs-entry.js" "$D/rs.js"; cp "$(dirname "$0")/rs-daily-entry.js" "$D/rs-daily.js"; cd "$D"
npm init -y >/dev/null; npm install --silent cubing@0.66.1 esbuild@0.25
OUT="$OLDPWD/$(dirname "$0")/../web/js/rs"; rm -rf "$OUT"
npx esbuild rs.js rs-daily.js --bundle --splitting --format=esm --minify --target=es2020 --legal-comments=none --entry-names=[name] --outdir="$OUT"
printf 'Built from cubing.js 0.66.1 (https://github.com/cubing/cubing.js), MPL-2.0 OR GPL-3.0-or-later.\nSource: tools/rs-entry.js, tools/rs-daily-entry.js, build: tools/build-rs.sh\n' > "$OUT/LICENSE.txt"
