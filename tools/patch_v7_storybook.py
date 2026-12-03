# V7 storybook layer: local Noto fonts, night->dawn chapter atmospheres, paper surfaces re-themed through the existing CSS
# variables, evidence (printed ink) vs interpretation (pencil note) styling. Chrome only. Exact-match patching.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:100]}')
    s=s.replace(old,new)
LAYER=r"""
/* === V7 STORYBOOK LAYER ===
   Concept: a picture book opened at night. Illustrations carry the colour; reading and activities sit on book paper.
   Evidence (what a text says) is printed ink; interpretation (our reading) is a pencil note. Chapters move from
   night (opening) to dawn (conclusion). Fonts: Noto Serif Display / Noto Serif / Noto Sans, OFL 1.1, bundled locally. */
@font-face{font-family:'Storybook Display';src:url('assets/fonts/NotoSerifDisplay-Medium.woff2') format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'Storybook Serif';src:url('assets/fonts/NotoSerif-Regular.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Storybook Serif';src:url('assets/fonts/NotoSerif-SemiBold.woff2') format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:'Storybook Serif';src:url('assets/fonts/NotoSerif-Italic.woff2') format('woff2');font-weight:400;font-style:italic;font-display:swap}
@font-face{font-family:'Storybook Sans';src:url('assets/fonts/NotoSans-Regular.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Storybook Sans';src:url('assets/fonts/NotoSans-SemiBold.woff2') format('woff2');font-weight:600;font-display:swap}
:root{--sb-night:#13232b;--sb-page:#ece0c2;--sb-page-hi:#f4ead3;--sb-ink:#2a231b;--sb-ink2:#544a3c;--sb-ink3:#6b604f;
 --sb-pencil:#2d5b86;--sb-lamp:#f2c46d;--sb-rubric:#a33a2c;--sb-sage:#3d7a5f;--sb-rule:rgba(42,35,27,.16);
 --sb-display:'Storybook Display',Georgia,serif;--sb-serif:'Storybook Serif',Georgia,serif;--sb-sans:'Storybook Sans',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;
 --u-ui:var(--sb-sans);--u-serif:var(--sb-serif)}
/* night -> dawn: one solid tone per chapter, the arc from a familiar fable to a critical reading */
body{background-color:var(--sb-night);font-family:var(--sb-sans);transition:background-color .6s cubic-bezier(0.22,1,0.36,1)}
body[data-ch="1"]{background-color:#182630}body[data-ch="2"]{background-color:#13262a}body[data-ch="3"]{background-color:#1b2534}
body[data-ch="4"]{background-color:#202f3a}body[data-ch="5"]{background-color:#283a45}
.topbar,.bottombar{background-color:transparent}
.page h1,.page h2{font-family:var(--sb-display);font-weight:500;letter-spacing:-.01em}
.page h1 .accent,.page h2 .accent{color:inherit}
.eyebrow,.hero-chip,.logo{font-family:var(--sb-serif)}
.quiz-card h3,.contrast-card h3,.takeaway strong,.big-number,.scoreboard .score,.ballot .letter{font-family:var(--sb-display)}
/* paper surfaces: re-theme every control inside them through the variables the earlier layers already use */
.contrast-card,.game-panel,.jury-results,.quiz-card,.scoreboard,.takeaway,#p5 .takeaway,.detailbox,.ballot,.contrast-card.old,.contrast-card.new{
 --ink:var(--sb-ink);--muted:var(--sb-ink2);--line:var(--sb-rule);--gold:#8a5a12;--red:var(--sb-rubric);--mint:var(--sb-sage);--glass:rgba(42,35,27,.05);
 --u-text:var(--sb-ink);--u-text2:var(--sb-ink2);--u-muted:var(--sb-ink3);--u-line:var(--sb-rule);--u-line2:rgba(42,35,27,.32);
 --u-raised:#e2d4b2;--u-card:var(--sb-page);--u-accent:#9a6a1c;
 background:var(--sb-page);color:var(--sb-ink);border:1px solid rgba(42,35,27,.2);border-radius:6px;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 24px rgba(4,10,14,.32)}
.contrast-card p,.takeaway p,.masked,.reveal p,.game-panel .status,.subtle,.sidenote,.jury-prompt,.quiz-feedback,.ballot small{font-family:var(--sb-serif)}
.material{background:var(--sb-page-hi);border-color:var(--sb-rule);color:var(--sb-ink)}
.material small{color:var(--sb-ink3)}
.material:disabled{opacity:.45}
.barbg{background:rgba(42,35,27,.12)}
.quiz-option{background:var(--sb-page-hi);color:var(--sb-ink)}
.quiz-option.right{background:#d6e6d8;border-color:var(--sb-sage);color:var(--sb-ink)}
.quiz-option.wrong{background:#f0d6cf;border-color:var(--sb-rubric);color:var(--sb-ink)}
.ballot .letter{background:var(--sb-page-hi);color:var(--sb-rubric);border:1px solid var(--sb-rule)}
.ballot:hover{border-color:rgba(42,35,27,.4)}
.contrast-card .primary,.game-panel .primary,.quiz-card .primary{background:var(--sb-ink);color:var(--sb-page-hi)}
.contrast-card .primary:hover:not(:disabled),.game-panel .primary:hover:not(:disabled),.quiz-card .primary:hover:not(:disabled){background:#3d3328}
.game-panel .outline:disabled{opacity:.45}
.game-panel .tinybtn,.jury-results .tinybtn,.scoreboard .tinybtn{color:var(--sb-ink);border-color:rgba(42,35,27,.3);background:transparent}
.contrast-card.old .year::before{background:var(--sb-rubric)}.contrast-card.new .year::before{background:var(--sb-sage)}
.reveal{border-left-color:rgba(42,35,27,.25)}
.outcome .mint,.outcome .red{font-family:var(--sb-sans)}
/* evidence vs interpretation: interpretive prompts are pencil notes on a lighter slip of paper */
.insight,#p3 .insight{background:var(--sb-page-hi);color:var(--sb-pencil);border:0;border-left:3px solid var(--sb-pencil);border-radius:2px 6px 6px 2px;
 font-family:var(--sb-serif);font-style:italic;box-shadow:0 6px 16px rgba(4,10,14,.25)}
.insight b{color:var(--sb-pencil);font-style:normal;font-family:var(--sb-sans);font-weight:600}
#p5 .insight{font-family:var(--sb-display);font-style:normal;color:var(--sb-ink)}
.evidence-key{font-size:13px;color:var(--u-text2);margin:10px 0 0;display:flex;gap:18px;flex-wrap:wrap}
.evidence-key span::before{content:'';display:inline-block;width:18px;height:10px;margin-right:7px;vertical-align:-1px;border-radius:2px}
.evidence-key .k-text::before{background:var(--sb-page);border:1px solid rgba(255,255,255,.3)}
.evidence-key .k-note::before{background:var(--sb-page-hi);border-left:3px solid var(--sb-pencil)}
.learning-goal{font-family:var(--sb-serif);font-size:16px;line-height:1.5;color:var(--u-text2);max-width:36rem;margin:0 0 22px}
.learning-goal b{font-family:var(--sb-sans);font-weight:600;color:var(--u-text)}
.closing-note{margin-top:14px}
/* the illustrated stages keep their own light; frame them like plates in a book */
.ai-art .visual-stage,.ai-art .gameview{border:1px solid rgba(243,234,214,.18);border-radius:8px}
.ai-art .scene-caption,#beatCallout{font-family:var(--sb-serif)}
.quiz-review{margin-top:16px;border-top:1px solid var(--sb-rule);padding-top:12px}
.quiz-review h4{font-family:var(--sb-sans);font-weight:600;font-size:14px;margin:0 0 8px;color:var(--sb-ink)}
.quiz-review ol{margin:0;padding-left:20px;font-family:var(--sb-serif);font-size:14px;line-height:1.45;color:var(--sb-ink2)}
.quiz-review li{margin-bottom:6px}.quiz-review li b{color:var(--sb-ink);font-weight:600}
:focus-visible{outline:3px solid var(--sb-lamp);outline-offset:3px}
.contrast-card :focus-visible,.game-panel :focus-visible,.jury-results :focus-visible,.quiz-card :focus-visible,.scoreboard :focus-visible,.ballot:focus-visible{outline-color:var(--sb-pencil)}
/* === end V7 STORYBOOK LAYER === */
"""
rep('</style>',LAYER+'</style>')
# chapter atmosphere hook
rep("function go(n){if(n<0||n>=pages.length)return;","function go(n){if(n<0||n>=pages.length)return;document.body.dataset.ch=String(n);")
# chapter labels: a sequence, written plainly (no middle-dot meta strings)
for n,t in (('01','A surprise from 1890'),('02','Interactive experiment'),('03','The moral jury'),('04','Team challenge'),('05','What the story teaches us')):
    rep(f'class="eyebrow">Chapter {n} · {t}',f'class="eyebrow">Chapter {int(n)}: {t}')
open(f,'w',encoding='utf-8').write(s)
print('V7 storybook layer applied',len(s.encode()))
