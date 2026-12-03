// README screenshots from the current build at 1280x720: node tests/readme-shots.cjs <html-or-url> <outdir>
const path=require('path'),fs=require('fs');const G=require('child_process').execSync('npm root -g').toString().trim();const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const [arg,out]=process.argv.slice(2);const URL=/^https?:/.test(arg)?arg:'file://'+path.resolve(arg);fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(URL+'?art=studio&lowperf=0');await p.waitForTimeout(2600);
// V7 homepage scene: a fixed beat (pig 2 points at the wolf, pig 3 studies him) so the shot is reproducible.
await p.evaluate(()=>{if(window.heroScene)heroScene.seek(4600)});await p.waitForTimeout(150);
await p.screenshot({path:out+'/01-invitation.png'});
await p.evaluate(()=>{go(1);toggleReveal('old');toggleReveal('new')});await p.waitForTimeout(700);await p.screenshot({path:out+'/02-endings.png'});
await p.evaluate(()=>go(2));await p.waitForTimeout(2200);await p.click('[data-sc=plenty]');await p.click('[data-mat=bricks]');await p.waitForTimeout(1600);await p.screenshot({path:out+'/03-house-game.png'});
const clip=await p.evaluate(()=>{const r=document.getElementById('gameview').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}});
const t0=await p.evaluate(()=>{document.getElementById('wolfBtn').click();return performance.now()});const frames=[];
for(const [ms,label] of [[1340,'Huff'],[2700,'Puff: the house holds'],[4500,'Exhausted'],[5500,'Anger stomp'],[6450,'Panic run'],[7500,'The pig celebrates']]){
 await p.waitForFunction(([t0,ms])=>performance.now()-t0>=ms,[t0,ms]);const f=out+`/_seq-${ms}.png`;await p.screenshot({path:f,clip});frames.push([f,label]);}
await p.evaluate(()=>{go(3);vote(0);vote(1);vote(2);vote(2);vote(2)});await p.waitForTimeout(700);await p.screenshot({path:out+'/04-jury.png'});
await p.evaluate(()=>go(4));await p.waitForTimeout(500);for(let i=0;i<5;i++){await p.locator('.quiz-option').nth(1).click();await p.waitForTimeout(150);if(i<4)await p.click('#qNext');}
await p.waitForTimeout(400);await p.screenshot({path:out+'/05-quiz.png'});
await p.evaluate(()=>go(5));await p.waitForTimeout(700);await p.screenshot({path:out+'/07-conclusion.png'});
fs.writeFileSync(out+'/_seq.json',JSON.stringify(frames));console.log('errors',errs);await b.close()})();
