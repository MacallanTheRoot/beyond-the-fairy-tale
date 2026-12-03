// Startup comparison: node tests/startup.cjs <base-url> <page1> [page2 ...] [--net slow] [--cpu N] [--reps 3]
// Reports DOMContentLoaded, load, first contentful paint, requests and bytes (cold cache each rep).
'use strict';
const path=require('path');const G=require('child_process').execSync('npm root -g').toString().trim();
const pw=require(path.join(G,'@playwright/cli/node_modules/playwright'));
const argv=process.argv.slice(2),opt=(k,d)=>argv.includes(k)?argv[argv.indexOf(k)+1]:d;
const flags=new Set(['--net','--cpu','--reps']);const pos=argv.filter((a,i)=>!flags.has(a)&&!flags.has(argv[i-1]));
const [base,...pages]=pos,net=opt('--net','none'),cpu=Number(opt('--cpu','1')),reps=Number(opt('--reps','3'));
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
(async()=>{const b=await pw.chromium.launch();const rows=[];
for(const pg of pages){const r=[];
  for(let i=0;i<reps;i++){const ctx=await b.newContext({viewport:{width:1920,height:1080}});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
    await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    if(net==='slow')await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.5e6/8,uploadThroughput:0.5e6/8});
    if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    let bytes=0,reqs=0;cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength;reqs++});
    await p.goto(base+pg,{waitUntil:'load'});await p.waitForTimeout(2500);
    const m=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0],fcp=performance.getEntriesByName('first-contentful-paint')[0];return {dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,fcp:fcp?fcp.startTime:null}});
    r.push({...m,bytes,reqs});await ctx.close();}
  rows.push({page:pg,dclMs:Math.round(med(r.map(x=>x.dcl))),fcpMs:Math.round(med(r.map(x=>x.fcp))),loadMs:Math.round(med(r.map(x=>x.load))),requests:med(r.map(x=>x.reqs)),kB:Math.round(med(r.map(x=>x.bytes))/1024),loadRange:[Math.round(Math.min(...r.map(x=>x.load))),Math.round(Math.max(...r.map(x=>x.load)))]});}
console.log(JSON.stringify({net,cpu,reps,rows},null,1));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
