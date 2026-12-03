// V7 vertical slice: walk-on, brick exit sequence, and every cancel path. node tests/v7-slice.cjs <html-or-url>
// Counts canvas draws per run (instrumented drawImage) to prove no animation loop or timer survives a run.
'use strict';
const path = require('path');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const arg = process.argv[2], URL = /^https?:/.test(arg) ? arg : 'file://' + path.resolve(arg);
const R = []; const check = (n, ok, d = '') => R.push({ n, ok: !!ok, d });
(async () => {
  const b = await pw.chromium.launch();
  async function open(q, opts = {}) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(() => { window.__draws = []; const o = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (img) { if (this.canvas && /^ai(Wolf|Pig)Canvas$/.test(this.canvas.id)) window.__draws.push({ id: this.canvas.id, clip: img.atlasName || '', t: performance.now() }); return o.apply(this, arguments); }; });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL + (URL.includes('?') ? '&' : '?') + q, { waitUntil: 'load' });
    return { ctx, p, errs };
  }
  const st = p => p.evaluate(() => { const vis = e => e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    const actors = ['aiWolf', 'aiWolfCanvas', 'aiPig', 'aiPigCanvas'].map(id => document.getElementById(id));
    return { wolfImg: vis(actors[0]), wolfCanvas: vis(actors[1]), pigImg: vis(actors[2]), src: (actors[0].getAttribute('src') || '').split('/').pop(),
      running: actors.concat([document.getElementById('gameview'), document.getElementById('house')]).reduce((n, e) => n + e.getAnimations().filter(a => a.playState === 'running').length, 0),
      gone: aiCharacters.state.wolfGone, test: testInProgress }; });
  const drawsSince = (p, t) => p.evaluate(t => window.__draws.filter(d => d.t > t).length, t);
  const now = p => p.evaluate(() => performance.now());
  const clipsSince = (p, t) => p.evaluate(t => [...new Set(window.__draws.filter(d => d.t > t).map(d => d.clip))], t);

  for (const lp of [0, 1]) {
    const M = lp ? 'low-perf' : 'normal';
    const { ctx, p, errs } = await open(`art=studio&lowperf=${lp}`);
    await p.waitForTimeout(2500);
    let t = await now(p); await p.evaluate(() => go(2)); await p.waitForTimeout(500);
    const mid = await st(p);
    check(`${M}: walk-on ${lp ? 'skipped (wolf already standing)' : 'plays on entering the game'}`, lp ? (mid.wolfImg && !mid.wolfCanvas) : (mid.wolfCanvas && (await clipsSince(p, t)).includes('wolf-walk')), JSON.stringify(mid));
    await p.waitForTimeout(1400);
    const arrived = await st(p);
    check(`${M}: wolf idle after walk-on, nothing running`, arrived.wolfImg && !arrived.wolfCanvas && arrived.running === 0, JSON.stringify(arrived));
    // full brick sequence
    await p.click('[data-sc=plenty]'); await p.click('[data-mat=bricks]'); await p.waitForTimeout(1300);
    t = await now(p); await p.click('#wolfBtn');
    await p.waitForTimeout(5400); const anger = await st(p);
    check(`${M}: anger stomp after the exhausted hold`, anger.wolfCanvas && (await clipsSince(p, t)).includes('wolf-anger'), JSON.stringify(anger));
    await p.waitForTimeout(2300); const after = await st(p);
    check(`${M}: wolf ran off (panic run drawn) and is gone`, after.gone && !after.wolfImg && !after.wolfCanvas && (await clipsSince(p, t)).includes('wolf-run'), JSON.stringify(after));
    await p.waitForTimeout(1200);
    const quiet = await now(p); await p.waitForTimeout(800);
    check(`${M}: no drawing loop survives the sequence`, (await drawsSince(p, quiet)) === 0 && (await st(p)).running === 0);
    check(`${M}: result text shown, controls unlocked`, /HOUSE STANDS/.test(await p.textContent('#outcome')) && !(await st(p)).test);
    // replay during the anger stomp -> clean attack
    await p.click('#wolfBtn'); await p.waitForTimeout(5300);
    t = await now(p); await p.click('#wolfBtn'); await p.waitForTimeout(600);
    const rp = await st(p);
    check(`${M}: replay during anger starts a clean attack`, rp.wolfCanvas && rp.test && !rp.gone && (await clipsSince(p, t)).every(c => c === 'wolf-house-stands' || c === ''), JSON.stringify({ rp, clips: await clipsSince(p, t) }));
    await p.click('#skipBtn'); await p.waitForTimeout(300);
    const sk = await st(p);
    check(`${M}: Skip lands on the end pose (no exit, nothing running)`, sk.wolfImg && sk.src === 'wolf-exhausted-end.webp' && !sk.wolfCanvas && sk.running === 0 && !sk.gone, JSON.stringify(sk));
    // leave mid-exit, come back
    await p.click('#wolfBtn'); await p.waitForTimeout(6300);
    await p.keyboard.press('PageDown'); await p.waitForTimeout(300); await p.keyboard.press('PageUp'); await p.waitForTimeout(lp ? 300 : 1800);
    const back = await st(p);
    check(`${M}: leaving during the exit and returning gives a clean stage with the wolf`, back.wolfImg && !back.wolfCanvas && !back.gone && back.running === 0 && (await p.textContent('#outcome')) === '', JSON.stringify(back));
    // leave during walk-on
    if (!lp) { await p.keyboard.press('PageDown'); await p.waitForTimeout(300); await p.keyboard.press('PageUp'); await p.waitForTimeout(300); await p.keyboard.press('PageDown'); await p.waitForTimeout(1800); await p.keyboard.press('PageUp'); await p.waitForTimeout(1800);
      const w2 = await st(p); check(`${M}: leaving during walk-on leaves no stray canvas`, w2.wolfImg && !w2.wolfCanvas && w2.running === 0, JSON.stringify(w2)); }
    // choose a material after an exit -> wolf returns
    await p.click('#wolfBtn'); await p.waitForTimeout(7800);
    check(`${M}: wolf gone before re-choosing`, (await st(p)).gone);
    await p.click('[data-mat=straw]'); await p.waitForTimeout(lp ? 300 : 1800);
    const ret = await st(p);
    check(`${M}: choosing again brings the wolf back ${lp ? 'immediately' : 'by walking on'}`, ret.wolfImg && !ret.gone && !ret.wolfCanvas, JSON.stringify(ret));
    // three runs in a row: same amount of drawing each time (no duplicated loops/timers)
    const counts = [];
    for (let i = 0; i < 3; i++) { await p.click('[data-mat=bricks]'); await p.waitForTimeout(1300); t = await now(p); await p.click('#wolfBtn'); await p.waitForTimeout(8200); counts.push(await drawsSince(p, t)); }
    check(`${M}: three consecutive runs draw the same number of frames (±3)`, Math.max(...counts) - Math.min(...counts) <= 3, counts.join('/'));
    check(`${M}: no JS errors`, errs.length === 0, errs.join(' | '));
    await ctx.close();
  }
  { const { ctx, p, errs } = await open('art=studio&lowperf=0', { reduce: true });
    await p.evaluate(() => go(2)); await p.waitForTimeout(400);
    check('reduced motion: no walk-on', !(await st(p)).wolfCanvas);
    await p.click('[data-sc=plenty]'); await p.click('[data-mat=bricks]'); await p.click('#wolfBtn'); await p.waitForTimeout(2500);
    const r = await st(p);
    check('reduced motion: end pose at once, no exit, nothing running', r.src === 'wolf-exhausted-end.webp' && r.wolfImg && !r.gone && r.running === 0, JSON.stringify(r));
    check('reduced motion: no JS errors', errs.length === 0, errs.join(' | ')); await ctx.close(); }
  await b.close();
  for (const r of R) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.d && !r.ok ? '  [' + r.d + ']' : (r.d && /runs draw/.test(r.n) ? '  [' + r.d + ']' : '')}`);
  const f = R.filter(r => !r.ok).length; console.log(`\nv7 slice: ${R.length - f}/${R.length} passed`); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
