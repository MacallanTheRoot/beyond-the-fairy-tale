"""V7 finale: chapter 6 "A Thought from Cem Yılmaz" (the original MP4, unmodified) and chapter 7, the thank-you screen.
Exact-match patch: every target must occur exactly once, otherwise nothing is written.
Run after tools/patch_v7_homepage.py: python3 -I tools/patch_v7_finale.py
"""
import sys

P = 'index.html'
s = open(P, encoding='utf-8').read()

SECTIONS = '''<section class="page cem" data-chapter="A thought from Cem Yılmaz" id="p6">
  <div class="cem-layout"><div class="cem-text"><p class="eyebrow">Chapter 6: A thought to take home</p><h2>A Thought from Cem Yılmaz</h2><p class="lead-sm">The brick house did not stop the wolf from coming. It gave the third pig a way to face him. In this short clip, Cem Yılmaz reflects on luck and preparation.</p><div class="insight cem-reading"><b>Our reading</b>Preparation does not guarantee success, but it helps us face the unexpected.</div><p class="micro cem-note">This sentence is our interpretation of his reflections, not a quotation from him.</p></div>
  <figure class="cem-video"><div class="cem-frame"><video id="cemVideo" controls preload="none" playsinline src="assets/videos/cemyilmaz-quoete.mp4" aria-label="Video: Cem Yılmaz on luck and preparation"></video><button type="button" class="cem-play" id="cemPlay"><span aria-hidden="true">▶</span> Play video</button></div><figcaption>Video: Cem Yılmaz</figcaption></figure></div>
  <aside class="host-notes">A thought to take home (about 1 min): “The brick house did not stop the wolf from coming. It gave the third pig a way to face him.” Click Play; the clip plays with its own sound. The sentence on screen is our reading, not his words.</aside>
</section>
<section class="page thanks" data-chapter="Thank you" id="p7">
  <div class="thanks-card"><h2>Thank You for Being Part of the Story!</h2><p>Thank you to everyone who watched, participated, and shared their thoughts.</p><p class="thanks-credit">Created and Presented by H. Efe Şahinbaş</p></div>
</section>
</main>'''

CSS = r"""
/* === V7 FINALE: chapter 6 (Cem Yılmaz clip) and chapter 7 (thank you) === */
body[data-ch="6"]{background-color:#2c3d47}
body[data-ch="7"]{background-color:#314149}
.cem-layout{display:grid;grid-template-columns:minmax(0,560px) auto;gap:clamp(24px,5vw,72px);align-items:center;max-width:1100px}
.cem-text{max-width:560px}
.cem-reading{margin:18px 0 10px;padding:14px 18px;font-size:clamp(19px,2vw,24px);line-height:1.4}
.cem-reading b{display:block;margin-bottom:4px;font-size:14px}
.cem-note{margin:0}
.cem-video{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
.cem-frame{position:relative;height:min(66vh,640px);aspect-ratio:9/16;background:#000;border:1px solid rgba(243,234,214,.18);border-radius:8px;overflow:hidden}
.cem-frame video{display:block;width:100%;height:100%;object-fit:contain;background:#000}
.cem-play{position:absolute;left:50%;top:50%;translate:-50% -50%;padding:12px 20px;border:0;border-radius:6px;background:var(--sb-page-hi);color:var(--sb-ink);font:600 16px var(--sb-sans);white-space:nowrap;box-shadow:0 6px 16px rgba(4,10,14,.35)}
.cem-play[hidden]{display:none}
.cem-video figcaption{font-family:var(--sb-serif);font-size:14px;color:var(--u-text2)}
.thanks-card{max-width:760px;margin:clamp(24px,9vh,96px) auto 0;padding:clamp(28px,5vw,56px);text-align:center;background:var(--sb-page);color:var(--sb-ink);border:1px solid rgba(42,35,27,.2);border-radius:6px;box-shadow:0 14px 34px rgba(4,10,14,.35)}
.thanks-card h2{color:var(--sb-ink);margin:0 0 18px}
.thanks-card p{font-family:var(--sb-serif);font-size:clamp(18px,1.8vw,22px);line-height:1.5;color:var(--sb-ink2);margin:0 auto;max-width:34em}
.thanks-card .thanks-credit{margin-top:28px;font-family:var(--sb-sans);font-weight:600;color:var(--sb-ink)}
@media(max-width:950px){.cem-layout{grid-template-columns:1fr;justify-items:center}.cem-frame{height:min(62vh,560px)}}
"""

JS = r"""
/* === V7 FINALE: the chapter-6 video plays only when clicked; leaving the chapter pauses it and leaves its full screen === */
(function(){const v=document.getElementById('cemVideo'),b=document.getElementById('cemPlay'),sec=document.getElementById('p6');if(!v||!b||!sec)return;
 const sync=()=>{b.hidden=!(v.paused&&(v.currentTime===0||v.ended))};
 b.addEventListener('click',()=>{const r=v.play();if(r&&r.catch)r.catch(()=>{})});
 ['play','pause','ended','emptied'].forEach(e=>v.addEventListener(e,sync));
 new MutationObserver(()=>{if(sec.classList.contains('current'))return;if(!v.paused)v.pause();
   const fe=document.fullscreenElement||document.webkitFullscreenElement,exit=document.exitFullscreen||document.webkitExitFullscreen;
   if(fe===v&&exit){const r=exit.call(document);if(r&&r.catch)r.catch(()=>{})}}).observe(sec,{attributes:true,attributeFilter:['class']});
 sync()})();
"""

DOTS_OLD = '<button class="dot" onclick="go(5)" title="Conclusion" aria-label="Go to conclusion"></button></div><span class="micro" id="pagecount">01 / 06</span>'
DOTS_NEW = ('<button class="dot" onclick="go(5)" title="Conclusion" aria-label="Go to conclusion"></button>'
            '<button class="dot" onclick="go(6)" title="A thought from Cem Yılmaz" aria-label="Go to a thought from Cem Yılmaz"></button>'
            '<button class="dot" onclick="go(7)" title="Thank you" aria-label="Go to thank you"></button></div>'
            '<span class="micro" id="pagecount">01 / 08</span>')

edits = [
    ('</section>\n</main>', '</section>\n' + SECTIONS),
    (DOTS_OLD, DOTS_NEW),
    ("String(n+1).padStart(2,'0')+' / 06'", "String(n+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0')"),
    (' Thank the class. 7–9 min total depending on participation.</aside>',
     ' Then Page Down to the Cem Yılmaz clip and the thank-you screen. 8–10 min total depending on participation.</aside>'),
    ('</style>', CSS + '</style>'),
    ('window.heroScene=heroScene;\n', 'window.heroScene=heroScene;\n' + JS.lstrip('\n')),
]
for old, new in edits:
    n = s.count(old)
    if n != 1:
        sys.exit(f'target found {n} times, nothing written: {old[:80]!r}')
for old, new in edits:
    s = s.replace(old, new)
open(P, 'w', encoding='utf-8').write(s)
print('patched', P)
