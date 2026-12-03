#!/usr/bin/env bash
# Build dist/github-pages and dist/offline from index.html. Local only: no git, no network, nothing outside dist/ is changed.
#   tools/build_dist.sh            both targets
#   tools/build_dist.sh pages      only dist/github-pages (used by .github/workflows/pages.yml; needs no video file)
#   tools/build_dist.sh offline    only dist/offline
# Ships only what each page references: index.html, .nojekyll, assets/fonts (+ licence), referenced assets/scenery,
# assets/ai and assets/videos files. Every file is copied byte for byte (cmp-checked below); the video is never re-encoded.
# Never ships characters-ai/, original_v4_clips/, backups, tests, docs or logs.
#
# Public website: the chapter-6 video is a third-party recording (Cem Yılmaz) that this project has no right to
# tools/public-video.conf decides what the GitHub Pages build shows instead of the local file:
#   VIDEO_URL  the same original MP4 hosted elsewhere (Cloudflare R2): only the <video> src changes;
#   YOUTUBE_ID a click-to-load YouTube player; neither: a short note. The offline build keeps the local MP4.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=index.html
[[ -f "$SRC" ]] || { echo "Missing $SRC" >&2; exit 1; }
WANT=${1:-all}
case "$WANT" in all) TARGETS=(github-pages offline);; pages) TARGETS=(github-pages);; offline) TARGETS=(offline);;
  *) echo "usage: $0 [pages|offline]" >&2; exit 2;; esac
