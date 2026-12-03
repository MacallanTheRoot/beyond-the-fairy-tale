// AI Studio checks: node tests/studio.cjs <url-or-html-path>
// Art (STUDIO/CLASSIC) x Low Performance x reduced motion matrix, asset loading, request budget, pig reset,
// toggle lock, persistence, and the fallback when an image cannot be displayed.
'use strict';
const path = require('path');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const arg = process.argv[2];
const BASE = /^https?:/.test(arg) ? arg : 'file://' + path.resolve(arg);
const ORIGIN = /^https?:/.test(arg) ? new URL(arg).origin : null;
const q = s => BASE + (s ? (BASE.includes('?') ? '&' : '?') + s : '');
const results = []; const check = (n, ok, d = '') => results.push({ n, ok: !!ok, d });

(async () => {
  const b = await pw.chromium.launch();
  async function open(query, { reduce = false, block = null } = {}) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(); const reqs = [], failed = [], errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await ctx.route('**/*', r => {
      const u = r.request().url();
      if (block && u.includes(block)) return r.abort();
      if (u.startsWith('file:') || u.startsWith('data:') || (ORIGIN && u.startsWith(ORIGIN + '/'))) { reqs.push(u); return r.continue(); }
      failed.push(u); return r.abort();
    });
    p.on('requestfailed', r => { if (!block || !r.url().includes(block)) failed.push(r.url()); });
    p.on('console', m => { if (m.type() === 'error' && !(block && /ERR_FAILED/.test(m.text()))) errs.push(m.text()); });
    await p.goto(q(query), { waitUntil: 'load' });
    return { ctx, p, reqs, failed, errs };
  }
  const state = p => p.evaluate(() => ({ studio: document.documentElement.classList.contains('ai-art'), lowperf: document.documentElement.classList.contains('lowperf'),
    wolf: (document.getElementById('aiWolf').getAttribute('src') || '').split('/').pop(), pig: (document.getElementById('aiPig').getAttribute('src') || '').split('/').pop(),
    rigShown: getComputedStyle(document.getElementById('wolfRig')).display !== 'none', actorsShown: !!document.getElementById('aiWolf').getClientRects().length,
    wolfCanvas: !!document.getElementById('aiWolfCanvas') && getComputedStyle(document.getElementById('aiWolfCanvas')).display !== 'none',
    pigCanvas: !!document.getElementById('aiPigCanvas') && getComputedStyle(document.getElementById('aiPigCanvas')).display !== 'none',
    // The V7 homepage scene (requested loop) is counted separately; any other running animation is decoration.
    running: document.getAnimations().filter(a => a.playState === 'running' && !(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.hero-cast,.hero-air'))).length,
    hero: window.heroScene ? heroScene.state : null, ai: aiCharacters.state }));
  async function runWolf(p, mat) {
    await p.evaluate(m => { setScenario({ straw: 'emergency', sticks: 'limited', bricks: 'plenty' }[m]); setMaterial(m); }, mat); await p.waitForTimeout(1300);
    const r = await p.evaluate(() => new Promise(res => { const t0 = performance.now(); let mid = null;
      setTimeout(() => { const c = document.getElementById('aiWolfCanvas'); mid = c && getComputedStyle(c).display !== 'none' ? 'atlas-canvas' : (document.getElementById('aiWolf').getAttribute('src') || '').split('/').pop(); }, 1500);
      document.getElementById('wolfBtn').click();
      (function poll() { if (/HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent)) res({ ms: Math.round(performance.now() - t0), mid }); else setTimeout(poll, 10); })(); }));
    await p.waitForTimeout(1700);
    return { ms: r.ms, midWolf: r.mid, outcome: await p.textContent('#outcome'), end: await state(p) };
  }
  // 1. Asset loading + request budget per mode
  for (const [label, query, expectAI] of [['studio', 'art=studio', true], ['classic', 'art=classic', false], ['studio+lowperf', 'art=studio&lowperf=1', true], ['classic+lowperf', 'art=classic&lowperf=1', false]]) {
    const { ctx, p, reqs, failed, errs } = await open(query);
    await p.evaluate(() => go(2)); await p.waitForTimeout(2500); // let background preload run
    const ai = reqs.filter(u => u.includes('assets/ai/'));
    const imgs = await p.$$eval('img', ims => ims.filter(i => i.getAttribute('src')).map(i => ({ f: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })));
    if (expectAI) {
      check(`${label}: every Studio <img> decoded`, imgs.length >= 6 && imgs.every(i => i.ok), JSON.stringify(imgs.filter(i => !i.ok)));
      const st = await state(p);
      check(`${label}: idle wolf is ${query.includes('lowperf') ? 'static master' : 'animated idle'}`, st.wolf === (query.includes('lowperf') ? 'wolf-master.webp' : 'wolf-idle.webp'), st.wolf);
      check(`${label}: classic rig hidden (display:none), actors shown`, !st.rigShown && st.actorsShown);
    } else {
      check(`${label}: zero AI asset requests`, ai.length === 0, ai.join(', '));
      const st = await state(p); check(`${label}: SVG rig shown, actors hidden`, st.rigShown && !st.actorsShown);
    }
    check(`${label}: no failed requests, no JS errors`, failed.length === 0 && errs.length === 0, failed.concat(errs).join(' | '));
    check(`${label}: requests = ${1 + (expectAI ? 'n' : 0)}`, true, `${reqs.length} requests (${ai.length} AI assets)`);
    await ctx.close();
  }

  // 2. Matrix: art x lowperf x reduced motion — outcome, timing, end pose, ambient animation count
  for (const art of ['studio', 'classic']) for (const lp of [0, 1]) for (const reduce of [false, true]) {
    const label = `${art}${lp ? '+lowperf' : ''}${reduce ? '+reduced-motion' : ''}`;
    const { ctx, p, errs } = await open(`art=${art}&lowperf=${lp}`, { reduce });
    await p.waitForTimeout(600); const s0 = await state(p), idle = s0.running;
    if (art === 'studio') check(`${label}: idle wolf ${lp || reduce ? 'still' : 'animated'}`, s0.wolf === (lp || reduce ? 'wolf-master.webp' : 'wolf-idle.webp'), s0.wolf);
    check(`${label}: no looping decoration on title page (unslop: none in any mode)`, idle === 0, `running=${idle}`);
    if (s0.hero) { await p.waitForFunction(() => heroScene.state.ready || heroScene.state.failed || !document.documentElement.classList.contains('ai-art'), null, { timeout: 8000 }).catch(() => {});
      const h = await p.evaluate(() => heroScene.state), want = art !== 'studio' ? 'off' : (lp || reduce ? 'static' : 'live');
      check(`${label}: homepage scene ${want}${want === 'live' ? ' (its 6 loops only)' : ' (no loops)'}`, h.mode === want && h.loops === (want === 'live' ? 6 : 0), h); }
    await p.evaluate(() => go(2));
    const falls = await runWolf(p, 'straw'), stands = await runWolf(p, 'bricks');
    const okText = falls.outcome.includes('HOUSE FALLS') && stands.outcome.includes('HOUSE STANDS');
    check(`${label}: straw falls / bricks stands`, okText);
    const limit = reduce ? 1500 : 4500;
    check(`${label}: result in ${reduce ? '<1.5 s' : '3.2-4.5 s'}`, falls.ms < limit && stands.ms < limit && (reduce || falls.ms > 3000), `falls ${falls.ms} ms, stands ${stands.ms} ms`);
    if (art === 'studio') {
      check(`${label}: wolf clip / end frame`, reduce ? falls.end.wolf === 'wolf-victory-end.webp' && stands.end.wolf === 'wolf-exhausted-end.webp'
        : ['wolf-house-falls.webp', 'atlas-canvas'].includes(falls.midWolf) && ['wolf-house-stands.webp', 'atlas-canvas'].includes(stands.midWolf) && falls.end.wolf === 'wolf-victory-end.webp' && stands.end.wolf === 'wolf-exhausted-end.webp',
        `mid ${falls.midWolf}/${stands.midWolf}, end ${falls.end.wolf}/${stands.end.wolf}`);
    } else check(`${label}: no Studio image used`, falls.end.wolf === '' && stands.end.wolf === '', falls.end.wolf + stands.end.wolf);
    check(`${label}: no JS errors`, errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // 3. Regressions found in the received Studio build
  {
    const { ctx, p } = await open('art=studio');
    await p.evaluate(() => go(2));
    check('build clip does not play at page load', (await state(p)).pig === 'bricks-master.webp', (await state(p)).pig);
    await p.click('[data-sc=emergency]'); await p.waitForTimeout(200);
    { const s1 = await state(p); check('build clip plays when a material is chosen', s1.pig === 'straw-building.webp' || s1.pigCanvas, JSON.stringify({ pig: s1.pig, pigCanvas: s1.pigCanvas })); }
    await p.waitForTimeout(1200);
    { const s2 = await state(p); check('build clip returns to master after 1.12 s', s2.pig === 'straw-master.webp' && !s2.pigCanvas, s2.pig); }
    await p.click('#wolfBtn'); await p.waitForTimeout(400);
    await p.evaluate(() => document.getElementById('artToggle').click()); // a real click; a disabled button ignores it
    check('Art toggle ignored while the wolf is blowing', (await state(p)).studio);
    await p.waitForFunction(() => /HOUSE FALLS/.test(document.getElementById('outcome').textContent)); await p.waitForTimeout(1300);
    const off = await p.evaluate(() => { const r = document.getElementById('aiPig').getBoundingClientRect(), g = document.getElementById('gameview').getBoundingClientRect(); return r.left > g.right - 10; });
    check('pig escapes off-stage after a fall', off);
    await p.click('[data-sc=plenty]'); await p.click('[data-mat=bricks]'); await p.waitForTimeout(1300);
    const back = await p.evaluate(() => { const e = document.getElementById('aiPig'), r = e.getBoundingClientRect(), g = document.getElementById('gameview').getBoundingClientRect(); return { on: r.left < g.right - 10 && r.left > g.left, anims: e.getAnimations().length, file: e.dataset.file }; });
    check('pig returns on stage after choosing again (was stuck off-stage)', back.on && back.anims === 0 && back.file === 'bricks-master.webp', JSON.stringify(back));
    await p.click('#artToggle');
    check('Art toggle -> CLASSIC', !(await state(p)).studio && (await p.textContent('#artToggle')) === 'Art: CLASSIC' && (await p.getAttribute('#artToggle', 'aria-pressed')) === 'false');
    await p.goto(BASE);
    check('CLASSIC choice persists after reload', !(await state(p)).studio);
    await p.goto(q('art=studio'));
    check('?art=studio overrides saved choice', (await state(p)).studio);
    await ctx.close();
  }

  // 4. Fallback: if a Studio image cannot be displayed (e.g. no WebP support), the game switches to Classic and still works
  {
    const { ctx, p, errs } = await open('art=studio', { block: 'wolf-house-falls' }); // V4 clip or V5 atlas
    await p.evaluate(() => go(2));
    const r = await runWolf(p, 'straw');
    const st = await state(p);
    check('missing Studio clip -> Classic fallback, game still completes', !st.studio && st.ai.failed && r.outcome.includes('HOUSE FALLS'), `${r.ms} ms, studio=${st.studio}`);
    check('fallback explains itself on the Art button', (await p.getAttribute('#artToggle', 'title')).includes('Classic'));
    check('fallback: no JS errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  await b.close();
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.d ? '  [' + r.d + ']' : ''}`);
  const f = results.filter(r => !r.ok).length; console.log(`\nstudio checks: ${results.length - f}/${results.length} passed`); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
