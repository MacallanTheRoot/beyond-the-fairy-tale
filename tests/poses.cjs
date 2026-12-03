// Renders the game stage at fixed beats for each material and tiles them: node tests/poses.cjs <html> <outdir> [--lite]
const path=require('path'),fs=require('fs');const G=require('child_process').execSync('npm root -g').toString().trim();
const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const [file,out]=process.argv.slice(2),lite=process.argv.includes('--lite');fs.mkdirSync(out,{recursive:true});
const times=[0,350,1100,1250,1650,2450,2620,2850,3150,3700,4300];
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.resolve(file));await p.evaluate(()=>go(2));await p.waitForTimeout(500);
for(const [mat,sc] of [['straw','emergency'],['sticks','limited'],['bricks','plenty']]){
  await p.evaluate(([m,s])=>{setScenario(s);setMaterial(m)},[mat,sc]);
  for(const ms of times){
    await p.evaluate(([safe,ms,lite])=>{wolfRig.play(safe,false,lite);wolfRig.anims.forEach(a=>{a.pause();a.currentTime=ms})},[mat==='bricks',ms,lite]);
    await p.waitForTimeout(40);
    await p.locator('#gameview').screenshot({path:`${out}/${mat}-${String(ms).padStart(4,'0')}.png`});}
  await p.evaluate(()=>wolfRig.reset());}
console.log('errors:',errs.length?errs:'none');await b.close();
require('child_process').execFileSync('python3',['-I','-c',`
import sys,glob
from PIL import Image,ImageDraw
out=sys.argv[1];times=${JSON.stringify(times)}
for mat in ['straw','sticks','bricks']:
  ims=[Image.open(f'{out}/{mat}-{t:04d}.png') for t in times];w,h=ims[0].size;s=0.21;tw,th=int(w*s),int(h*s)
  sheet=Image.new('RGB',(tw*4,th*3),'#101d27')
  for i,(im,t) in enumerate(zip(ims,times)):
    x,y=(i%4)*tw,(i//4)*th;sheet.paste(im.resize((tw,th)),(x,y));ImageDraw.Draw(sheet).text((x+8,y+6),f'{t} ms',fill='white')
  sheet.save(f'{out}/sheet-{mat}.png')`,out]);})();
