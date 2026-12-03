"""V7 homepage scene: a 12 s acted loop on the title page, with tap/click/keyboard reactions.
Exact-match patch: every target must occur exactly once, otherwise nothing is written.
Run: python3 -I tools/patch_v7_homepage.py
"""
import sys

P = 'index.html'
s = open(P, encoding='utf-8').read()

OLD_STAGE = ('<div class="visual-stage" aria-hidden="true"><div class="halo"></div><div class="halo two"></div>'
             '<div class="stars">✦ · ✧</div>')
NEW_STAGE = ('<div class="visual-stage"><div class="halo" aria-hidden="true"></div><div class="halo two" aria-hidden="true"></div>'
             '<div class="stars" aria-hidden="true">✦ · ✧</div>')

OLD_CAST = ('<div class="ai-intro" aria-hidden="true"><img class="hero-wolf" data-src="assets/ai/wolf-master.webp" alt="">'
            '<img class="hero-pig1" data-src="assets/ai/straw-master.webp" alt="">'
            '<img class="hero-pig2" data-src="assets/ai/sticks-master.webp" alt="">'
            '<img class="hero-pig3" data-src="assets/ai/bricks-master.webp" alt=""></div>')
SPRITE = '<span class="hero-body"><span class="hero-sprite"></span></span>'
NEW_CAST = ('<div class="hero-air" aria-hidden="true"><div class="hero-moonlight"></div><div class="hero-mist"></div></div>'
            '<div class="ai-intro"><img class="hero-wolf" data-src="assets/ai/wolf-master.webp" alt="" aria-hidden="true">'
            '<img class="hero-pig1" data-src="assets/ai/straw-master.webp" alt="" aria-hidden="true">'
            '<img class="hero-pig2" data-src="assets/ai/sticks-master.webp" alt="" aria-hidden="true">'
            '<img class="hero-pig3" data-src="assets/ai/bricks-master.webp" alt="" aria-hidden="true">'
            '<div class="hero-cast" id="heroCast" role="group" aria-label="The characters. Press one for a short reaction.">'
            f'<button type="button" class="hero-actor hero-wolf" data-actor="wolf" aria-label="Wolf">{SPRITE}</button>'
            f'<button type="button" class="hero-actor hero-pig1" data-actor="pig1" aria-label="First pig, the straw house">{SPRITE}</button>'
            f'<button type="button" class="hero-actor hero-pig2" data-actor="pig2" aria-label="Second pig, the stick house">{SPRITE}</button>'
            f'<button type="button" class="hero-actor hero-pig3" data-actor="pig3" aria-label="Third pig, the brick house">{SPRITE}</button>'
            '</div></div>')

CSS = r"""
/* === V7 HOMEPAGE SCENE (Studio art only) ===
   Sprites replace the four master <img>s in the same boxes once the hero atlases are decoded; the masters stay as the
   fallback. Body motion is WAAPI transform/opacity (compositor); poses change only at scheduled moments. */
.hero-air,.hero-cast{display:none}
.ai-art .hero-air{display:block;position:absolute;inset:0;pointer-events:none;overflow:hidden}
.hero-moonlight{position:absolute;inset:0;background:radial-gradient(circle at 73% 28%,rgba(255,228,161,.16),transparent 32%);opacity:.85}
.hero-mist{position:absolute;left:-5%;right:-5%;bottom:10%;height:34%;background:linear-gradient(transparent,rgba(214,226,214,.09) 55%,transparent)}
.ai-art .hero-cast{display:block;position:absolute;inset:0}
.hero-actor{position:absolute;padding:0;margin:0;border:0;border-radius:0;background:none;color:inherit;aspect-ratio:1/1;height:auto;max-height:94%;pointer-events:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.hero-actor::before{content:'';position:absolute;inset:12% 26% 2%;pointer-events:auto}
.hero-actor.hero-wolf::before{inset:2% 26% 2% 18%}
.hero-actor:focus-visible{outline:3px solid var(--gold);outline-offset:-3px}
.hero-body{position:absolute;inset:0;transform-origin:50% 95%}
.hero-sprite{position:absolute;top:0;left:50%;height:100%;aspect-ratio:1/1;translate:-50% 0;transform-origin:50% 95%;background:no-repeat 0 0;opacity:0;transition:opacity .25s ease;filter:drop-shadow(0 8px 5px #08161666)}
.ai-intro.hero-live .hero-sprite{opacity:1}
.ai-intro.hero-live>img{visibility:hidden}
.hero-cast.hero-failed{display:none!important}
html.lowperf .hero-sprite{filter:none}
"""

