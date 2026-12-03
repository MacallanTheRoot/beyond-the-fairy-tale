# Round 3: fixes to the AI Studio integration (sync gate, preload, pig reset, lazy assets, hidden-rig cost, layout).
import sys,re
f='/home/macallan/Downloads/sunumsitesi/The_Three_Little_Pigs_AI_Studio.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:100]}')
    s=s.replace(old,new)
# --- CSS: hidden classic art must not keep animating; layout at 951-1180 and <=650 px
rep('.ai-art #wolfRig,.ai-art #pigRig{visibility:hidden}','.ai-art #wolfRig,.ai-art #pigRig{display:none}')
rep('.ai-art #introScene{visibility:hidden}','.ai-art #introScene{display:none}')
rep('.ai-art .gameview .house{left:39%;scale:.78}','.ai-art .gameview .house{left:29%;scale:.7}')
rep('@media(prefers-reduced-motion:reduce){.ai-intro img{animation:none!important}}',
    '@media(min-width:951px) and (max-width:1180px){.ai-art .gameview .house{left:41%}.ai-actor.ai-pig{width:120px;height:120px;right:-6px}}\n'
    '@media(prefers-reduced-motion:reduce){.ai-intro img{animation:none!important}}')
# --- markup: no AI download until Studio is active (Classic stays a one-request page)
for cls,file in (('hero-wolf','wolf-master'),('hero-pig1','straw-master'),('hero-pig2','sticks-master'),('hero-pig3','bricks-master')):
    rep(f'<img class="{cls}" loading="eager" src="assets/ai/{file}.webp" alt="">',f'<img class="{cls}" data-src="assets/ai/{file}.webp" alt="">')
