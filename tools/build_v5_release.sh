#!/usr/bin/env bash
# Studio V5 release: GitHub Pages folder + offline (USB) folder. Local only: no git, no network, nothing is deleted outside release-v5/.
# Public files only: index.html, .nojekyll, assets/scenery/*.svg and the RUNTIME assets/ai files. Dev backups
# (assets/ai/original_v4_clips/), unused V4 animated clips, characters-ai/ sources, logs and tests are never copied.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=index.html
AI_RUNTIME=(wolf-master straw-master sticks-master bricks-master wolf-idle wolf-victory-end wolf-exhausted-end
            wolf-house-falls-atlas wolf-house-stands-atlas straw-building-atlas sticks-building-atlas bricks-building-atlas)
[[ -f "$SRC" ]] || { echo "Missing $SRC" >&2; exit 1; }
OUT=release-v5
rm -rf "$OUT"
for target in "$OUT/github-pages" "$OUT/offline"; do
  mkdir -p "$target/assets/ai" "$target/assets/scenery"
  cp "$SRC" "$target/index.html"
  : > "$target/.nojekyll"
  for n in "${AI_RUNTIME[@]}"; do cp "assets/ai/$n.webp" "$target/assets/ai/"; done
  # only the scenery the page references (the unslop pass dropped the two decorative version-card drawings)
  for f in $(grep -oE "assets/scenery/[A-Za-z0-9_.-]+\.svg" "$SRC" | sort -u); do cp "$f" "$target/assets/scenery/"; done
done
cat > "$OUT/offline/README.txt" <<'TXT'
Beyond the Fairy Tale - offline copy
Keep this whole folder together (index.html needs the assets folder beside it) and open index.html in Chrome, Edge or Firefox.
On a slow classroom board add Low performance (top bar) or open index.html?lowperf=1. Classic drawings: index.html?art=classic
TXT
# Integrity: every asset the page names must be in the release, and nothing unreferenced may be shipped.
python3 -I - "$OUT" <<'PY'
import re,sys,pathlib
out=pathlib.Path(sys.argv[1]);html=(out/'github-pages/index.html').read_text(encoding='utf-8')
static=set(re.findall(r"assets/(?:ai|scenery)/[A-Za-z0-9_.-]+",html))
atlases={f"assets/ai/{k}-atlas.webp" for k in re.findall(r"'([a-z-]+)':\{cols:",html)}
named={f"assets/ai/{n}" for n in re.findall(r"'([a-z][a-z-]*\.webp)'",html)}|{f"assets/ai/{m}-master.webp" for m in ('straw','sticks','bricks')}
need=static|atlases|named
for t in ('github-pages','offline'):
    have={str(p.relative_to(out/t)) for p in (out/t/'assets').rglob('*') if p.is_file()}
    missing=need-have;extra=have-need
    if missing or extra: sys.exit(f"{t}: missing {sorted(missing)} extra {sorted(extra)}")
print(f"asset check ok: {len(need)} referenced files present, none extra")
PY
src_sum=$(sha256sum "$SRC" | cut -d' ' -f1)
for target in "$OUT/github-pages" "$OUT/offline"; do
  [[ "$(sha256sum "$target/index.html" | cut -d' ' -f1)" == "$src_sum" ]] || { echo "index.html mismatch in $target" >&2; exit 1; }
  for n in "${AI_RUNTIME[@]}"; do cmp -s "assets/ai/$n.webp" "$target/assets/ai/$n.webp" || { echo "asset mismatch $n" >&2; exit 1; }; done
  (cd "$target" && find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
done
echo "Built $OUT/github-pages and $OUT/offline from $SRC ($src_sum)"
du -sh "$OUT/github-pages" "$OUT/offline"