JS = r"""
/* === V7 HOMEPAGE SCENE: a 12 s acted loop on the title page ===
   Poses are atlas cells built by tools/make_hero_atlases.py from the original character art (nothing is stretched or
   redrawn). One clock: the wolf's loop animation; every other actor's loop starts at the same time, and the pose
   scheduler reads that clock, so story timing never depends on the frame rate. Runs only on the title page, in Studio
   art, with the page visible; Low Performance and reduced motion show still poses (taps still swap the pose). */
const heroScene=(()=>{
 const doc=document.documentElement,page=document.getElementById('p0'),cast=document.getElementById('heroCast');
 if(!cast)return {sync(){},get state(){return {}}};
 const intro=cast.parentNode,air=document.querySelector('.hero-air'),LOOP=12000,BREATH=300,RDUR=1400;
 // acts: [from, to, pose] in loop ms. move: [ms, transform] keyframes of the whole body (feet-anchored, never rotated).
 const A={
  wolf:{file:'hero-wolf',cols:4,rows:2,breath:5, // cells 0-4 breathing, 5 blink, 6 sly fists (tap only), 7 lean with a raised brow and sly grin
   acts:[[1300,1450,5],[6700,8500,7],[10300,10450,5]],
   move:[[0,'none'],[2000,'none'],[3000,'translateX(4px)'],[6000,'translateX(4px)'],[6400,'translate(3px,3px)'],[6900,'translateX(12px)'],[8500,'translateX(12px)'],[9800,'none'],[12000,'none']]},
  pig1:{file:'hero-pig1',cols:4,rows:1, // rest, wave, cheer, hands on hips. No drawn surprise pose: the startle is a recoil hop.
   acts:[[1700,2600,1],[2600,3100,2]],
   move:[[0,'none'],[1600,'none'],[1750,'scale(1.04,.95)'],[1950,'translateY(-14px) scale(.97,1.03)'],[2150,'scale(1.03,.96)'],[2350,'none'],[6900,'none'],[7000,'scale(1.03,.97)'],[7150,'translate(6px,-9px)'],[7350,'translateX(5px)'],[8600,'translateX(5px)'],[9300,'none'],[12000,'none']]},
  pig2:{file:'hero-pig2',cols:4,rows:1, // rest, worried hand-to-chin, pointing, curious lean
   acts:[[3300,4200,3],[4200,5400,2],[7050,8800,1]],
   move:[[0,'none'],[4200,'none'],[4400,'translateX(5px)'],[5400,'translateX(5px)'],[5800,'none'],[7050,'none'],[7250,'translateX(6px)'],[7400,'translateX(5px)'],[7550,'translateX(7px)'],[7700,'translateX(6px)'],[8800,'translateX(6px)'],[9600,'none'],[12000,'none']]},
  pig3:{file:'hero-pig3',cols:3,rows:1, // rest, thinking hand-to-chin, confident hands on hips
   acts:[[4000,5800,1],[7300,9300,2]],
   move:[[0,'none'],[7300,'none'],[7600,'translateY(-2px)'],[9300,'translateY(-2px)'],[9900,'none'],[12000,'none']]}
 };
 // Tap reactions (RDUR ms): poses [ms, pose] and a short body move on the sprite, on top of the loop.
 const R={
  wolf:{poses:[[0,6],[450,7]],move:[[0,'none'],[450,'translate(2px,2px)'],[650,'translateX(10px)'],[1100,'translateX(10px)'],[1400,'none']]},
  pig1:{poses:[[0,2],[700,3]],move:[[0,'none'],[120,'scale(1.04,.95)'],[320,'translateY(-16px) scale(.97,1.03)'],[520,'scale(1.03,.96)'],[700,'none'],[1400,'none']]},
  pig2:{poses:[[0,2],[500,1]],move:[[0,'none'],[100,'translate(6px,-6px)'],[300,'translateX(6px)'],[1100,'translateX(6px)'],[1400,'none']]},
  pig3:{poses:[[0,2]],move:[[0,'none'],[300,'translateY(-3px)'],[1100,'translateY(-3px)'],[1400,'none']]}
 };
 const actors={};let ready=false,failed=false,loading=false,loop=[],timer=0,mode='off';
 cast.querySelectorAll('.hero-actor').forEach(b=>{const k=b.dataset.actor;actors[k]={k:k,btn:b,body:b.firstElementChild,sprite:b.firstElementChild.firstElementChild,cfg:A[k],pose:-1,react:null,rtimers:[]};
   b.addEventListener('click',()=>react(actors[k]))});
 const keys=Object.keys(actors),reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const kf=(m,len)=>m.map(s=>({offset:s[0]/len,transform:s[1],easing:'ease-in-out'}));
 function show(a,n){if(a.pose===n)return;a.pose=n;const c=a.cfg;
   a.sprite.style.backgroundPosition=(c.cols>1?(n%c.cols)/(c.cols-1)*100:0)+'% '+(c.rows>1?Math.floor(n/c.cols)/(c.rows-1)*100:0)+'%'}
 function poseAt(a,t){const c=a.cfg;for(const w of c.acts)if(t>=w[0]&&t<w[1])return w[2];return c.breath?Math.floor(t/BREATH)%c.breath:0}
 const clock=()=>{const x=loop[0];return x&&x.currentTime!=null?x.currentTime%LOOP:0};
 // Sets every pose for the current loop time, then sleeps until the next pose change (no per-frame work).
 function tick(){clearTimeout(timer);timer=0;if(mode!=='live')return;const t=clock();let next=LOOP;
   keys.forEach(k=>{const a=actors[k],c=a.cfg;if(!a.react)show(a,poseAt(a,t));
     c.acts.forEach(w=>{if(w[0]>t&&w[0]<next)next=w[0];if(w[1]>t&&w[1]<next)next=w[1]});
     if(c.breath){const b=(Math.floor(t/BREATH)+1)*BREATH;if(b<next)next=b}});
   timer=setTimeout(tick,Math.max(16,next-t+4))}
 function startLoop(){if(loop.length){loop.forEach(x=>x.play());return}
   keys.forEach(k=>loop.push(actors[k].body.animate(kf(actors[k].cfg.move,LOOP),{duration:LOOP,iterations:Infinity})));
   if(air){loop.push(air.firstElementChild.animate([{opacity:.7},{opacity:1,offset:.5},{opacity:.7}],{duration:LOOP,iterations:Infinity,easing:'ease-in-out'}));
     loop.push(air.lastElementChild.animate([{transform:'translateX(-14px)'},{transform:'translateX(14px)',offset:.5},{transform:'translateX(-14px)'}],{duration:LOOP*2,iterations:Infinity,easing:'ease-in-out'}))}
   const t0=document.timeline.currentTime;loop.forEach(x=>{x.startTime=t0})}
 function stopLoop(){clearTimeout(timer);timer=0;loop.splice(0).forEach(x=>x.cancel())}
 function endReaction(a){a.rtimers.splice(0).forEach(clearTimeout);if(a.react)a.react.cancel();a.react=null}
 // Interruptible: a second tap restarts the reaction; leaving the page or changing mode cancels it.
 function react(a){if(mode!=='live'&&mode!=='static')return;endReaction(a);const r=R[a.k];
   a.react=mode==='live'?a.sprite.animate(kf(r.move,RDUR),{duration:RDUR}):{cancel(){}};
   r.poses.forEach(p=>a.rtimers.push(setTimeout(()=>show(a,p[1]),p[0])));
   a.rtimers.push(setTimeout(()=>{endReaction(a);if(mode==='live')tick();else show(a,0)},RDUR))}
 function load(){if(loading)return;loading=true;
   Promise.all(keys.map(k=>new Promise((res,rej)=>{const im=new Image(),src='assets/ai/'+A[k].file+'-atlas.webp';
     im.onload=()=>{const done=()=>res(src);im.decode?im.decode().then(done,done):done()};im.onerror=rej;im.src=src})
     .then(src=>{const a=actors[k],c=a.cfg;a.sprite.style.backgroundImage='url("'+src+'")';a.sprite.style.backgroundSize=c.cols*100+'% '+c.rows*100+'%';show(a,0)})))
   .then(()=>{ready=true;sync()},()=>{failed=true;cast.classList.add('hero-failed');sync()})}
 function sync(){const on=doc.classList.contains('ai-art')&&!failed;
   if(on&&!ready&&document.readyState==='complete')load();
   const next=!on||!ready?'off':(!page.classList.contains('current')||document.hidden)?'paused':(perf.on||reduce())?'static':'live';
   if(next===mode)return;mode=next;
   keys.forEach(k=>endReaction(actors[k]));
   intro.classList.toggle('hero-live',mode!=='off');
   if(mode==='live'){startLoop();tick()}
   else if(mode==='paused'){loop.forEach(x=>x.pause());clearTimeout(timer);timer=0}
   else{stopLoop();keys.forEach(k=>show(actors[k],0))}}
 const watch=new MutationObserver(sync);watch.observe(page,{attributes:true,attributeFilter:['class']});watch.observe(doc,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);
 const mq=matchMedia('(prefers-reduced-motion: reduce)');if(mq.addEventListener)mq.addEventListener('change',sync);else if(mq.addListener)mq.addListener(sync);
 window.addEventListener('load',()=>setTimeout(sync,400));
 // seek(ms): jump the loop to a moment (tests and screenshots only).
 function seek(ms){loop.forEach(x=>{x.currentTime=ms});tick()}
 return {sync,seek,get state(){return {mode,ready,failed,clock:Math.round(clock()),poses:keys.map(k=>actors[k].pose),loops:loop.length,
   running:loop.filter(x=>x.playState==='running').length,reacting:keys.filter(k=>actors[k].react).length,timer:!!timer}}};
})();
window.heroScene=heroScene;
"""

edits = [
    (OLD_STAGE, NEW_STAGE),
    (OLD_CAST, NEW_CAST),
    ('</style>', CSS + '</style>'),
    ('window.aiCharacters=aiCharacters;\n', 'window.aiCharacters=aiCharacters;\n' + JS.lstrip('\n')),
]
for old, new in edits:
    n = s.count(old)
    if n != 1:
        sys.exit(f'target found {n} times, nothing written: {old[:80]!r}')
for old, new in edits:
    s = s.replace(old, new)
open(P, 'w', encoding='utf-8').write(s)
print('patched', P)