rep('<img id="aiWolf" class="ai-actor ai-wolf" alt="" decoding="async" src="assets/ai/wolf-master.webp">','<img id="aiWolf" class="ai-actor ai-wolf" alt="" decoding="async">')
rep('<img id="aiPig" class="ai-actor ai-pig" alt="" decoding="async" src="assets/ai/bricks-master.webp">','<img id="aiPig" class="ai-actor ai-pig" alt="" decoding="async">')
# --- controller
i=s.index('/* === AI ART CHARACTER CONTROLLER === */');j=s.index('/* === end AI ART CHARACTER CONTROLLER === */')
s=s[:i]+r"""/* === AI ART CHARACTER CONTROLLER === */
const aiCharacters=(()=>{
 const doc=document.documentElement,btn=document.getElementById('artToggle'),base='assets/ai/',CLIPS=['wolf-house-falls','wolf-house-stands','straw-building','sticks-building','bricks-building'];
 let w=document.getElementById('aiWolf');const p=document.getElementById('aiPig');
 let mat='bricks',token=0,timers=[],active=false,preloaded=null,failed=false;
 const qs=new URLSearchParams(location.search),forced=qs.get('art');
 const studio=()=>doc.classList.contains('ai-art');
 function clear(){timers.forEach(clearTimeout);timers=[];token++;p.getAnimations().forEach(a=>a.cancel())}
 function later(fn,time){const t=token;timers.push(setTimeout(()=>{if(token===t)fn()},time))}
 // Images only get a src while Studio is on, so Classic mode never downloads AI art.
 function reload(node,file){if(!node)return;node.dataset.file=file;if(studio()&&node.getAttribute('src')!==base+file)node.src=base+file}
 function showPig(build){reload(p,mat+'-'+(build?'building':'master')+'.webp')}
 // Animated WebP ignores CSS reduced-motion rules, so a still pose is chosen explicitly.
 function idleWolf(){reload(w,perf.on||matchMedia('(prefers-reduced-motion: reduce)').matches?'wolf-master.webp':'wolf-idle.webp')}
 function poseReset(){w.style.transform='';p.style.transform='scaleX(-1)'}
 function reset(){clear();active=false;poseReset();idleWolf();showPig(false)}
 function refresh(){if(!active)idleWolf()}
 // Download the action clips in the background once the page has settled (Studio only), so the first
 // "Let the wolf blow!" over a slow network does not wait for a 650 kB file.
 // One at a time (attack clips first). Each preload image is released after loading: the bytes stay in the HTTP cache, but no
 // lingering reference keeps Chromium's shared animation state alive, which would stop the next <img> restarting at frame 0.
 function preload(){if(preloaded||!studio())return;preloaded=true;let i=0;(function next(){if(i>=CLIPS.length)return;const im=new Image(),done=()=>{im.onload=im.onerror=null;im.removeAttribute('src');next()};im.onload=im.onerror=done;im.src=base+CLIPS[i++]+'.webp'})()}
 function choose(m,animate){mat=m;clear();active=false;poseReset();idleWolf();showPig(false);
   if(animate&&navReady&&studio()&&!perf.on&&!matchMedia('(prefers-reduced-motion: reduce)').matches){showPig(true);later(()=>showPig(false),1120)}}
 // Returns a promise that resolves when the action may start. In Studio the wolf clip is decoded first,
 // so the house/gust timeline and the WebP start on the same frame (capped at 2.5 s on very slow links).
 function attack(safe,reduce){clear();active=true;poseReset();showPig(false);
   if(!studio())return Promise.resolve();
   if(reduce){reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');return Promise.resolve()}
   const file=safe?'wolf-house-stands.webp':'wolf-house-falls.webp',fresh=w.cloneNode(false),t=token;
   fresh.dataset.file=file;fresh.src=base+file;
   const ready=fresh.decode?fresh.decode().catch(()=>{}):new Promise(r=>{fresh.onload=fresh.onerror=r});
   let done=false;const slow=setTimeout(()=>{if(!done)document.getElementById('outcome').textContent='Getting the wolf ready…'},400);
   return Promise.race([ready.then(()=>'ok'),new Promise(r=>setTimeout(()=>r('timeout'),6000))]).then(res=>{done=true;clearTimeout(slow);
     if(res==='timeout'){onFail('The Studio animation did not load in time; using Classic drawings for this visit.');return}
     document.getElementById('outcome').textContent='The wolf is huffing and puffing…';
     if(t!==token||!studio())return;
     w.parentNode.replaceChild(fresh,w);w=fresh;
     later(()=>{if(safe){p.animate([{transform:'scaleX(-1) translateY(0px)'},{transform:'scaleX(-1) translateY(-13px)'},{transform:'scaleX(-1) translateY(0px)'}],{duration:380,iterations:2})}
       else{p.animate([{transform:'scaleX(-1) translateX(0px)'},{transform:'scaleX(1) translateX(0px)'},{transform:'scaleX(1) translateX(165px)'}],{duration:1000,fill:'forwards',easing:'ease-in'})}},wolfRig.beats.react);
     later(()=>{reload(w,safe?'wolf-exhausted-end.webp':'wolf-victory-end.webp');active=false},4250)});
 }
 function setArt(on,save){on=!!on&&!failed;doc.classList.toggle('ai-art',on);btn.setAttribute('aria-pressed',String(on));btn.textContent='Art: '+(on?'STUDIO':'CLASSIC');
   if(on)document.querySelectorAll('.ai-intro img[data-src]').forEach(im=>{if(!im.getAttribute('src'))im.src=im.dataset.src});
   reset();if(on&&document.readyState==='complete')setTimeout(preload,800);
   if(save){try{localStorage.setItem('bft-art',on?'1':'0')}catch(e){}}}
 // If an image cannot be shown (e.g. a browser without WebP), fall back to the Classic drawings for this visit.
 function onFail(msg){if(failed)return;failed=true;setArt(false,false);btn.title=typeof msg==='string'?msg:'Studio artwork could not be displayed in this browser; using Classic drawings.'}
 document.querySelectorAll('.ai-intro img,#aiPig').forEach(im=>im.addEventListener('error',onFail));
 document.getElementById('gameview').addEventListener('error',e=>{if(e.target&&e.target.id==='aiWolf')onFail()},true);
 window.addEventListener('load',()=>setTimeout(preload,1500));
 let use=true;if(forced==='classic'||forced==='studio')use=forced==='studio';else{try{const stored=localStorage.getItem('bft-art');if(stored!==null)use=stored==='1'}catch(e){}}
 setArt(use,false);btn.addEventListener('click',()=>{if(testInProgress)return;setArt(!studio(),true)});
 return {choose,attack,reset,refresh,get state(){return {studio:studio(),active,failed,preloaded:!!preloaded,mat}}};
})();
window.aiCharacters=aiCharacters;
"""+s[j:]
# --- blow(): the visual timeline and the outcome timer start only when the Studio clip is ready
rep("const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;wolfRig.play(safe,reduce,perf.on);aiCharacters.attack(safe,reduce);document.getElementById('wolfBtn').disabled=true;document.getElementById('outcome').textContent='The wolf is huffing and puffing…';setTimeout(()=>{",
    "const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;document.getElementById('wolfBtn').disabled=true;document.getElementById('outcome').textContent='The wolf is huffing and puffing…';aiCharacters.attack(safe,reduce).then(()=>{wolfRig.play(safe,reduce,perf.on);setTimeout(()=>{")
rep("document.getElementById('wolfBtn').textContent='↺ Run the test again';},reduce?250:wolfRig.OUTCOME)}",
    "document.getElementById('wolfBtn').textContent='↺ Run the test again';},reduce?250:wolfRig.OUTCOME)})}")
open(f,'w',encoding='utf-8').write(s)
print('round 3 studio patch ok',len(s.encode()))
