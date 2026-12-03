# V7 vertical slice: walk-on, startled pig, camera push, brick-house resistance -> exhausted -> anger -> panic exit ->
# pig celebration, house construction reveal. All clips from our own wolf GIFs (characters-ai/wolf), one cancel path.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:110]}')
    s=s.replace(old,new)
# 1. manifest
rep("  'bricks-building':{cols:4,count:8,duration:1120,keys:[],starts:[0,140,280,420,560,700,840,980]}\n };",
"""  'bricks-building':{cols:4,count:8,duration:1120,keys:[],starts:[0,140,280,420,560,700,840,980]},
  // V7: unused clips from characters-ai/wolf (walking cycle, panicked running, anger escalation), re-framed to the same feet line
  'wolf-walk':{cols:8,count:8,duration:960,keys:[],starts:[0,120,240,360,480,600,720,840]},
  'wolf-run':{cols:6,count:6,duration:600,keys:[],starts:[0,100,200,300,400,500]},
  'wolf-anger':{cols:6,count:6,duration:1080,keys:[],starts:[0,180,360,540,720,900]}
 };""")
# 2. play(): optional loop; house-clock lock only for the attack
i=s.index(' function play(name,img,canvas){');j=s.index(' function preload(){')
s=s[:i]+""" function play(name,img,canvas,opt){opt=opt||{};const config=manifest[name],my=token,starts=config.starts,duration=config.duration,count=config.count;
   const baseImg=canvas===wc?w:p;baseImg.style.visibility='hidden';canvas.style.display='block';
   let prev=0,lastTime=0;const start=performance.now(),fps=perf.on?LOWPERF_FPS:12;
   // The attack follows the house/gust timeline's own clock (one shared clock); other clips use the wall clock.
   const rigClock=()=>{if(!opt.rig)return null;const a=wolfRig.anims[0];return a&&a.playState!=='idle'&&a.playState!=='finished'&&a.currentTime!=null?a.currentTime:null};
   function step(now){if(my!==token||!studio()){hideCanvas(canvas);tasks.delete(canvas);return}
    const rc=rigClock(),elapsed=rc!==null?rc:(opt.rig&&now-start<250?0:now-start),local=opt.loop?elapsed%duration:elapsed;
    let n=0;while(n+1<count&&starts[n+1]<=local)n++;
    // Late frames are skipped (story time follows the clock); the redraw rate is capped, but key poses are drawn on time.
    const key=!opt.loop&&config.keys.some(k=>k>prev&&k<=n);
    if(n!==prev&&(key||now-lastTime>=1000/fps||(!opt.loop&&n===count-1))){frame(name,img,canvas,n);lastTime=now}
    prev=n;
    if(!opt.loop&&elapsed>=duration){if(n!==count-1)frame(name,img,canvas,count-1);tasks.delete(canvas);return}
    tasks.set(canvas,requestAnimationFrame(step));
   }
   frame(name,img,canvas,0);lastTime=start;tasks.set(canvas,requestAnimationFrame(step));
 }
 // V7 acting helpers. Every helper checks the token, so Skip / chapter change / replay / art toggle cancel them cleanly.
 const gv=document.getElementById('gameview'),house=document.getElementById('house');let wolfGone=false;
 const showy=()=>studio()&&!reduce()&&!perf.on;
 function pigNudge(dx,ms){p.animate([{transform:pigT(0,0,-1)},{transform:pigT(dx,1,-1)},{transform:pigT(0,0,-1)}],{duration:ms,easing:'cubic-bezier(0.22,1,0.36,1)'})}
 function walkOn(){if(!showy())return;const my=token;
   within(loadAtlas('wolf-walk'),600).then(img=>{if(my!==token||!img||img==='timeout'||!studio())return;
     play('wolf-walk',img,wc,{loop:true});
     wc.animate([{transform:'translateX(-120%)'},{transform:'translateX(0)'}],{duration:1500,easing:'cubic-bezier(0.22,1,0.36,1)'});
     later(()=>hideCanvas(wc),1500)})}
 function houseReveal(){if(!showy()||!house)return;
   house.animate([{clipPath:'inset(100% -40px 0 -40px)'},{clipPath:'inset(-80px -40px 0 -40px)'}],{duration:1120,easing:'steps(8,end)'})}
 function camera(){if(!showy())return;
   gv.animate([{scale:'1'},{scale:'1.035',offset:.84},{scale:'1'}],{duration:950,easing:'ease-in-out',id:'v7-camera'})}
 function brickExit(my){
   // House resisted: hold the exhausted pose, a comic anger stomp, then a mirrored panic run off-stage; the pig celebrates.
   later(()=>{within(loadAtlas('wolf-anger'),400).then(img=>{if(my!==token||!img||img==='timeout')return;active=true;play('wolf-anger',img,wc)})},700);
   later(()=>{within(loadAtlas('wolf-run'),400).then(img=>{if(my!==token||!img||img==='timeout')return;
     play('wolf-run',img,wc,{loop:true});
     wc.animate([{transform:'scaleX(-1) translateX(0)'},{transform:'scaleX(-1) translateX(135%)'}],{duration:900,easing:'cubic-bezier(0.5,0,0.75,0)',fill:'forwards'})})},1780);
   later(()=>{wolfGone=true;active=false;w.style.visibility='hidden';wc.style.display='none';
     p.animate([{transform:pigT(0,0,-1)},{transform:pigT(0,-14,-1)},{transform:pigT(0,0,-1)}],{duration:340,iterations:3,easing:'ease-out'})},2700)}
"""+s[j:]
# 3. clear(): cancel every V7 animation too
rep("function clear(){++token;timers.splice(0).forEach(clearTimeout);tasks.forEach(id=>cancelAnimationFrame(id));tasks.clear();p.getAnimations().forEach(a=>a.cancel());hideCanvas(wc);hideCanvas(pc)}",
    "function clear(){++token;timers.splice(0).forEach(clearTimeout);tasks.forEach(id=>cancelAnimationFrame(id));tasks.clear();[p,w,wc,pc].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));"
    "const hv=document.getElementById('house');if(hv)hv.getAnimations().filter(a=>a.effect&&a.effect.getKeyframes().some(k=>k.clipPath)).forEach(a=>a.cancel());"
    "const g=document.getElementById('gameview');if(g)g.getAnimations().filter(a=>a.id==='v7-camera').forEach(a=>a.cancel());hideCanvas(wc);hideCanvas(pc)}")
