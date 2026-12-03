// Screenshot every section (+ key states) at the given viewports: node tests/sections.cjs <html-or-url> <outdir> [WxH ...]
const path=require('path');const G=require('child_process').execSync('npm root -g').toString().trim();const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const [arg,out,...vps]=process.argv.slice(2);const URL=/^https?:/.test(arg)?arg:'file://'+path.resolve(arg);require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await pw.chromium.launch();const errs=[];
for(const vp of (vps.length?vps:['1280x720'])){const [w,h]=vp.split('x').map(Number);const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(URL+(URL.includes('?')?'&':'?')+'art=studio&lowperf=0');await p.waitForTimeout(700);
 const pageCount=await p.evaluate(()=>pages.length);for(let i=0;i<pageCount;i++){await p.evaluate(n=>go(n),i);await p.waitForTimeout(650);await p.screenshot({path:`${out}/${vp}-p${i}.png`})}
 await p.evaluate(()=>{go(1);toggleReveal('old');toggleReveal('new')});await p.waitForTimeout(400);await p.screenshot({path:`${out}/${vp}-p1-revealed.png`});
 await p.evaluate(()=>{go(3);vote(0);vote(2);vote(2)});await p.waitForTimeout(400);await p.screenshot({path:`${out}/${vp}-p3-votes.png`});
 await p.evaluate(()=>go(4));await p.locator('.quiz-option').nth(1).click();await p.waitForTimeout(300);await p.screenshot({path:`${out}/${vp}-p4-answered.png`});
 await p.close();}
console.log('errors',errs);await b.close()})();
