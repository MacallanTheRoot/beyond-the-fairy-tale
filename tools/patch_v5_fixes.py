# V5.1 fixes: authored per-frame atlas timing, robust atlas loading, consistent Skip result, pig escape,
# master/atlas framing (no pop in Low Performance), 1:1 canvas, no optional chaining. Exact-match patching.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:110]}')
    s=s.replace(old,new)
# --- 1:1 canvas (cells are 256 px): one resample instead of two
rep('<canvas id="aiWolfCanvas" class="ai-actor ai-wolf ai-canvas" width="280" height="280">','<canvas id="aiWolfCanvas" class="ai-actor ai-wolf ai-canvas" width="256" height="256">')
rep('<canvas id="aiPigCanvas" class="ai-actor ai-pig ai-canvas" width="280" height="280">','<canvas id="aiPigCanvas" class="ai-actor ai-pig ai-canvas" width="256" height="256">')
# --- wolf master framed like the atlas frames (pig framing is applied in JS because the pig's transform is animated)
rep('html.lowperf .ai-actors canvas{filter:none!important}',
    'html.lowperf .ai-actors canvas{filter:none!important}\n'
    '/* V5.1: the 512 px master is framed exactly like atlas frame 0 (same height and foot line), so swapping still pose <-> animation does not pop. */\n'
    '#aiWolf[data-file="wolf-master.webp"]{transform:translate(0.7%,-4.5%) scale(.947);transform-origin:50% 100%}')
# --- manifest with authored frame starts (from assets/ai/original_v4_clips ANMF durations)
rep("""  'wolf-house-falls':{cols:7,count:42},'wolf-house-stands':{cols:8,count:44},
  'straw-building':{cols:4,count:8},'sticks-building':{cols:4,count:8},'bricks-building':{cols:4,count:8}
 };""",
"""  // starts[] = authored frame start times (ms) taken from the original animated WebPs, so the huff (1250), puff (2600)
  // and reaction (2950) poses land on the same beats as the house/gust timeline. keys[] are always drawn on time.
  'wolf-house-falls':{cols:7,count:42,duration:4300,keys:[1,9,17,20,28,36],starts:[0,450,525,600,675,750,825,900,975,1250,1281,1312,1343,1374,1405,1436,1467,1500,1600,1700,1800,1868,1936,2004,2072,2140,2208,2276,2600,2643,2686,2729,2772,2815,2858,2901,2950,3175,3400,3625,3850,4075]},
  'wolf-house-stands':{cols:8,count:44,duration:4300,keys:[1,9,17,20,28,36],starts:[0,450,525,600,675,750,825,900,975,1250,1281,1312,1343,1374,1405,1436,1467,1500,1600,1700,1800,1868,1936,2004,2072,2140,2208,2276,2600,2643,2686,2729,2772,2815,2858,2901,2950,3118,3286,3454,3622,3790,3958,4126]},
  'straw-building':{cols:4,count:8,duration:1120,keys:[],starts:[0,140,280,420,560,700,840,980]},
  'sticks-building':{cols:4,count:8,duration:1120,keys:[],starts:[0,140,280,420,560,700,840,980]},
  'bricks-building':{cols:4,count:8,duration:1120,keys:[],starts:[0,140,280,420,560,700,840,980]}
 };
 // Pig masters framed like their build-atlas frame 0: [dx%, dy%, scale]. The pig art faces right, so it is mirrored.
 const PIGFRAME={straw:[4.1,-3.7,.95],sticks:[2.6,-1.0,.978],bricks:[4.6,-1.0,.972]};
 const pigT=(x,y,k)=>{const f=PIGFRAME[mat]||[0,0,1];return `translate(${x}px,${y}px) scaleX(${k}) translate(${f[0]}%,${f[1]}%) scale(${f[2]})`};""")
