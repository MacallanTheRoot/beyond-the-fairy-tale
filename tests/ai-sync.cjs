// Measures whether the Studio wolf WebP is painted in step with the rig timeline (house, gusts, outcome).
// node tests/ai-sync.cjs <url> <outdir> [--net slow] [--cpu N] [--runs straw,straw,bricks] [--lowperf]
// Method: a test-only 8x8 patch is recoloured every rAF with the rig clock (R=t>>8, G=t&255). DevTools screencast
// captures composited frames, so each capture holds BOTH the painted WebP frame and the rig time of that paint.
// tests/ai-sync-analyse.py then matches the wolf region against every WebP frame composited on the real background.
'use strict';
const path=require('path'),fs=require('fs');const G=require('child_process').execSync('npm root -g').toString().trim();
const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const argv=process.argv.slice(2),opt=(k,d)=>argv.includes(k)?argv[argv.indexOf(k)+1]:d;
let url=argv[0];const out=argv[1],net=opt('--net','none'),cpu=Number(opt('--cpu','1')),runs=opt('--runs','straw,straw,bricks,bricks,sticks').split(',');
if(argv.includes('--lowperf'))url+=(url.includes('?')?'&':'?')+'lowperf=1';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw.chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();
  const cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable');
  if(net==='slow')await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.5e6/8,uploadThroughput:0.5e6/8});
  if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  const t0=Date.now();await p.goto(url,{waitUntil:'load'});const loadMs=Date.now()-t0;
  await p.evaluate(()=>{go(2);const d=document.createElement('div');d.id='__clk';d.style.cssText='position:fixed;left:0;top:0;width:8px;height:8px;z-index:99999;background:#0000ff';document.body.appendChild(d);
    (function f(){const a=wolfRig.anims[0],t=a&&a.playState!=='idle'?Math.max(0,Math.min(65535,Math.round(a.currentTime))):-1;d.style.background=t<0?'rgb(0,0,255)':`rgb(${t>>8},${t&255},77)`;requestAnimationFrame(f)})();});
  await p.waitForTimeout(800);
  const meta=[];let frameNo=0,recording=null;
  cdp.on('Page.screencastFrame',async e=>{cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
    if(recording){const n=`${recording}-${String(frameNo++).padStart(4,'0')}.png`;fs.writeFileSync(path.join(out,n),Buffer.from(e.data,'base64'));meta.push({run:recording,file:n,ts:e.metadata.timestamp});}});
  await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1,maxWidth:1280,maxHeight:720});
  const info=[];
  for(const [i,mat] of runs.entries()){
    const sc={straw:'emergency',sticks:'limited',bricks:'plenty'}[mat];
    await p.evaluate(([s,m])=>{setScenario(s);setMaterial(m)},[sc,mat]);await p.waitForTimeout(1400);
    const id=`r${i}-${mat}`;
    // background reference: stage with the wolf actor hidden
    const rect=await p.evaluate(()=>{const w=document.getElementById('aiWolf');w.style.visibility='hidden';const r=w.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});
    await p.waitForTimeout(120);await p.screenshot({path:path.join(out,id+'-bg.png')});
    await p.evaluate(()=>{document.getElementById('aiWolf').style.visibility=''});await p.waitForTimeout(120);
    frameNo=0;recording=id;const tc=Date.now();
    await p.evaluate(()=>document.getElementById('wolfBtn').click());
    await p.waitForFunction(()=>/HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent),null,{timeout:30000});
    const outcomeMs=Date.now()-tc;await p.waitForTimeout(1600);recording=null;
    info.push({id,mat,rect,outcomeMs,src:await p.evaluate(()=>document.getElementById('aiWolf').src.split('/').pop())});
  }
  await cdp.send('Page.stopScreencast');
  fs.writeFileSync(path.join(out,'meta.json'),JSON.stringify({url,net,cpu,loadMs,errs,info,frames:meta},null,1));
  console.log('captured',meta.length,'frames; errors',errs.length);await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
