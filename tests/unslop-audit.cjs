// Automated part of the unslop checklist: node tests/unslop-audit.cjs <html-or-url>
// Scans visible elements outside the illustrated scene (stage, title illustration) on every chapter.
const path=require('path');const G=require('child_process').execSync('npm root -g').toString().trim();const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const arg=process.argv[2],URL=/^https?:/.test(arg)?arg:'file://'+path.resolve(arg);
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto(URL+(URL.includes('?')?'&':'?')+'art=studio&lowperf=0');await p.waitForTimeout(600);const found={};
const pageCount=await p.evaluate(()=>pages.length);
for(let i=0;i<pageCount;i++){await p.evaluate(n=>go(n),i);await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const out=[];const scene=e=>e.closest('.gameview,.visual-stage,.ai-intro,#introScene,svg');
  for(const e of document.querySelectorAll('body *')){if(!e.getClientRects().length||scene(e))continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')continue;
   const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const id=(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')||e.tagName.toLowerCase();
   if(own&&c.textTransform==='uppercase')out.push(['uppercase',id]);
   const ls=parseFloat(c.letterSpacing)/parseFloat(c.fontSize);if(own&&ls>0.03)out.push(['wide tracking',id]);
   if(own&&parseInt(c.fontWeight)>600&&!/^H[1-6]$/.test(e.tagName))out.push(['weight '+c.fontWeight,id]);
   if(/gradient/.test(c.backgroundImage))out.push(['gradient',id]);
   if(c.boxShadow!=='none'){const cols=(c.boxShadow.match(/rgba?\([^)]+\)/g)||[]).map(v=>v.match(/[\d.]+/g).map(Number));if(cols.some(([r,g,b])=>Math.max(r,g,b)-Math.min(r,g,b)>24))out.push(['coloured shadow/glow '+c.boxShadow.slice(0,40),id]);} // unslop allows small neutral shadows on light surfaces
   if(parseFloat(c.borderTopLeftRadius)>=40&&e.getBoundingClientRect().height<60&&!/dot/.test(id))out.push(['pill radius',id]);
   for(const a of e.getAnimations())if(a.effect&&a.effect.getTiming().iterations===Infinity)out.push(['looping animation',id]);}
  return out});
 for(const [k,id] of r){(found[k]=found[k]||new Set()).add(id)}}
for(const [k,v] of Object.entries(found))console.log(k.padEnd(28),[...v].slice(0,12).join('  '));
if(!Object.keys(found).length)console.log('no remaining signs outside the scene');await b.close()})();