rep("function poseReset(){w.style.transform='';p.style.transform='scaleX(-1)';p.style.opacity='1';hideCanvas(wc);hideCanvas(pc)}",
    "function poseReset(){w.style.transform='';p.style.transform=pigT(0,0,-1);p.style.opacity='1';hideCanvas(wc);hideCanvas(pc)}")
# --- loading: no failure timer from download start, no cached failures, decoded off the main thread before first draw
i=s.index(' function loadAtlas(name){');j=s.index(' function frame(name,img,canvas,n){')
s=s[:i]+""" function loadAtlas(name){if(cache.has(name))return cache.get(name);
  const promise=new Promise(resolve=>{const im=new Image();
   im.onload=()=>{const ok=()=>resolve(im);if(im.decode)im.decode().then(ok,ok);else ok()};
   im.onerror=()=>{cache.delete(name);resolve(null)};
   im.src=base+name+'-atlas.webp';
  });cache.set(name,promise);return promise;}
 const within=(promise,ms)=>Promise.race([promise,new Promise(r=>setTimeout(()=>r('timeout'),ms))]);
"""+s[j:]
rep("ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});","ctx=canvas.getContext('2d',{alpha:true});")
rep("const cell=256,x=(n%c.cols)*cell,y=Math.floor(n/c.cols)*cell;\n  ctx.clearRect(0,0,280,280);ctx.drawImage(img,x,y,cell,cell,0,0,280,280);",
    "const cell=256,x=(n%c.cols)*cell,y=Math.floor(n/c.cols)*cell;\n  ctx.clearRect(0,0,cell,cell);ctx.drawImage(img,x,y,cell,cell,0,0,cell,cell);")
# --- playback: frame chosen from authored start times; capped redraw rate, but key poses are never skipped
i=s.index(' function play(name,img,canvas,duration,loop){');j=s.index(' function preload(){')
s=s[:i]+""" function play(name,img,canvas){const config=manifest[name],my=token,starts=config.starts,duration=config.duration;
   const baseImg=canvas===wc?w:p;baseImg.style.visibility='hidden';canvas.style.display='block';
   let prev=0,lastTime=0;const start=performance.now(),fps=perf.on?LOWPERF_FPS:12;
   function step(now){if(my!==token||!studio()){hideCanvas(canvas);tasks.delete(canvas);return}
    const elapsed=now-start;let n=prev;while(n+1<config.count&&starts[n+1]<=elapsed)n++;
    // Late frames are skipped (story time follows the wall clock); the redraw rate is capped, but a key pose
    // (inhale, huff, recover, second inhale, puff, reaction) is always drawn the moment it is reached.
    const key=config.keys.some(k=>k>prev&&k<=n);
    if(n!==prev&&(key||now-lastTime>=1000/fps||n===config.count-1)){frame(name,img,canvas,n);lastTime=now}
    prev=n;
    if(elapsed>=duration){if(n!==config.count-1)frame(name,img,canvas,config.count-1);tasks.delete(canvas);return}
    tasks.set(canvas,requestAnimationFrame(step));
   }
   frame(name,img,canvas,0);lastTime=start;tasks.set(canvas,requestAnimationFrame(step));
 }
"""+s[j:]
# --- preload: one atlas at a time, attack atlases first (parallel downloads slow the one that is needed)
rep("const fn=()=>{loadAtlas(mat+'-building');loadAtlas('wolf-house-stands');loadAtlas('wolf-house-falls')};",
    "const order=['wolf-house-falls','wolf-house-stands',mat+'-building','straw-building','sticks-building','bricks-building'];\n  const fn=()=>order.reduce((chain,n)=>chain.then(()=>studio()?loadAtlas(n):null),Promise.resolve());")
