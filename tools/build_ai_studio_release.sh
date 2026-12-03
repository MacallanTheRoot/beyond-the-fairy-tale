#!/usr/bin/env bash
# Build ONLY a self-contained static GitHub Pages/USB release. No remote operations.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=The_Three_Little_Pigs_AI_Studio.html
[[ -f "$SRC" ]] || { echo "Missing $SRC" >&2; exit 1; }
[[ -d assets/ai ]] || { echo "Missing assets/ai/" >&2; exit 1; }
[[ -d assets/scenery ]] || { echo "Missing assets/scenery/" >&2; exit 1; }
for target in release-ai-studio/github-pages release-ai-studio/offline; do
  mkdir -p "$target/assets"
  cp "$SRC" "$target/index.html"
  rm -rf "$target/assets/ai"
  cp -a assets/ai "$target/assets/ai"
  rm -rf "$target/assets/scenery"
  cp -a assets/scenery "$target/assets/scenery"
  : > "$target/.nojekyll"
  cp AI_STUDIO_README.md "$target/README.md"
done
# Integrity: every copy must match its source byte for byte; write checksums for the USB copy.
src_sum=$(sha256sum "$SRC" | cut -d' ' -f1)
for target in release-ai-studio/github-pages release-ai-studio/offline; do
  [[ "$(sha256sum "$target/index.html" | cut -d' ' -f1)" == "$src_sum" ]] || { echo "index.html mismatch in $target" >&2; exit 1; }
  diff -r assets/ai "$target/assets/ai" >/dev/null || { echo "assets/ai mismatch in $target" >&2; exit 1; }
  diff -r assets/scenery "$target/assets/scenery" >/dev/null || { echo "assets/scenery mismatch in $target" >&2; exit 1; }
  (cd "$target" && find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
done
echo 'Built release-ai-studio/github-pages and release-ai-studio/offline'
find release-ai-studio/github-pages -type f | sort
