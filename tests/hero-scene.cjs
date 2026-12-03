// V7 homepage scene: loop timing, poses, reactions, pausing, modes, fallbacks, layout and leaks.
// node tests/hero-scene.cjs <html-or-url> [--shots <dir>]
'use strict';
const path = require('path');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const arg = process.argv[2], URL = /^https?:/.test(arg) ? arg : 'file://' + path.resolve(arg);
const si = process.argv.indexOf('--shots'), SHOTS = si > 0 ? process.argv[si + 1] : null;
const R = []; const check = (n, ok, d = '') => R.push({ n, ok: !!ok, d: typeof d === 'string' ? d : JSON.stringify(d) });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pw.chromium.launch();
  async function open(q, opts = {}) {
    const vp = opts.vp || [1280, 720];
    const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
    const reqs = [];
    await ctx.route('**/*', r => { const u = r.request().url(); reqs.push(u);
      if (opts.block && opts.block.test(u)) return r.abort(); return r.continue(); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL + (URL.includes('?') ? '&' : '?') + q, { waitUntil: 'load' });
    if (opts.settle !== false) await p.waitForFunction(() => window.heroScene && (heroScene.state.ready || heroScene.state.failed || !document.documentElement.classList.contains('ai-art')), null, { timeout: 10000 }).catch(() => {});
    await wait(500);
    return { ctx, p, errs, reqs };
  }
  const st = p => p.evaluate(() => heroScene.state);
  const seek = (p, ms) => p.evaluate(ms => heroScene.seek(ms), ms);
  const spriteAnims = p => p.evaluate(() => [...document.querySelectorAll('.hero-sprite')].reduce((n, e) => n + e.getAnimations().length, 0));
  const boxes = p => p.evaluate(() => {
    const r = e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(v => Math.round(v)); };
    return { imgs: [...document.querySelectorAll('.ai-intro > img')].map(r), sprites: [...document.querySelectorAll('.hero-sprite')].map(e => {
      // sprite rect without the loop/reaction transforms: use the button box and the sprite's untransformed size
      const btn = e.closest('.hero-actor').getBoundingClientRect(); return [Math.round(btn.x + (btn.width - e.offsetWidth) / 2), Math.round(btn.y), e.offsetWidth, e.offsetHeight]; }),
      enter: r(document.querySelector('#p0 .primary')), stage: r(document.querySelector('.visual-stage')),
      label: r(document.querySelector('.footlabel')), bar: r(document.querySelector('.bottombar')) };
  });

  // 1. Studio, normal: the loop runs from the shared clock.
  {
    const { ctx, p, errs, reqs } = await open('art=studio&lowperf=0');
    let s = await st(p);
    check('studio: scene live after load (atlases decoded)', s.mode === 'live' && s.ready && !s.failed, s);
    check('studio: 4 actor loops + 2 atmosphere loops running', s.loops === 6 && s.running === 6, s);
    const vis = await p.evaluate(() => ({ sprites: [...document.querySelectorAll('.hero-sprite')].every(e => getComputedStyle(e).opacity === '1' && getComputedStyle(e).backgroundImage.includes('hero-')),
      masters: [...document.querySelectorAll('.ai-intro > img')].every(e => getComputedStyle(e).visibility === 'hidden') }));
    check('studio: sprites shown, masters hidden (still in the DOM as fallback)', vis.sprites && vis.masters, vis);
    check('studio: hero atlases requested once each', ['wolf', 'pig1', 'pig2', 'pig3'].every(k => reqs.filter(u => u.endsWith(`hero-${k}-atlas.webp`)).length === 1));
    const c0 = (await st(p)).clock; await wait(1500); const c1 = (await st(p)).clock;
    const adv = (c1 - c0 + 12000) % 12000;
    check('studio: clock advances in real time (1.5 s wait)', adv > 1300 && adv < 1900, `${adv} ms`);
    // Story beats at fixed loop times: [ms, expected poses wolf,pig1,pig2,pig3]; wolf breathing cells are 0-4.
    const beats = [[1350, [5, 0, 0, 0], 'wolf blinks'], [2000, ['b', 1, 0, 0], 'pig 1 hops and waves'], [2800, ['b', 2, 0, 0], 'pig 1 cheers'],
      [3600, ['b', 0, 3, 0], 'pig 2 leans in, curious'], [4600, ['b', 0, 2, 1], 'pig 2 points, pig 3 studies'], [6300, ['b', 0, 0, 0], 'calm before the lean'],
      [7100, [7, 0, 1, 0], 'wolf leans in with a raised brow; pig 1 recoils, pig 2 nervous'], [8000, [7, 0, 1, 2], 'pig 3 composed'], [11000, ['b', 0, 0, 0], 'everyone back to rest']];
    for (const [ms, exp, name] of beats) {
      await seek(p, ms); const poses = (await st(p)).poses;
      const ok = exp.every((e, i) => e === 'b' ? poses[i] >= 0 && poses[i] <= 4 : poses[i] === e);
      check(`studio: beat ${ms} ms, ${name}`, ok, `poses ${poses}`);
      if (SHOTS && ok) { await wait(80); await p.locator('.visual-stage').screenshot({ path: path.join(SHOTS, `homepage-${String(ms).padStart(5, '0')}.png`) }); }
    }
    // Seamless loop: body transforms at the loop end equal the start.
    const tf = async ms => { await seek(p, ms); return p.evaluate(() => [...document.querySelectorAll('.hero-body')].map(e => getComputedStyle(e).transform)); };
    const a0 = await tf(0), a1 = await tf(11990);
    check('studio: no snap at the loop seam (all bodies at rest at 0 and 11.99 s)', a0.every(t => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)') && a1.every(t => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'), { a0, a1 });
    // Text and controls never move: sample during the most active beat.
    const bx0 = await boxes(p); await seek(p, 7200); const bx1 = await boxes(p);
    check('studio: "Enter the story", the question label and the stage do not move', JSON.stringify([bx0.enter, bx0.label, bx0.stage]) === JSON.stringify([bx1.enter, bx1.label, bx1.stage]));

    // 2. Reactions: tap, interrupt, keyboard.
    await seek(p, 11000);
    await p.click('[data-actor="pig2"]'); await wait(120);
    s = await st(p); check('reaction: tapping pig 2 plays its surprised reaction', s.reacting === 1 && s.poses[2] === 2, s);
    if (SHOTS) await p.locator('.visual-stage').screenshot({ path: path.join(SHOTS, 'homepage-tap-pig2.png') });
    await p.click('[data-actor="pig2"]'); await wait(60);
    check('reaction: a second tap restarts it (one reaction animation, not two)', (await spriteAnims(p)) === 1 && (await st(p)).reacting === 1);
    await wait(1600); s = await st(p);
    check('reaction: returns cleanly to the loop (no reaction, pose follows the clock)', s.reacting === 0 && (await spriteAnims(p)) === 0 && s.mode === 'live', s);
    for (const [k, pose, i] of [['wolf', 6, 0], ['pig1', 2, 1], ['pig3', 2, 3]]) {
      await p.click(`[data-actor="${k}"]`); await wait(120); const q = await st(p);
      check(`reaction: ${k} reacts`, q.poses[i] === pose && q.reacting >= 1, q);
      if (SHOTS) await p.locator('.visual-stage').screenshot({ path: path.join(SHOTS, `homepage-tap-${k}.png`) });
      await wait(1500);
    }
    await p.focus('[data-actor="pig1"]'); await p.keyboard.press('Enter'); await wait(100);
    let q = await st(p); check('keyboard: Enter on a focused character plays its reaction', q.poses[1] === 2 && q.reacting === 1, q);
    await wait(1500); await p.keyboard.press('Space'); await wait(100); q = await st(p);
    check('keyboard: Space too, and the page does not scroll or change chapter', q.poses[1] === 2 && await p.evaluate(() => currentPage === 0 && scrollY === 0), q);
    const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check('keyboard: focused character shows a focus ring', ring === 'solid', ring);
    await wait(1500);

    // 3. Leaving and returning: everything pauses, nothing leaks.
    await p.click('[data-actor="wolf"]'); await wait(100);
    await p.evaluate(() => go(1)); await wait(300); s = await st(p);
    check('leave mid-reaction: paused, reaction cancelled, no timer', s.mode === 'paused' && s.running === 0 && s.reacting === 0 && !s.timer && (await spriteAnims(p)) === 0, s);
    const pc0 = s.clock; await wait(1000); const pc1 = (await st(p)).clock;
    check('leave: clock frozen while away', pc0 === pc1, `${pc0} -> ${pc1}`);
    await p.evaluate(() => go(0)); await wait(300); s = await st(p);
    check('return: resumes where it paused', s.mode === 'live' && s.running === 6 && Math.abs(s.clock - pc1) < 600, s);
    for (let i = 0; i < 10; i++) { await p.evaluate(() => go(1)); await wait(50); await p.evaluate(() => go(0)); await wait(50); }
    const all = await p.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.visual-stage')).length);
    s = await st(p); check('10 leave/return cycles: still exactly 6 loop animations', all === 6 && s.loops === 6 && s.running === 6, { all, s });
    await p.evaluate(() => go(2)); await wait(300);
    check('other chapters: game page works with the scene paused', (await st(p)).mode === 'paused' && await p.evaluate(() => !!aiCharacters.state.studio));
    await p.evaluate(() => go(0)); await wait(200);

    // 4. Hidden tab.
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    s = await st(p); check('hidden tab: paused', s.mode === 'paused' && s.running === 0, s);
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    s = await st(p); check('visible again: live', s.mode === 'live' && s.running === 6, s);

    // 5. Low Performance toggle at runtime, then back.
    await p.click('#perfToggle'); await wait(200); s = await st(p);
    check('low perf on: still poses, no loop animations or timer', s.mode === 'static' && s.loops === 0 && !s.timer && s.poses.every(x => x === 0), s);
    await p.click('[data-actor="pig1"]'); await wait(100); s = await st(p);
    check('low perf: a tap swaps the pose without motion', s.poses[1] === 2 && (await spriteAnims(p)) === 0, s);
    await wait(1500); s = await st(p); check('low perf: back to the rest pose', s.poses[1] === 0 && s.reacting === 0, s);
    await p.click('#perfToggle'); await wait(200); s = await st(p);
    check('low perf off: live again', s.mode === 'live' && s.running === 6, s);

    // 6. Art toggle to Classic and back.
    await p.click('#artToggle'); await wait(200); s = await st(p);
    check('Classic: scene off, characters hidden', s.mode === 'off' && s.loops === 0 && await p.evaluate(() => getComputedStyle(document.getElementById('heroCast')).display === 'none'), s);
    await p.click('#artToggle'); await wait(300); s = await st(p);
    check('Studio again: live', s.mode === 'live' && s.running === 6, s);
    check('studio: no console errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // 7. Low Performance from the start, reduced motion, Classic, atlas failure.
  {
    const { ctx, p, errs } = await open('art=studio&lowperf=1'); const s = await st(p);
    check('?lowperf=1: still scene, sprites shown, no animations', s.mode === 'static' && s.loops === 0 && (await p.evaluate(() => document.querySelector('.ai-intro').classList.contains('hero-live'))), s);
    check('?lowperf=1: no errors', errs.length === 0, errs.join(' | ')); await ctx.close();
  }
  {
    const { ctx, p, errs } = await open('art=studio&lowperf=0', { reduce: true }); let s = await st(p);
    check('reduced motion: still scene', s.mode === 'static' && s.loops === 0, s);
    await p.click('[data-actor="wolf"]'); await wait(100); s = await st(p);
    check('reduced motion: a tap swaps the pose without motion', s.poses[0] === 6 && (await spriteAnims(p)) === 0, s);
    check('reduced motion: no errors', errs.length === 0, errs.join(' | ')); await ctx.close();
  }
  {
    const { ctx, p, errs, reqs } = await open('art=classic&lowperf=0'); const s = await st(p);
    check('Classic from the start: scene off, hero atlases never requested', s.mode === 'off' && !reqs.some(u => /hero-.*-atlas/.test(u)), s);
    check('Classic: no errors', errs.length === 0, errs.join(' | ')); await ctx.close();
  }
  {
    const { ctx, p, errs } = await open('art=studio&lowperf=0', { block: /hero-pig2-atlas/ }); const s = await st(p);
    const v = await p.evaluate(() => ({ studio: document.documentElement.classList.contains('ai-art'),
      masters: [...document.querySelectorAll('.ai-intro > img')].every(e => getComputedStyle(e).visibility === 'visible' && e.naturalWidth > 0),
      cast: getComputedStyle(document.getElementById('heroCast')).display }));
    check('missing hero atlas: masters stay, characters not clickable, Studio art kept', s.failed && s.mode === 'off' && v.studio && v.masters && v.cast === 'none', { s, v });
    check('missing hero atlas: only the blocked request fails, no script errors', errs.every(e => /ERR_FAILED|Failed to load resource/.test(e)), errs.join(' | ')); await ctx.close();
  }

  // 8. Layout at four viewports: sprites sit exactly in the master boxes; controls clear.
  for (const vp of [[1920, 1080], [1280, 720], [1024, 768], [390, 844]]) {
    const { ctx, p, errs } = await open('art=studio&lowperf=0', { vp });
    await seek(p, 11000); const bx = await boxes(p);
    const off = bx.imgs.map((r, i) => Math.max(...r.map((v, j) => Math.abs(v - bx.sprites[i][j]))));
    check(`${vp.join('x')}: each sprite exactly over its master (max offset ${Math.max(...off)} px)`, off.every(o => o <= 1), { imgs: bx.imgs, sprites: bx.sprites });
    const inside = bx.sprites.every(r => r[0] >= bx.stage[0] - r[2] * .1 && r[0] + r[2] <= bx.stage[0] + bx.stage[2] + r[2] * .1);
    check(`${vp.join('x')}: characters inside the stage, scene live`, inside && (await st(p)).mode === 'live', bx);
    const hit = await p.evaluate(() => { const b = document.querySelector('#p0 .primary').getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e && e.closest('.primary') !== null; });
    check(`${vp.join('x')}: "Enter the story" is not covered`, hit);
    if (SHOTS && vp[0] !== 1280) await p.screenshot({ path: path.join(SHOTS, `homepage-${vp.join('x')}.png`) });
    check(`${vp.join('x')}: no errors`, errs.length === 0, errs.join(' | ')); await ctx.close();
  }
  await b.close();
  for (const r of R) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.ok ? '' : '  ' + r.d}`);
  console.log(`hero scene: ${R.filter(r => r.ok).length}/${R.length} passed`);
  process.exit(R.every(r => r.ok) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
