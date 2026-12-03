// WCAG text-contrast audit: node tests/contrast-audit.cjs <html-or-url> [WxH]
// For every visible text node: colour vs the first opaque background up the tree (images/scenes are skipped).
// Fails below 4.5:1 (3:1 for large text: >=24px, or >=18.66px at weight >=600). Disabled controls are reported separately.
const path=require('path');const G=require('child_process').execSync('npm root -g').toString().trim();const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const arg=process.argv[2],vp=(process.argv[3]||'1280x720').split('x').map(Number),URL=/^https?:/.test(arg)?arg:'file://'+path.resolve(arg);
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:vp[0],height:vp[1]}});
await p.goto(URL+(URL.includes('?')?'&':'?')+'art=studio&lowperf=1');await p.waitForTimeout(600);
// every chapter: V7 adds chapter 6 (video) and 7 (thank you); older sources simply have fewer
const pageCount=await p.evaluate(()=>pages.length);
const states=[[0],[1,'reveal'],[2],[2,'run'],[3,'votes'],[4],[4,'answer'],[5],[6],[7]].filter(([n])=>n<pageCount);const bad=new Map();let checked=0;
for(const [n,st] of states){await p.evaluate(n=>go(n),n);await p.waitForTimeout(350);
 if(st==='reveal')await p.evaluate(()=>{toggleReveal('old');toggleReveal('new')});
 if(st==='run'){await p.click('#wolfBtn');await p.click('#skipBtn');await p.waitForTimeout(200)}
 if(st==='votes')await p.evaluate(()=>{vote(0);vote(1)});
 if(st==='answer'){await p.locator('.quiz-option').nth(0).click();await p.waitForTimeout(150)}
 const r=await p.evaluate(()=>{const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}};
  const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
  const bgOf=e=>{let stack=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'&&!/gradient/.test(s.backgroundImage))return null;const c=parse(s.backgroundColor);if(c&&c.a>0){stack.push(c);if(c.a>=.95)break}}
   let base={r:19,g:35,b:43};for(const c of stack.reverse()){base={r:c.r*c.a+base.r*(1-c.a),g:c.g*c.a+base.g*(1-c.a),b:c.b*c.a+base.b*(1-c.a)}}return base};
  const out=[];let n=0;const scene=e=>e.closest('.gameview,.visual-stage,svg,.sr-only');
  for(const e of document.querySelectorAll('body *')){if(scene(e)||!e.getClientRects().length)continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||parseFloat(s.opacity)<.05)continue;
   if(![...e.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()))continue;const fg=parse(s.color),bg=bgOf(e);if(!fg||!bg)continue;n++;
   let op=1;for(let q=e;q;q=q.parentElement)op*=parseFloat(getComputedStyle(q).opacity);const f={r:fg.r*fg.a*op+bg.r*(1-fg.a*op),g:fg.g*fg.a*op+bg.g*(1-fg.a*op),b:fg.b*fg.a*op+bg.b*(1-fg.a*op)};
   const L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const size=parseFloat(s.fontSize),large=size>=24||(size>=18.66&&parseInt(s.fontWeight)>=600);
   const dis=e.closest('button:disabled,[disabled]');if(ratio<(large?3:4.5))out.push({t:e.textContent.trim().slice(0,46),ratio:+ratio.toFixed(2),size,dis:!!dis,id:(e.id?'#'+e.id:'')+'.'+(e.className||e.tagName)})}
  return {n,out}});
 checked+=r.n;for(const x of r.out){const k=x.id+'|'+x.t;if(!bad.has(k))bad.set(k,{...x,ch:n})}}
const list=[...bad.values()];const real=list.filter(x=>!x.dis),dis=list.filter(x=>x.dis);
console.log(`checked ${checked} text elements in 8 states at ${vp.join('x')}: ${real.length} below WCAG AA, ${dis.length} more on disabled controls (exempt)`);
for(const x of real)console.log(`  ch${x.ch} ${String(x.ratio).padStart(5)}:1 ${x.size}px ${x.id.slice(0,40).padEnd(40)} "${x.t}"`);
for(const x of dis)console.log(`  (disabled) ch${x.ch} ${x.ratio}:1 "${x.t}"`);await b.close();process.exit(real.length?1:0)})();