# --- build clip: play only if the atlas is ready promptly (a build that starts seconds after the click would look broken)
rep("const t=token,name=m+'-building';loadAtlas(name).then(img=>{\n     if(token!==t||!studio()||!img)return;\n     play(name,img,pc,1200,false);later(()=>hideCanvas(pc),1200);",
    "const t=token,name=m+'-building';within(loadAtlas(name),600).then(img=>{\n     if(token!==t||!studio()||!img||img==='timeout')return;\n     play(name,img,pc);later(()=>hideCanvas(pc),1120);")
# --- end states identical for natural end, Skip and reduced motion: wolf end pose; on a fall the pig has escaped (as in Classic)
rep("function finish(safe){clear();active=false;poseReset();reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');\n  if(!safe)p.style.opacity='0.25';\n }",
    "function finish(safe){clear();active=false;poseReset();reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');\n  if(!safe)p.style.transform=pigT(165,0,1);\n }")
rep("""  const img=await loadAtlas(name);
  if(my!==token||!studio())return;
  if(!img){
    // Keep the interactive teaching experience alive even if an optional atlas is missing.
    onFail('The Studio frame atlas could not load; switched to Classic drawing.');return;
  }
  play(name,img,wc,4300,false);""",
"""  const img=await within(loadAtlas(name),8000);
  if(my!==token||!studio())return;
  if(!img||img==='timeout'){
    // Keep the interactive teaching experience alive even if an atlas is missing or the network is very slow.
    onFail(img==='timeout'?'The Studio animation did not load in time; switched to Classic drawings for this visit.':'The Studio frame atlas could not load; switched to Classic drawings.');return;
  }
  play(name,img,wc);
  // The pig reacts on the reaction beat: hops when the house stands, escapes (as in Classic) when it falls.
  later(()=>{if(my!==token)return;p.animate(safe?[{transform:pigT(0,0,-1)},{transform:pigT(0,-13,-1)},{transform:pigT(0,0,-1)}]:[{transform:pigT(0,0,-1)},{transform:pigT(0,0,1)},{transform:pigT(165,0,1)}],
    safe?{duration:380,iterations:2}:{duration:1000,fill:'forwards',easing:'ease-in'})},wolfRig.beats.react);""")
# --- old smart-board engines: optional chaining is a syntax error before Chromium 80 and would stop the whole page script
rep("if(e.target?.id==='aiWolf')","if(e.target&&e.target.id==='aiWolf')")
# --- Skip shows exactly the same educational result text as a full run
rep("""     const message=safe?'The brick house stands! In this familiar storytelling model, strong construction prevents the wolf from blowing it down.':'The house falls! But notice: choosing weaker material does not automatically prove the builder was lazy.';
     out.innerHTML=(safe?'<span class="mint">HOUSE STANDS.</span> ':'<span class="red">HOUSE FALLS.</span> ')+'<span>'+message+'</span>';""",
"""     out.innerHTML=outcomeHTML(safe);""")
rep("""out.innerHTML=safe?'<span class="mint">HOUSE STANDS.</span> <span>The brick house resists the wolf. Was it skill, luck, or access to better resources?</span>':'<span class="red">HOUSE FALLS.</span> <span>The weaker house falls, but the builder’s motives remain open to interpretation.</span>';""",
    "out.innerHTML=outcomeHTML(safe);")
rep("function skipTest(){","""// One source for the result text, whether the animation plays out or is skipped (original wording).
function outcomeHTML(safe){const message=safe?'The brick house stands! In this familiar storytelling model, strong construction prevents the wolf from blowing it down.':'The house falls! But notice: choosing weaker material does not automatically prove the builder was lazy.';
 return (safe?'<span class="mint">HOUSE STANDS.</span> ':'<span class="red">HOUSE FALLS.</span> ')+'<span>'+message+'</span>'}
function skipTest(){""")
rep("let mat='bricks',token=0,active=false,preloaded=false,failed=false;","let mat='bricks',token=0,active=false,preloaded=false,failed=false;const LOWPERF_FPS=8;")
open(f,'w',encoding='utf-8').write(s)
print('V5.1 patch ok',len(s.encode()))
