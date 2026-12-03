// Studio V5 classroom flows: node tests/v5-flows.cjs <url-or-html> [--viewport 1280x720]
// Runs every flow in 4 modes (Studio/Classic x normal/low-perf): 3 houses x 3 resource settings, both results, Skip (button + Esc)
// with identical result text, chapter interruption, missing-atlas fallback, keyboard and touch, all 5 quiz questions, visual state.
'use strict';
const path = require('path');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const argv = process.argv.slice(2), arg = argv[0];
const [vw, vh] = (argv.includes('--viewport') ? argv[argv.indexOf('--viewport') + 1] : '1280x720').split('x').map(Number);
const BASE = /^https?:/.test(arg) ? arg : 'file://' + path.resolve(arg), ORIGIN = /^https?:/.test(arg) ? new URL(arg).origin : null;
const R = []; const check = (n, ok, d = '') => R.push({ n, ok: !!ok, d });
const FULL = { true: 'HOUSE STANDS. The brick house stands! In this familiar storytelling model, strong construction prevents the wolf from blowing it down.',
  false: 'HOUSE FALLS. The house falls! But notice: choosing weaker material does not automatically prove the builder was lazy.' };
const AVAIL = { plenty: ['straw', 'sticks', 'bricks'], limited: ['straw', 'sticks'], emergency: ['straw'] };