rep("function poseReset(){w.style.transform='';p.style.transform=pigT(0,0,-1);p.style.opacity='1';hideCanvas(wc);hideCanvas(pc)}",
    "function poseReset(){w.style.transform='';w.style.visibility='';wc.style.transform='';p.style.transform=pigT(0,0,-1);p.style.opacity='1';hideCanvas(wc);hideCanvas(pc)}")
# 4. choose(): wolf walks back on after an exit; house is built with the pig's build clip
rep("function choose(m,animate){mat=m;reset();if(!animate||!studio()||reduce())return;",
    "function choose(m,animate){const returning=wolfGone;wolfGone=false;mat=m;reset();if(returning)walkOn();if(!animate||!studio()||reduce())return;if(navReady)houseReveal();")
# 5. attack(): shared clock, startled pig, camera, brick exit
rep("  play(name,img,wc);\n  // The pig reacts",
    "  wolfGone=false;play(name,img,wc,{rig:true});\n  later(()=>{if(my===token)pigNudge(7,320)},wolfRig.beats.huff1+20);\n  later(()=>{if(my===token)camera()},wolfRig.beats.in2);\n  later(()=>{if(my===token)pigNudge(12,360)},wolfRig.beats.puff+20);\n  // The pig reacts")
rep("  later(()=>{if(my!==token)return;hideCanvas(wc);reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');active=false},4300);",
    "  later(()=>{if(my!==token)return;hideCanvas(wc);reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');active=false;if(safe)brickExit(my)},4300);")
rep("function finish(safe){clear();active=false;poseReset();","function finish(safe){clear();active=false;wolfGone=false;poseReset();")
# 6. entering the house game: the wolf walks on
rep("return {choose,attack,reset,refresh,finish,warm,get state(){return {studio:studio(),active,failed,preloaded,mat,atlases:[...cache.keys()]}}};",
    "function enter(){if(active)return;clear();poseReset();idleWolf();walkOn()}\n return {choose,attack,reset,refresh,finish,warm,enter,get state(){return {studio:studio(),active,failed,preloaded,mat,wolfGone,atlases:[...cache.keys()]}}};")
rep("function go(n){if(n<0||n>=pages.length)return;document.body.dataset.ch=String(n);if(n===2&&window.aiCharacters)aiCharacters.warm();",
    "function go(n){if(n<0||n>=pages.length)return;document.body.dataset.ch=String(n);if(n===2&&window.aiCharacters){aiCharacters.warm();if(currentPage!==2&&!testInProgress&&navReady)aiCharacters.enter()}")
# warm the new clips with the rest
rep("function warm(){if(!studio())return;['wolf-house-falls','wolf-house-stands',mat+'-building']",
    "function warm(){if(!studio())return;['wolf-walk','wolf-house-falls','wolf-house-stands',mat+'-building','wolf-anger','wolf-run']")
rep("const order=['wolf-house-falls','wolf-house-stands',mat+'-building','straw-building','sticks-building','bricks-building'];",
    "const order=['wolf-house-falls','wolf-house-stands','wolf-walk',mat+'-building','wolf-anger','wolf-run','straw-building','sticks-building','bricks-building'];")
# camera pivots toward the wolf
rep('/* === end V7 STORYBOOK LAYER === */','#gameview{transform-origin:22% 82%}\n/* === end V7 STORYBOOK LAYER === */')
open(f,'w',encoding='utf-8').write(s)
print('V7 slice applied',len(s.encode()))
