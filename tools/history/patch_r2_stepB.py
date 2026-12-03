# Round 2 step B: new character art + rig timeline, SVG intro scene, SVG material icons. Exact-match patching.
import sys
root='/home/macallan/Downloads/sunumsitesi/'; f=root+'The_Three_Little_Pigs_Interactive.html'
s=open(f,encoding='utf-8').read()
rd=lambda n:open(root+'tools/rig/'+n,encoding='utf-8').read().strip('\n')
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:90]}')
    s=s.replace(old,new)
def between(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i)
    assert s.count(a)==1, a
    s=s[:i]+new+s[j:]
NOTE='Editing source. prototype/wolf-huff-prototype.html is generated from these blocks by tools/build_prototype.py'
# 1. CSS
between('/* Wolf/pig animation rig: see prototype/wolf-huff-prototype.html and docs/ART_DIRECTION.md */','/* Round 2: controls',
  f'/* === RIG CSS === {NOTE} */\n'+rd('rig.css')+'\n/* === end RIG CSS === */\n'
  '.intro-scene{position:absolute;left:0;right:0;bottom:8px;width:100%;height:auto;max-height:96%;filter:drop-shadow(0 12px 8px #0003);animation:float 3.4s ease-in-out infinite}\n'
  '.material .ico{display:block;width:32px;height:32px;margin:0 auto 9px}\n'
  ".gameview:before{content:'';font-size:0;width:120px;height:60px;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 60'%3E%3Cpath fill='%23fff' fill-opacity='.2' d='M20 58C4 58 0 40 14 34C12 18 32 12 42 22C48 4 78 4 84 22C98 14 116 26 108 40C120 44 116 58 104 58Z'/%3E%3C/svg%3E\") no-repeat center/contain}\n")
# old emoji-only CSS (orphaned by this change)
rep(".woods{position:absolute;bottom:27px;left:0;width:100%;text-align:center;font-size:clamp(54px,8vw,110px);filter:drop-shadow(0 10px 10px #0003);letter-spacing:-12px}.intro-animals{font-size:clamp(78px,11vw,160px);position:absolute;top:15%;white-space:nowrap;filter:drop-shadow(0 15px 8px #0003);animation:float 3s ease-in-out infinite}.intro-animals span:last-child{display:inline-block;transform:scaleX(-1) translateY(32px)}",'')
rep(".intro-animals{top:10%}.woods{bottom:0}",'')
rep("html.lowperf .intro-animals,html.lowperf .woods,html.lowperf .intro-scene","html.lowperf .intro-scene")
# 2-4. markup
between('<svg id="wolfRig"','<div id="house"','<!-- === WOLF RIG === -->\n'+rd('wolf.svg')+'\n<!-- === end WOLF RIG === -->')
rep('<div class="window"></div><div class="door"></div></div></div>','<div class="window"></div><div class="door"></div></div>'+rd('debris.svg')+'</div>')
between('<svg id="pigRig"','<div class="scene-caption">','<!-- === PIG RIG === -->\n'+rd('pigs.svg')+'\n<!-- === end PIG RIG === -->')
rep('<body>\n','<body>\n'+rd('sprite.svg')+'\n')
rep('<div class="intro-animals"><span>🐷</span><span>🐺</span></div><div class="woods">🌾 🪵 🧱</div>','<svg class="intro-scene" id="introScene" viewBox="0 0 520 340" aria-hidden="true" focusable="false"></svg>')
for e,m in (('🌾','straw'),('🪵','sticks'),('🧱','bricks')):
    rep(f'<span class="ico">{e}</span>',f'<svg class="ico" aria-hidden="true" focusable="false"><use href="#ico-{m}"/></svg>')
rep('🐺 Let the wolf blow!','Let the wolf blow!',2)
# 5. JS
between('const wolfRig=(()=>{','\nlet scenario=',f'/* === RIG JS === {NOTE} */\n'+rd('rig.js')+'\n/* === end RIG JS === */\n'
 "function buildIntro(){const s=document.getElementById('introScene');if(!s||s.childNodes.length)return;const NS='http://www.w3.org/2000/svg';"
 "const w=wolfRig.cloneArt('wolfRig','intro-');w.removeAttribute('class');[['x',0],['y',58],['width',250],['height',250]].forEach(a=>w.setAttribute(a[0],a[1]));s.appendChild(w);"
 "[['straw',250],['sticks',340],['bricks',430]].forEach(p=>{const m=p[0],x=p[1],sv=document.createElementNS(NS,'svg'),g=document.createElementNS(NS,'g');"
 "[['viewBox','0 0 120 150'],['x',x],['y',188],['width',92],['height',115]].forEach(a=>sv.setAttribute(a[0],a[1]));"
 "[['stroke','#15212a'],['stroke-width',3],['stroke-linejoin','round'],['stroke-linecap','round']].forEach(a=>g.setAttribute(a[0],a[1]));"
 "g.appendChild(wolfRig.cloneArt('p-'+m,'intro-'));sv.appendChild(g);s.appendChild(sv);"
 "const u=document.createElementNS(NS,'use');u.setAttribute('href','#ico-'+m);[['x',x+31],['y',306],['width',30],['height',30]].forEach(a=>u.setAttribute(a[0],a[1]));s.appendChild(u)})}\nbuildIntro();")
open(f,'w',encoding='utf-8').write(s)
print('step B ok',len(s.encode()))
