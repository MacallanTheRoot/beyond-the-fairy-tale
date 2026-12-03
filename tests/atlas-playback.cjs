// Exact verification of V5 sprite-atlas playback: node tests/atlas-playback.cjs <url> [--cpu N] [--viewport 1280x720] [--json out.json]
// Every drawImage() into #aiWolfCanvas / #aiPigCanvas is logged with the atlas cell (-> frame index) and, for the wolf,
// the house/gust timeline clock (wolfRig.anims[0].currentTime) at that moment. Compared with the authored frame starts.
'use strict';
const path = require('path'), fs = require('fs');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const argv = process.argv.slice(2), opt = (k, d) => argv.includes(k) ? argv[argv.indexOf(k) + 1] : d;
const url = argv[0], cpu = Number(opt('--cpu', '1')), [vw, vh] = opt('--viewport', '1280x720').split('x').map(Number), out = opt('--json', null);
const COLS = { 'wolf-house-falls': 7, 'wolf-house-stands': 8, 'straw-building': 4, 'sticks-building': 4, 'bricks-building': 4 };
const STARTS = {
  'wolf-house-falls': [0,450,525,600,675,750,825,900,975,1250,1281,1312,1343,1374,1405,1436,1467,1500,1600,1700,1800,1868,1936,2004,2072,2140,2208,2276,2600,2643,2686,2729,2772,2815,2858,2901,2950,3175,3400,3625,3850,4075],
  'wolf-house-stands': [0,450,525,600,675,750,825,900,975,1250,1281,1312,1343,1374,1405,1436,1467,1500,1600,1700,1800,1868,1936,2004,2072,2140,2208,2276,2600,2643,2686,2729,2772,2815,2858,2901,2950,3118,3286,3454,3622,3790,3958,4126],
  build: [0,140,280,420,560,700,840,980] };
const KEYS = { 1: 'inhale', 9: 'huff', 17: 'recover', 20: 'inhale 2', 28: 'puff', 36: 'reaction' };
(async () => {
  const b = await pw.chromium.launch(), report = { url, cpu, viewport: `${vw}x${vh}`, runs: [] };
  for (const lowperf of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await ctx.addInitScript(() => {
      window.__draws = [];
      const orig = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (img, sx, sy) {
        const id = this.canvas && this.canvas.id;
        if (id === 'aiWolfCanvas' || id === 'aiPigCanvas') {
          const a = window.wolfRig && wolfRig.anims[0];
          window.__draws.push({ id, src: img.atlasName || (img.currentSrc || img.src || '').split('/').pop().replace('-atlas.webp', ''), sx, sy, t: performance.now(),
            rig: a && a.playState !== 'idle' && a.currentTime != null ? a.currentTime : null });
        }
        return orig.apply(this, arguments);
      };
    });
    if (cpu > 1) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'art=studio&lowperf=' + (lowperf ? 1 : 0), { waitUntil: 'load' });
    await p.evaluate(() => go(2)); await p.waitForTimeout(lowperf ? 4000 : 4000); // let preload finish
    for (const mat of ['straw', 'sticks', 'bricks']) {
      const sc = { straw: 'emergency', sticks: 'limited', bricks: 'plenty' }[mat];
      // (a) pig build atlas: choose the material (setScenario first so it is available), then select it again to play the build
      await p.evaluate(s => setScenario(s), sc); await p.waitForTimeout(1500);
      await p.evaluate(() => { window.__draws = []; });
      const tChoose = await p.evaluate(m => { const t = performance.now(); setMaterial(m === 'straw' ? 'sticks' : 'straw'); setMaterial(m); return t; }, mat).catch(() => null);
      await p.waitForTimeout(1500);
      const pigDraws = (await p.evaluate(() => window.__draws)).filter(d => d.id === 'aiPigCanvas' && d.src === mat + '-building');
      const pdd = pigDraws.filter((d, i) => i === 0 || d.sx !== pigDraws[i - 1].sx || d.sy !== pigDraws[i - 1].sy); // ignore repeated draws of the same frame
      const pf = pdd.map(d => (d.sy / 256) * 4 + d.sx / 256), pt = pdd.map(d => Math.round(d.t - pdd[0].t));
      // (b) wolf attack atlas
      await p.evaluate(() => { window.__draws = []; });
      await p.click('#wolfBtn');
      await p.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 30000 });
      await p.waitForTimeout(1300);
      const clip = mat === 'bricks' ? 'wolf-house-stands' : 'wolf-house-falls', st = STARTS[clip];
      const wd = (await p.evaluate(() => window.__draws)).filter(d => d.id === 'aiWolfCanvas' && d.src === clip);
      const seq = wd.map(d => ({ f: (d.sy / 256) * COLS[clip] + d.sx / 256, rig: d.rig, t: d.t })).filter((s, i, a) => i === 0 || s.f !== a[i - 1].f);
      const keys = {};
      for (const [k, name] of Object.entries(KEYS)) { const hit = seq.find(s => s.f >= Number(k)); keys[name] = hit && hit.rig != null ? Math.round(hit.rig - st[Number(k)]) : (hit ? 'rig not started' : 'NOT DRAWN'); }
      const withRig = seq.filter(s => s.rig != null), lags = withRig.map(s => Math.round(s.rig - st[s.f]));
      const gaps = seq.slice(1).map((s, i) => s.t - seq[i].t);
      report.runs.push({ mode: lowperf ? 'low-perf' : 'normal', mat, pig: { frames: pf, msAfterFirst: pt, allEight: pf.join() === '0,1,2,3,4,5,6,7' },
        wolf: { drawn: seq.length, of: st.length, monotonic: seq.every((s, i) => i === 0 || s.f > seq[i - 1].f), firstFrame: seq.length ? seq[0].f : null, lastFrame: seq.length ? seq[seq.length - 1].f : null,
          keyLagMs: keys, lagRange: lags.length ? [Math.min(...lags), Math.max(...lags)] : null, maxGapMs: gaps.length ? Math.round(Math.max(...gaps)) : null,
          outcome: (await p.textContent('#outcome')).slice(0, 14) }, errors: errs.slice() });
    }
    await ctx.close();
  }
  await b.close();
  for (const r of report.runs) {
    const w = r.wolf;
    console.log(`${r.mode.padEnd(8)} ${r.mat.padEnd(6)} pig build frames [${r.pig.frames}] ${r.pig.allEight ? 'OK' : 'INCOMPLETE'} @ ${r.pig.msAfterFirst.join('/')} ms | wolf drew ${w.drawn}/${w.of} frames ${w.firstFrame}->${w.lastFrame} ${w.monotonic ? 'in order' : 'OUT OF ORDER'}, lag ${w.lagRange} ms, max gap ${w.maxGapMs} ms | ` +
      Object.entries(w.keyLagMs).map(([k, v]) => `${k}:${v}`).join(' ') + ` | ${w.outcome}${r.errors.length ? ' ERR ' + r.errors.join(';') : ''}`);
  }
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
