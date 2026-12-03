# Unslop pass (process: unslop by Damir Sokolovsky, @heydamir, CC BY 4.0). Chrome only: educational text, scenery,
# characters and game logic are untouched. A final CSS layer + interface-label edits. Exact-match patching.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:100]}')
    s=s.replace(old,new)
LAYER=r"""
/* === UNSLOP LAYER ===
   Pass made with the unslop process by Damir Sokolovsky (@heydamir, CC BY 4.0).
   Direction. Product: a classroom presentation where a literature class tests, votes on and discusses how retellings of
   The Three Little Pigs change its moral. Character: storybook, evidence-minded, warm. World: a night scene, lamplight and
   the printed 1890 collection. Moments: the illustrated stage and the jury tally. Signature: book running heads for chapters.
   Chrome is quiet (one ink ramp, hairlines, sentence case); lamplight gold is the one accent; coral/mint only mean
   "1890 version" / "modern retelling" and the jury's series. */
:root{--u-page:#0e1820;--u-card:#14212a;--u-raised:#1b2a34;--u-line:rgba(243,236,221,.09);--u-line2:rgba(243,236,221,.18);
 --u-text:#f3ecdd;--u-text2:#b7bec0;--u-muted:#929da1;--u-accent:#f2c46d;--u-ease:cubic-bezier(0.22,1,0.36,1);
 --u-ui:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;--u-serif:Georgia,'Times New Roman',serif}
/* 2 Color: one ink surface, no washes, glass, glows or coloured stripes */
body{background:var(--u-page);font-family:var(--u-ui);color:var(--u-text)}
#particles{display:none}
.tile,.contrast-card,.game-panel,.jury-results,.takeaway,.quiz-card,.scoreboard,.ballot,#p5 .takeaway,.contrast-card.old,.contrast-card.new{background:var(--u-card);box-shadow:none;border:1px solid var(--u-line)}
.contrast-card.old,.contrast-card.new,.takeaway,.takeaway:nth-child(2),.takeaway:nth-child(3){border-top:1px solid var(--u-line)}
.contrast-card.old::after,.contrast-card.new::after{content:none}
.contrast-card .year::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px;vertical-align:1px}
.contrast-card.old .year::before{background:var(--red)}.contrast-card.new .year::before{background:var(--mint)}
.insight{background:transparent;border-left:2px solid var(--u-accent);border-radius:0}
.insight b{color:var(--u-text);font-weight:600}
.ai-art .visual-stage{border-color:var(--u-line)}
.ai-art .gameview{box-shadow:inset 0 0 80px #0e242a35}
.tinybtn[aria-pressed=true],#soundToggle[aria-pressed=true]{background:var(--u-raised);color:var(--u-text);border-color:var(--u-line2)}
.choice.on{background:var(--u-raised);color:var(--u-text);border-color:var(--u-accent)}
.material.selected{background:var(--u-raised);border-color:var(--u-accent);box-shadow:none}
.team-toggle button.on{background:var(--u-raised);border-color:var(--u-accent);color:var(--u-text)}
.ballot .letter{background:var(--u-raised)}
/* 4/5 Type and copy: sentence case, no wide tracking, weights 400-600, calmer display tracking */
.logo{font-family:var(--u-serif);font-size:17px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--u-text)}
.logo b{color:var(--u-text);font-weight:500}
.logo #pageNo{font-family:var(--u-ui);font-size:13px;color:var(--u-muted)!important;font-variant-numeric:tabular-nums;margin-left:4px}
#chapterName{color:var(--u-muted)}
.eyebrow,.hero-chip{font-family:var(--u-serif);text-transform:none;letter-spacing:0;font-size:15px;font-weight:400;color:var(--u-text2)}
.page h1,.page h2{letter-spacing:-.025em}
.contrast-card .year,.game-panel label,.scene-caption,.ai-art .scene-caption,.small-tag,.takeaway .num,.vote-line .label,.sidenote,.host-notes:before{text-transform:none;letter-spacing:0;font-weight:500}
.contrast-card .year,.game-panel label{font-size:13px;color:var(--u-text2)}
.small-tag{border:0;padding:0;border-radius:0;background:none;color:var(--u-muted);font-size:13px}
.takeaway .num{color:var(--u-muted);font-variant-numeric:tabular-nums}
.host-notes:before{content:'Presenter cue';font-size:12px;color:var(--u-text2)}
.detailbox summary{font-weight:500}
.scoreboard .score,.big-number{font-weight:500;font-variant-numeric:tabular-nums}
#beatCallout{font-style:normal}
/* 7 Details: radius by size, no pills on controls */
.tinybtn,#soundToggle{border-radius:8px;font-weight:500;background:transparent;border-color:var(--u-line);color:var(--u-text2)}
.tinybtn:hover,#soundToggle:hover{border-color:var(--u-line2);color:var(--u-text)}
.choice{border-radius:8px;font-weight:500}
.ai-art .scene-caption,.ai-art .visual-stage .footlabel{border-radius:6px}
#beatCallout{border-radius:10px}
.material,.outline,.small-controls button,.team-toggle button,.quiz-option{border-radius:10px}
.contrast-card,.tile,.game-panel,.jury-results,.takeaway,.quiz-card,.scoreboard{border-radius:14px}
.ballot{border-radius:12px}
.primary{background:var(--u-accent);box-shadow:none;border-radius:10px;font-weight:600;color:#1a1408}
.primary:hover:not(:disabled){transform:none;background:#f6d189}
.primary:active:not(:disabled){transform:scale(.98)}
.outline,.small-controls button,.team-toggle button{font-weight:500;background:var(--u-raised);border-color:var(--u-line)}
.outline:hover:not(:disabled),.small-controls button:hover:not(:disabled){border-color:var(--u-line2);background:var(--u-raised)}
/* 1/6 Spacing and layout: no stretched cards with empty bands */
.jury-cards{align-content:start}
.quiz{align-items:start}.quiz-card{min-height:0}
.takeaway{min-height:0}
/* 9 Motion: no floating title, no overshoot, no hover jumps, named transitions, one curve */
.ai-art .ai-intro .hero-wolf,.intro-scene{animation:none}
#beatCallout.active{animation:u-in .24s var(--u-ease) both}
@keyframes u-in{from{opacity:0;transform:translateX(-50%) translateY(4px)}to{opacity:1;transform:translateX(-50%)}}
.ballot:hover,.ballot:hover:not(:disabled),.material:hover:not(:disabled),.quiz-option:hover:not(:disabled){transform:none}
.ballot,.material,.quiz-option,.choice,.tinybtn,.outline,.small-controls button,.team-toggle button,.primary{transition:background-color .15s var(--u-ease),border-color .15s var(--u-ease),color .15s var(--u-ease),transform .15s var(--u-ease)}
.page{animation-timing-function:cubic-bezier(0.22,1,0.36,1)}
.ballot strong{font-weight:600}.quiz-option{background:var(--u-raised);border-color:var(--u-line)}.quiz-option:hover:not(:disabled){border-color:var(--u-line2)}
strong,b{font-weight:600}
/* === end UNSLOP LAYER === */
"""
rep('</style>',LAYER+'</style>')
# Interface labels (not educational content): sentence case, no exclamation marks, no filler, no doubled markers
rep('<div class="logo">BEYOND <b>THE FAIRY TALE</b>','<div class="logo">Beyond <b>the Fairy Tale</b>')
for n,t in (('01','A surprise from 1890'),('02','Interactive experiment'),('03','The moral jury'),('04','Team challenge'),('05','What the story teaches us')):
    rep(f'class="eyebrow">Chapter {n} / {t}',f'class="eyebrow">Chapter {n} · {t}')
for n in ('01','02','03'): rep(f'class="num">DISCOVERY {n}',f'class="num">Discovery {n}')
rep('class="sidenote">CHOOSE WHO ANSWERS','class="sidenote">Choose who answers')
rep('class="sidenote">TEAM A','class="sidenote">Team A'); rep('class="sidenote">TEAM B','class="sidenote">Team B')
rep('>TEAM A<','>Team A<'); rep('>TEAM B<','>Team B<')
rep('class="scene-caption">Wolf-proof challenge · live animation','class="scene-caption">Wolf-proof challenge')
rep('<summary>One more surprise: the third pig wins with more than bricks ▾','<summary>One more surprise: the third pig wins with more than bricks')
rep('Skip animation ↠','Skip animation')
rep('Let the wolf blow!','Let the wolf blow',3)
rep("stageBeat('HUFF!')","stageBeat('Huff')"); rep("stageBeat('PUFF!')","stageBeat('Puff')")
rep("stageBeat(safe?'The house stands!':'The house falls!')","stageBeat(safe?'The house stands':'The house falls')")
open(f,'w',encoding='utf-8').write(s)
print('unslop layer applied',len(s.encode()))
