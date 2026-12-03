#!/usr/bin/env bash
# Builds the release folders from the single source file. Touches nothing outside ./release and never talks to GitHub.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=The_Three_Little_Pigs_Interactive.html
rm -rf release && mkdir -p release/github-pages release/offline
cp "$SRC" release/github-pages/index.html
: > release/github-pages/.nojekyll
cp "$SRC" release/offline/Beyond_the_Fairy_Tale_OFFLINE.html
cp README_Interactive_Presentation.txt release/offline/
(cd release && find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
src=$(sha256sum "$SRC" | cut -d' ' -f1)
for f in release/github-pages/index.html release/offline/Beyond_the_Fairy_Tale_OFFLINE.html; do
  [ "$(sha256sum "$f" | cut -d' ' -f1)" = "$src" ] || { echo "MISMATCH $f"; exit 1; }
done
echo "release built from $SRC ($src)"; find release -type f -printf '%10s  %p\n' | sort -k2
