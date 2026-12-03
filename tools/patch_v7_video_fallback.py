"""Chapter-6 video: network fallback. If the video cannot load (no network, or the host refuses the connection), it
retries once by itself; if that fails too, a short message and a "Try again" button replace the Play button.
Used by both builds; matters most for the public site, whose video is hosted on Cloudflare R2.
Exact-match patch. Run: python3 -I tools/patch_v7_video_fallback.py
"""
import sys

P = 'index.html'
s = open(P, encoding='utf-8').read()

edits = [
    ('<span aria-hidden="true">▶</span> Play video</button></div>',
     '<span aria-hidden="true">▶</span> Play video</button>'
     '<div class="cem-fallback" id="cemFallback" role="status" hidden><p>The video could not load. Check the network connection and try again, '
     'or use the offline classroom copy.</p><button type="button" class="cem-play" id="cemRetry">Try again</button></div></div>'),
    (" const sync=()=>{b.hidden=!(v.paused&&(v.currentTime===0||v.ended))};\n"
     " b.addEventListener('click',()=>{const r=v.play();if(r&&r.catch)r.catch(()=>{})});",
     " const fb=document.getElementById('cemFallback'),retry=document.getElementById('cemRetry');let retried=false;\n"
     " const sync=()=>{b.hidden=!(fb&&fb.hidden)||!(v.paused&&(v.currentTime===0||v.ended))};\n"
     " const start=()=>{const r=v.play();if(r&&r.catch)r.catch(()=>{})};\n"
     " b.addEventListener('click',()=>{retried=false;start()});\n"
     " // Load failure: retry once (hosts sometimes refuse a single connection), then show the fallback with Try again.\n"
     " v.addEventListener('error',()=>{if(!fb)return;if(!retried&&sec.classList.contains('current')){retried=true;v.load();start();return}fb.hidden=false;sync()});\n"
     " if(retry)retry.addEventListener('click',()=>{fb.hidden=true;retried=false;v.load();start();sync()});"),
    ('</style>',
     '.cem-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:22px;'
     'text-align:center;background:#000;color:#e9dfc9;font-family:var(--sb-serif);font-size:15px;line-height:1.45}\n'
     '.cem-fallback[hidden]{display:none}.cem-fallback p{margin:0}.cem-fallback .cem-play{position:static;translate:none}\n</style>'),
]
for old, new in edits:
    n = s.count(old)
    if n != 1:
        sys.exit(f'target found {n} times, nothing written: {old[:70]!r}')
for old, new in edits:
    s = s.replace(old, new)
open(P, 'w', encoding='utf-8').write(s)
print('patched', P)