VERSION="v7-$(date +%Y%m%d)-$(sha256sum "$SRC" | cut -c1-8)"
YOUTUBE_ID=""; VIDEO_URL=""; [[ -f tools/public-video.conf ]] && source tools/public-video.conf
[[ -z "$VIDEO_URL" || "$VIDEO_URL" =~ ^https://[A-Za-z0-9.-]+/[A-Za-z0-9._/-]+\.mp4$ ]] || { echo "tools/public-video.conf: VIDEO_URL must be an https URL of an .mp4" >&2; exit 1; }
[[ "$YOUTUBE_ID" =~ ^[A-Za-z0-9_-]{0,20}$ ]] || { echo "tools/public-video.conf: YOUTUBE_ID must be a bare video id" >&2; exit 1; }
for t in "${TARGETS[@]}"; do rm -rf "dist/$t"; done
mkdir -p dist

# The page each target ships: offline = the source unchanged; github-pages = the source with the public video player.
page_for() { if [[ "$1" == offline ]]; then cat "$SRC"; else python3 -I - "$SRC" "$YOUTUBE_ID" "$VIDEO_URL" <<'PY'
import sys
s = open(sys.argv[1], encoding='utf-8').read(); yt = sys.argv[2]; url = sys.argv[3]
start = s.find('<div class="cem-frame"><video id="cemVideo"')
if start < 0:                      # sources without the video chapter are shipped unchanged
    sys.stdout.write(s); sys.exit(0)
end = s.find('</button></div>', start) + len('</button></div>')
assert s.count('<video') == 1 and end > start, 'unexpected video markup'
if url:                            # the same original file, hosted elsewhere: only the source changes
    local = 'src="assets/videos/cemyilmaz-quoete.mp4"'
    assert s.count(local) == 1, 'local video src not found exactly once'
    sys.stdout.write(s.replace(local, 'src="' + url + '"')); sys.exit(0)
note = 'The original clip is shown in class from the offline copy; it is not republished on this website.'
if yt:
    block = ('<div class="cem-frame cem-public" id="cemPublic" data-youtube="' + yt + '">'
             '<button type="button" class="cem-play" id="cemLoad"><span aria-hidden="true">▶</span> Load from YouTube</button>'
             '<p class="cem-public-note">Nothing loads until you click. The video plays from YouTube (youtube-nocookie.com).</p></div>'
             '<a class="cem-public-link" href="https://www.youtube.com/watch?v=' + yt + '" target="_blank" rel="noopener">Watch on YouTube</a>'
             '<script>(function(){var f=document.getElementById("cemPublic"),b=document.getElementById("cemLoad"),sec=document.getElementById("p6");'
             'if(!f||!b||!sec)return;var html=f.innerHTML;function load(){var i=document.createElement("iframe");'
             'i.src="https://www.youtube-nocookie.com/embed/"+f.dataset.youtube+"?autoplay=1&rel=0";i.title="Video: Cem Yılmaz";'
             'i.allow="autoplay; encrypted-media; fullscreen; picture-in-picture";i.allowFullscreen=true;f.innerHTML="";f.appendChild(i)}'
             'b.addEventListener("click",load);'
             'new MutationObserver(function(){if(sec.classList.contains("current")||!f.querySelector("iframe"))return;'
             'f.innerHTML=html;b=document.getElementById("cemLoad");b.addEventListener("click",load)}).observe(sec,{attributes:true,attributeFilter:["class"]})})();</script>')
else:
    block = '<div class="cem-frame cem-public" id="cemPublic"><p class="cem-public-note">' + note + '</p></div>'
css = ('<style>.cem-public{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:22px;text-align:center}'
       '.cem-public .cem-play{position:static;translate:none}.cem-public-note{margin:0;color:#e9dfc9;font-family:var(--sb-serif);font-size:15px;line-height:1.45}'
       '.cem-public iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.cem-public-link{font-size:14px}</style>')
sys.stdout.write(s[:start] + css + block + s[end:])
PY
fi; }

refs_of() { python3 -I - "$1" <<'PY'
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
refs=set(re.findall(r"assets/(?:ai|scenery|fonts|videos)/[A-Za-z0-9_.-]+",s))
refs|={f"assets/ai/{k}-atlas.webp" for k in re.findall(r"'([a-z-]+)':\{cols:",s)}
refs|={f"assets/ai/{n}" for n in re.findall(r"'([a-z][a-z-]*\.webp)'",s)}
refs|={f"assets/ai/{m}-master.webp" for m in ('straw','sticks','bricks')}
refs|={f"assets/ai/{k}-atlas.webp" for k in re.findall(r"file:'(hero-[a-z0-9]+)'",s)}
refs.add('assets/fonts/LICENSE-NOTO.txt')
print('\n'.join(sorted(refs)))
PY
}

for t in "${TARGETS[@]}"; do
  target="dist/$t"; mkdir -p "$target"
  page_for "$t" > "$target/index.html"
  mapfile -t ASSETS < <(refs_of "$target/index.html")
  : > "$target/.nojekyll"
  for a in "${ASSETS[@]}"; do
    [[ -f "$a" ]] || { echo "Referenced asset missing: $a" >&2; exit 1; }
    mkdir -p "$target/$(dirname "$a")"; cp "$a" "$target/$a"
  done
  echo "$VERSION" > "$target/VERSION.txt"
  if [[ "$t" == offline ]]; then cat > "$target/README.txt" <<'TXT'
Beyond the Fairy Tale - offline copy
Keep this whole folder together (index.html needs the assets folder beside it). Open index.html in Chrome, Edge or Firefox.
Old or slow board: press "Low performance" in the top bar, or open index.html?lowperf=1. Classic drawings: index.html?art=classic
Keys: Page Down/Up chapters, F full screen, 1-3 house or vote, Space start, Esc skip, Backspace undo vote.
Chapter 6 plays the original video (assets/videos) only when you press Play.
TXT
  fi
  # integrity: the page is exactly what page_for produces, assets are identical to their sources, nothing unreferenced
  cmp -s <(page_for "$t") "$target/index.html" || { echo "index.html mismatch in $target" >&2; exit 1; }
  [[ "$t" == offline ]] && { cmp -s "$SRC" "$target/index.html" || { echo "offline index.html differs from source" >&2; exit 1; }; }
  [[ "$t" == github-pages ]] && grep -q 'assets/videos/' "$target/index.html" && { echo "github-pages must not reference assets/videos" >&2; exit 1; }
  for a in "${ASSETS[@]}"; do cmp -s "$a" "$target/$a" || { echo "asset mismatch $a" >&2; exit 1; }; done
  extra=$(cd "$target" && find assets -type f | sort | comm -23 - <(printf '%s\n' "${ASSETS[@]}" | sort))
  [[ -z "$extra" ]] || { echo "unreferenced files in $target: $extra" >&2; exit 1; }
  (cd "$target" && find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
  echo "Built $target ($VERSION): ${#ASSETS[@]} assets"
done
for t in "${TARGETS[@]}"; do du -sb "dist/$t"; done | awk '{printf "%10d B  %s\n",$1,$2}'