(async () => {
  const b = await pw.chromium.launch();
  async function open(q, opts = {}) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: !!opts.touch, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !(opts.block && /ERR_FAILED/.test(m.text()))) errs.push(m.text()); }); // a deliberately blocked request is not a page error
    await ctx.route('**/*', r => { const u = r.request().url();
      if (opts.block && u.includes(opts.block)) return r.abort();
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') || (ORIGIN && u.startsWith(ORIGIN + '/'))) return r.continue();
      return r.abort(); });
    await p.goto(BASE + (BASE.includes('?') ? '&' : '?') + q, { waitUntil: 'load' });
    return { ctx, p, errs };
  }
  const outcome = p => p.evaluate(() => document.getElementById('outcome').textContent.replace(/\s+/g, ' ').trim());
  const waitResult = p => p.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 20000 });
  const stage = p => p.evaluate(() => { const g = document.getElementById('gameview').getBoundingClientRect(), pig = document.getElementById('aiPig'), r = pig.getBoundingClientRect();
    const vis = e => e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length > 0;
    return { studio: document.documentElement.classList.contains('ai-art'), wolfCanvas: vis(document.getElementById('aiWolfCanvas')), pigCanvas: vis(document.getElementById('aiPigCanvas')),
      wolfImg: vis(document.getElementById('aiWolf')) ? (document.getElementById('aiWolf').getAttribute('src') || '').split('/').pop() : null,
      pigOnStage: vis(pig) && r.left < g.right - 10 && r.right > g.left + 10, pigOpacity: getComputedStyle(pig).opacity,
      rigShown: getComputedStyle(document.getElementById('wolfRig')).display !== 'none', testInProgress, skipDisabled: document.getElementById('skipBtn').disabled,
      callout: document.getElementById('beatCallout') ? document.getElementById('beatCallout').textContent : '' }; });

  for (const [art, lp] of [['studio', 0], ['studio', 1], ['classic', 0], ['classic', 1]]) {
    const M = `${art}${lp ? '+lowperf' : ''}`;
    const { ctx, p, errs } = await open(`art=${art}&lowperf=${lp}`);
    await p.evaluate(() => go(2)); await p.waitForTimeout(art === 'studio' ? 2500 : 300);

    // 1. 3 resource settings x their available houses (6 combinations); full run for each -> result text exact
    for (const sc of ['plenty', 'limited', 'emergency']) {
      await p.click(`[data-sc=${sc}]`);
      const dis = await p.$$eval('[data-mat]', bs => bs.filter(b => b.disabled).map(b => b.dataset.mat));
      const expectDis = ['straw', 'sticks', 'bricks'].filter(m => !AVAIL[sc].includes(m));
      check(`${M}: ${sc} enables only ${AVAIL[sc].join('+')}`, JSON.stringify(dis) === JSON.stringify(expectDis), dis.join(','));
      for (const mat of AVAIL[sc]) {
        await p.click(`[data-mat=${mat}]`); await p.waitForTimeout(art === 'studio' && !lp ? 1250 : 150);
        const t0 = Date.now(); await p.click('#wolfBtn'); await p.waitForTimeout(1400);
        const mid = await stage(p);
        await waitResult(p); const ms = Date.now() - t0;
        const txt = await outcome(p), safe = mat === 'bricks';
        check(`${M}: ${sc}/${mat} -> exact ${safe ? 'STANDS' : 'FALLS'} text`, txt === FULL[safe], txt.slice(0, 60));
        check(`${M}: ${sc}/${mat} result at 3.2-5 s`, ms > 3100 && ms < 5000, ms + ' ms');
        if (art === 'studio') check(`${M}: ${sc}/${mat} wolf atlas canvas playing mid-run`, mid.wolfCanvas && !mid.wolfImg && !mid.rigShown, JSON.stringify(mid));
        else check(`${M}: ${sc}/${mat} SVG rig mid-run, no AI actor`, mid.rigShown && !mid.wolfCanvas && !mid.wolfImg);
        await p.waitForTimeout(1300);
        const end = await stage(p);
        if (art === 'studio') check(`${M}: ${sc}/${mat} end pose (${safe ? 'exhausted wolf, pig stays' : 'victory wolf, pig escaped'})`,
          !end.wolfCanvas && end.wolfImg === (safe ? 'wolf-exhausted-end.webp' : 'wolf-victory-end.webp') && end.pigOnStage === safe, JSON.stringify(end));
      }
    }
    // 2. Skip (button) and Esc give the identical text and end state as a full run
    for (const [mat, sc, how] of [['straw', 'emergency', 'button'], ['bricks', 'plenty', 'Escape']]) {
      await p.click(`[data-sc=${sc}]`); await p.click(`[data-mat=${mat}]`); await p.waitForTimeout(300);
      await p.click('#wolfBtn'); await p.waitForTimeout(900);
      check(`${M}: Skip enabled only while running`, !(await stage(p)).skipDisabled);
      const t = Date.now();
      if (how === 'button') await p.click('#skipBtn'); else { await p.focus('#gameview').catch(() => {}); await p.keyboard.press('Escape'); }
      await waitResult(p); const ms = Date.now() - t;
      const txt = await outcome(p), safe = mat === 'bricks', st = await stage(p);
      check(`${M}: Skip via ${how} -> same text as full run, instant`, txt === FULL[safe] && ms < 400, `${ms} ms | ${txt.slice(0, 50)}`);
      check(`${M}: Skip via ${how} -> controls unlocked, Skip disabled`, !st.testInProgress && st.skipDisabled && !(await p.isDisabled('#wolfBtn')));
      if (art === 'studio') check(`${M}: Skip via ${how} -> same end pose as full run`, !st.wolfCanvas && st.wolfImg === (safe ? 'wolf-exhausted-end.webp' : 'wolf-victory-end.webp') && st.pigOnStage === safe && st.pigOpacity === '1', JSON.stringify(st));
    }
    // 3. Chapter interruption mid-run, then return: clean state, game works
    await p.click('[data-sc=emergency]'); await p.click('[data-mat=straw]'); await p.waitForTimeout(300);
    await p.click('#wolfBtn'); await p.waitForTimeout(1200);
    await p.keyboard.press('PageDown'); await p.waitForTimeout(2500); await p.keyboard.press('PageUp'); await p.waitForTimeout(400);
    // V7: returning to the house game starts a fresh 1.5 s walk-on in Studio normal mode. Distinguish it from a leaked attack:
    // the attack's house timeline must be gone (wolfRig.anims empty), no test may be running, the text must be cleared, and
    // the only canvas allowed is the walk-on (it carries the slide-in WAAPI animation; the attack never does).
    const probe = () => p.evaluate(() => { const wc = document.getElementById('aiWolfCanvas'), shown = e => e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
      const slide = wc ? wc.getAnimations().some(a => a.playState === 'running' && a.effect && a.effect.getKeyframes().some(k => /translateX\(-120%\)/.test(k.transform || ''))) : false;
      return { canvas: shown(wc), slide, rigAnims: wolfRig.anims.length, test: testInProgress, text: document.getElementById('outcome').textContent,
        wolfImg: shown(document.getElementById('aiWolf')), actorAnims: ['aiWolf', 'aiWolfCanvas', 'aiPig', 'aiPigCanvas'].reduce((n, id) => n + document.getElementById(id).getAnimations().filter(a => a.playState === 'running').length, 0) }; });
    const early = await probe(), walkExpected = art === 'studio' && !lp;
    check(`${M}: leaving mid-run cancels the attack (no timeline, no lock, text cleared)`, early.rigAnims === 0 && !early.test && early.text === '', JSON.stringify(early));
    check(`${M}: on return ${walkExpected ? 'the only canvas is the fresh walk-on' : 'no canvas is shown'}`, walkExpected ? (early.canvas && early.slide) : !early.canvas, JSON.stringify(early));
    await p.waitForTimeout(1500);
    const back = await stage(p), late = await probe();
    check(`${M}: after return the stage settles (idle wolf, pig back, nothing running)`, !back.testInProgress && !back.wolfCanvas && back.skipDisabled && late.actorAnims === 0 && (art !== 'studio' || (back.pigOnStage && late.wolfImg)), JSON.stringify({ back, late }));
    await p.click('#wolfBtn'); await waitResult(p);
    check(`${M}: game works after interruption`, (await outcome(p)) === FULL.false);
    // 4. Keyboard: 1-3 choose a house, Space starts
    await p.click('[data-sc=plenty]'); await p.waitForTimeout(200); await p.focus('#gameview').catch(() => {}); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press('3'); await p.waitForTimeout(200);
    check(`${M}: key 3 selects bricks`, await p.evaluate(() => material === 'bricks'));
    await p.keyboard.press('1'); await p.waitForTimeout(200);
    check(`${M}: key 1 selects straw`, await p.evaluate(() => material === 'straw'));
    await p.keyboard.press('Space'); await p.waitForTimeout(200);
    check(`${M}: Space starts the test`, await p.evaluate(() => testInProgress));
    await p.keyboard.press('Escape'); await waitResult(p);
    check(`${M}: Esc after Space -> falls text`, (await outcome(p)) === FULL.false);
    check(`${M}: no JS errors`, errs.length === 0, errs.join(' | '));
    await ctx.close();
  }

  // 5. Missing atlas -> Classic fallback, run completes with the correct text
  { const { ctx, p, errs } = await open('art=studio&lowperf=1', { block: 'wolf-house-falls-atlas.webp' });
    await p.evaluate(() => go(2)); await p.click('[data-sc=emergency]'); await p.waitForTimeout(300);
    await p.click('#wolfBtn'); await waitResult(p);
    const st = await stage(p);
    check('missing atlas -> Classic fallback, correct result', !st.studio && st.rigShown && (await outcome(p)) === FULL.false, JSON.stringify(st));
    check('fallback explained on the Art button', ((await p.getAttribute('#artToggle', 'title')) || '').includes('Classic'));
    check('fallback: no JS errors', errs.length === 0, errs.join(' | '));
    await ctx.close(); }

  // 6. Reduced motion (Studio + low-perf): still poses, instant result, same text
  { const { ctx, p, errs } = await open('art=studio&lowperf=1', { reduce: true });
    await p.evaluate(() => go(2)); await p.waitForTimeout(500);
    check('reduced motion: idle wolf is the still master', (await stage(p)).wolfImg === 'wolf-master.webp');
    await p.click('[data-sc=emergency]'); const t = Date.now(); await p.click('#wolfBtn'); await waitResult(p);
    const st = await stage(p);
    check('reduced motion: result < 1 s, same text, end pose, no canvas', Date.now() - t < 1000 && (await outcome(p)) === FULL.false && st.wolfImg === 'wolf-victory-end.webp' && !st.wolfCanvas, JSON.stringify(st));
    check('reduced motion: no JS errors', errs.length === 0, errs.join(' | '));
    await ctx.close(); }

  // 7. Touch: tap through chapters, game, jury and Skip on a touch screen
  { const { ctx, p, errs } = await open('art=studio&lowperf=1', { touch: true });
    await p.tap('.primary'); check('touch: "Enter the story" advances', await p.evaluate(() => currentPage === 1));
    await p.tap('#next'); check('touch: Next advances', await p.evaluate(() => currentPage === 2));
    await p.tap('[data-sc=limited]'); await p.tap('[data-mat=sticks]'); await p.waitForTimeout(200);
    await p.tap('#wolfBtn'); await p.waitForTimeout(700); await p.tap('#skipBtn'); await waitResult(p);
    check('touch: choose sticks, blow, Skip -> falls text', (await outcome(p)) === FULL.false);
    await p.tap('.dot >> nth=3'); await p.tap('.ballot >> nth=1'); await p.tap('.ballot >> nth=1'); await p.tap('#undoVote');
    check('touch: jury vote + undo', (await p.textContent('#voteTotal')) === '1');
    check('touch: no JS errors', errs.length === 0, errs.join(' | '));
    await ctx.close(); }

  // 8. Quiz: all five questions, correct/incorrect scoring per team, final -> conclusion
  { const { ctx, p, errs } = await open('art=studio&lowperf=1');
    await p.evaluate(() => go(4));
    const correctIdx = await p.evaluate(() => questions.map(q => q.correct));
    const seen = []; let expectA = 0, expectB = 0;
    for (let i = 0; i < 5; i++) {
      seen.push(await p.textContent('#qTitle'));
      check(`quiz Q${i + 1} counter`, (await p.textContent('#qCounter')).trim() === `Question ${i + 1} of 5`);
      const team = await p.evaluate(() => team), right = i % 2 === 0; // answer Q1,Q3,Q5 correctly
      await p.locator('.quiz-option').nth(right ? correctIdx[i] : (correctIdx[i] + 1) % 3).click();
      if (right) { if (team === 0) expectA += 10; else expectB += 10; }
      check(`quiz Q${i + 1} ${right ? 'correct' : 'wrong'} answer scored`, (await p.textContent('#scoreA')) === String(expectA) && (await p.textContent('#scoreB')) === String(expectB), `A ${await p.textContent('#scoreA')} B ${await p.textContent('#scoreB')}`);
      check(`quiz Q${i + 1} explanation shown`, (await p.textContent('#qFeedback')).length > 20);
      await p.click('#qNext');
    }
    check('quiz: five distinct questions shown', new Set(seen).size === 5);
    check('quiz: last Next goes to the conclusion', await p.evaluate(() => currentPage === 5));
    check('quiz: no JS errors', errs.length === 0, errs.join(' | '));
    await ctx.close(); }

  await b.close();
  for (const r of R) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.d && !r.ok ? '  [' + r.d + ']' : ''}`);
  const f = R.filter(r => !r.ok).length; console.log(`\nv5 flows (${vw}x${vh}): ${R.length - f}/${R.length} passed`); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
