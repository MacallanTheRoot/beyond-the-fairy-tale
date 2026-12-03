// Frame-pacing probe under CPU throttling (Chrome DevTools Protocol emulation).
// node tests/perf.cjs <url-or-html-path> [--throttle 1,4,6] [--lowperf] [--viewport 1920x1080] [--intro 12000]
// Emulation only: a throttled desktop CPU is NOT a smart board (different GPU, compositor, browser).
'use strict';
const path = require('path');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const argv = process.argv.slice(2);
const opt = (k, d) => argv.includes(k) ? argv[argv.indexOf(k) + 1] : d;
let url = argv[0]; if (!/^(https?|file):/.test(url)) url = 'file://' + path.resolve(url);
const rates = opt('--throttle', '1,4,6').split(',').map(Number);
const lowperf = argv.includes('--lowperf');
const [vw, vh] = opt('--viewport', '1920x1080').split('x').map(Number);
const settle = Number(opt('--settle', '600'));
const scenario = opt('--scenario', 'straw'); // straw (3 s sample, default, comparable with earlier rounds) | brick (full V7 sequence, 8.5 s)
const introMs = Number(opt('--intro', '3000')); // title-page sample; 12000 covers one full homepage loop
const runMs = scenario === 'brick' ? 8500 : 3000; // ms on the game page before clicking (default keeps earlier rounds comparable)

function stats(d) {
  const s = [...d].sort((a, b) => a - b), sum = d.reduce((a, b) => a + b, 0);
  return { frames: d.length, avgFps: +(1000 / (sum / d.length)).toFixed(1), p95ms: +s[Math.floor(s.length * .95)].toFixed(1), worstMs: +s[s.length - 1].toFixed(1), over50: d.filter(x => x > 50).length };
}
const sample = ms => new Promise(res => { const t = []; const s = performance.now(); (function f(n) { t.push(n); if (n - s < ms) requestAnimationFrame(f); else res(t.slice(1).map((v, i) => v - t[i])); })(s); });

(async () => {
  const b = await pw.chromium.launch();
  const rows = [];
  for (const rate of rates) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await cdp.send('Performance.enable');
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const busy = (a, z, ms) => { const d = k => (z[k] - a[k]) * 1000; return { mainThreadBusyPct: +(d('TaskDuration') / ms * 100).toFixed(1), scriptMs: +d('ScriptDuration').toFixed(0), styleMs: +d('RecalcStyleDuration').toFixed(0), layoutMs: +d('LayoutDuration').toFixed(0) }; };
    const t0 = Date.now();
    await p.goto(url + (lowperf ? (url.includes('?') ? '&' : '?') + 'lowperf=1' : ''), { waitUntil: 'load' });
    const loadMs = Date.now() - t0;
    await p.waitForTimeout(500);
    // V7 homepage scene: start sampling once its atlases are decoded (pages without the scene skip this).
    await p.waitForFunction(() => !window.heroScene || heroScene.state.ready || heroScene.state.failed, null, { timeout: 15000 }).catch(() => {});
    let m0 = await metrics();
    const idle = stats(await p.evaluate(`(${sample})(${introMs})`));
    Object.assign(idle, busy(m0, await metrics(), introMs), { heroMode: await p.evaluate(() => window.heroScene ? heroScene.state.mode : 'none') }); // intro page
    const nav = await p.evaluate(() => new Promise(r => { const s = performance.now(); go(2); requestAnimationFrame(() => requestAnimationFrame(() => r(+(performance.now() - s).toFixed(1)))); }));
    await p.waitForTimeout(settle);
    await p.evaluate(s => { if (s === 'brick') { setScenario('plenty'); setMaterial('bricks'); } else setScenario('emergency'); }, scenario); await p.waitForTimeout(1300);
    m0 = await metrics();
    const run = stats(await p.evaluate(`(()=>{document.getElementById('wolfBtn').click();return (${sample})(${runMs})})()`));
    const m1 = await metrics(); Object.assign(run, busy(m0, m1, runMs), { heapMB: +(m1.JSHeapUsedSize / 1048576).toFixed(1), domNodes: m1.Nodes });
    const t1 = Date.now();
    await p.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 20000 });
    rows.push({ throttle: rate + 'x', lowperf, loadMs, navToGameMs: nav, idleIntro: idle, wolfRun: run, outcomeAfterSampleMs: Date.now() - t1 });
    await p.close();
  }
  console.log(JSON.stringify(rows, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
