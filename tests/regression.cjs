// Regression + offline test for "Beyond the Fairy Tale".
// Usage: node tests/regression.cjs <path-to-html> [--shots <dir>] [--browser chromium|firefox]
// Runs fully offline: every non-file:// request is blocked and reported as a failure.
'use strict';
const path = require('path');
const { execSync } = require('child_process');
const G = execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));

const args = process.argv.slice(2);
const isHttp = /^https?:/.test(args[0]);
const file = isHttp ? null : path.resolve(args[0]);
const shotsDir = args.includes('--shots') ? path.resolve(args[args.indexOf('--shots') + 1]) : null;
const browserName = args.includes('--browser') ? args[args.indexOf('--browser') + 1] : 'chromium';
const artMode = args.includes('--art') ? args[args.indexOf('--art') + 1] : null; // studio | classic (AI Studio build only)
const URL = isHttp ? args[0] : 'file://' + file;
const ORIGIN = isHttp ? new (require('url').URL)(args[0]).origin : null;

const results = [];
function check(name, ok, detail = '') { results.push({ name, ok: !!ok, detail }); }

(async () => {
  const browser = await pw[browserName].launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') || (ORIGIN && u.startsWith(ORIGIN + '/'))) return r.continue();
    external.push(u); return r.abort();
  });
  await page.goto(URL);
  if (artMode) { await page.evaluate(m => localStorage.setItem('bft-art', m === 'studio' ? '1' : '0'), artMode); await page.reload(); }
  const isStudio = () => page.evaluate(() => document.documentElement.classList.contains('ai-art'));
  const txt = async s => (await page.locator(s).first().textContent()).trim();
  const current = () => page.evaluate(() => [...document.querySelectorAll('.page')].findIndex(p => p.classList.contains('current')));
  const shot = async n => { if (shotsDir) await page.screenshot({ path: path.join(shotsDir, n + '.png') }); };

  // --- Navigation
  check('starts on page 0', (await current()) === 0);
  check('prev disabled on first page', await page.locator('#prev').isDisabled());
  await shot('00-intro');
  await page.click('#next');
  check('Next goes to page 1', (await current()) === 1);
  const pageCount = await page.evaluate(() => pages.length), last = pageCount - 1; // 8 chapters since the V7 finale
  check('page counter updates', (await txt('#pagecount')) === '02 / ' + String(pageCount).padStart(2, '0'));
  check('chapter name updates', (await txt('#chapterName')) === 'The hidden endings');
  await page.keyboard.press('Alt+ArrowRight');
  check('Alt+Right advances', (await current()) === 2);
  await page.keyboard.press('Alt+ArrowLeft');
  check('Alt+Left goes back', (await current()) === 1);
  await page.locator('.dot').nth(last).click();
  check('progress dot jumps to last page', (await current()) === last);
  check('next disabled on last page', await page.locator('#next').isDisabled());
  await page.locator('.dot').nth(1).click();

  // --- Presenter cues
  await page.click('#noteToggle');
  check('presenter cues turn on', (await txt('#noteToggle')).includes('ON') && await page.locator('#p1 .host-notes').isVisible());
  await page.click('#noteToggle');
  check('presenter cues turn off', !(await page.locator('#p1 .host-notes').isVisible()));

  // --- Endings reveal
  await page.click('#revealOld');
  check('old ending reveals', await page.locator('#oldreveal').isVisible() && (await txt('#revealOld')) === 'Hide the ending');
  await page.click('#revealNew');
  check('new ending reveals', await page.locator('#newreveal').isVisible());
  await page.click('#revealOld');
  check('old ending hides again', !(await page.locator('#oldreveal').isVisible()));
  await shot('01-endings');

  // --- House builder
  await page.locator('.dot').nth(2).click();
  check('bricks selected by default', await page.locator('[data-mat=bricks]').evaluate(b => b.classList.contains('selected')));
  await page.click('[data-sc=limited]');
  check('tight budget disables bricks', await page.locator('[data-mat=bricks]').isDisabled());
  check('tight budget falls back to sticks', await page.locator('[data-mat=sticks]').evaluate(b => b.classList.contains('selected')));
  check('status text for tight budget', (await txt('#buildStatus')).startsWith('You have 2 coins and 2 days.'));
  await page.click('[data-sc=emergency]');
  check('emergency disables sticks and bricks', await page.locator('[data-mat=sticks]').isDisabled() && await page.locator('[data-mat=bricks]').isDisabled());
  check('emergency falls back to straw', await page.locator('[data-mat=straw]').evaluate(b => b.classList.contains('selected')));
  check('emergency status singular grammar', (await txt('#buildStatus')).startsWith('You have 1 coin and 1 day.'));

  // straw -> falls
  await page.click('#wolfBtn');
  check('wolf button locked during test', await page.locator('#wolfBtn').isDisabled());
  await page.click('[data-sc=plenty]', { force: true });
  check('scenario locked during test', await page.locator('[data-sc=emergency]').evaluate(b => b.classList.contains('on')));
  await page.waitForTimeout(900); await shot('02-blow-mid');
  await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
  check('straw house falls', (await txt('#outcome')).includes('HOUSE FALLS'));
  check('wolf button re-enabled', !(await page.locator('#wolfBtn').isDisabled()));
  await page.waitForTimeout(400); await shot('03-straw-falls');

  // bricks -> stands
  await page.click('[data-sc=plenty]');
  await page.click('[data-mat=bricks]');
  check('outcome cleared after changing build', (await txt('#outcome')) === '');
  await page.click('#wolfBtn');
  await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
  check('brick house stands', (await txt('#outcome')).includes('HOUSE STANDS'));
  await page.waitForTimeout(400); await shot('04-brick-stands');
  // replay same build
  await page.click('#wolfBtn');
  await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
  check('replay of same build works', (await txt('#outcome')).includes('HOUSE STANDS'));

  // --- Jury
  await page.locator('.dot').nth(3).click();
  await page.locator('.ballot').nth(0).click();
  await page.locator('.ballot').nth(2).click();
  await page.keyboard.press('3');
  check('votes total = 3', (await txt('#voteTotal')) === '3');
  check('C = 67%', (await txt('#pc2')) === '67%');
  await page.getByText('Reset votes').click();
  check('votes reset', (await txt('#voteTotal')) === '0');

  // --- Quiz
  await page.locator('.dot').nth(4).click();
  check('quiz shows Q1', (await txt('#qCounter')) === 'Question 1 of 5');
  await page.locator('.quiz-option').nth(1).click(); // correct
  check('correct answer scores team A', (await txt('#scoreA')) === '10');
  await page.click('#qNext');
  check('team auto-switches to B', await page.locator('#tb').evaluate(b => b.classList.contains('on')));
  await page.locator('.quiz-option').nth(0).click(); // wrong
  check('wrong answer no score', (await txt('#scoreB')) === '0');
  for (let i = 0; i < 3; i++) { await page.click('#qNext'); await page.locator('.quiz-option').nth(0).click(); }
  await page.click('#qNext');
  check('final quiz button goes to conclusion', (await current()) === 5);
  await page.locator('.dot').nth(4).click();
  await page.getByText('Restart challenge').click();
  check('quiz restarts', (await txt('#qCounter')) === 'Question 1 of 5' && (await txt('#scoreA')) === '0');

  // --- Round 2: classroom controls, low performance mode, accessibility (only if present)
  if (await page.locator('#perfToggle').count()) {
    await page.locator('.dot').nth(0).click();
    check('top-bar label follows page (/ 01)', (await txt('#pageNo')) === '/ 01');
    await page.getByText('Enter the story').click();
    check('top-bar label follows page (/ 02)', (await txt('#pageNo')) === '/ 02');
    check('focus moves to new heading when its button is hidden', await page.evaluate(() => document.activeElement === document.querySelector('#p1 h2')));
    check('chapter announced to screen readers', (await txt('#announcer')) === 'Chapter 2 of ' + (await page.evaluate(() => pages.length)) + ': The hidden endings');
    await page.click('#next');
    check('focus stays on Next (still visible) after Next', await page.evaluate(() => document.activeElement.id === 'next'));
    const dotSizes = await page.$$eval('.dot', ds => ds.map(d => { const r = d.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    check('progress dots are >= 24 px touch targets', Math.min(...dotSizes) >= 24, `min=${Math.min(...dotSizes)}px`);
    // jury undo
    await page.locator('.dot').nth(3).click();
    check('undo disabled with no votes', await page.locator('#undoVote').isDisabled());
    await page.locator('.ballot').nth(0).click(); await page.locator('.ballot').nth(2).click(); await page.locator('.ballot').nth(2).click();
    await page.click('#undoVote');
    check('undo removes only the last vote', (await txt('#voteTotal')) === '2' && (await txt('#pc2')) === '50%');
    await page.keyboard.press('Backspace');
    check('Backspace undoes on the jury page', (await txt('#voteTotal')) === '1' && (await txt('#pc0')) === '100%');
    await page.getByText('Reset votes').click();
    // fullscreen control
    check('fullscreen button visible', await page.locator('#fsToggle').isVisible());
    await page.click('#fsToggle'); await page.waitForTimeout(300);
    const fsOn = await page.evaluate(() => !!document.fullscreenElement);
    check('fullscreen button enters full screen', fsOn && (await txt('#fsToggle')) === 'Exit full screen');
    await page.keyboard.press('f'); await page.waitForTimeout(300);
    check('F key leaves full screen', !(await page.evaluate(() => !!document.fullscreenElement)));
    // low performance mode
    await page.locator('.dot').nth(0).click();
    const animsNormal = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    await page.click('#perfToggle');
    check('low-perf toggle sets class + aria-pressed', await page.evaluate(() => document.documentElement.classList.contains('lowperf')) && (await page.getAttribute('#perfToggle', 'aria-pressed')) === 'true');
    const animsLow = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    check('low-perf stops ambient animations', animsLow === 0, `normal=${animsNormal}, lowperf=${animsLow}`);
    await page.reload();
    check('low-perf choice persists after reload', await page.evaluate(() => document.documentElement.classList.contains('lowperf')));
    await page.locator('.dot').nth(2).click();
    check('low-perf removes stage filters (visible characters)', await page.evaluate(() => ['#wolfRig', '#pigRig', '#aiWolf', '#aiPig'].map(q => document.querySelector(q)).filter(e => e && e.getClientRects().length).every(e => getComputedStyle(e).filter === 'none')));
    await page.click('[data-sc=emergency]'); await page.click('#wolfBtn');
    await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
    check('game works in low-perf mode (straw falls)', (await txt('#outcome')).includes('HOUSE FALLS'));
    await page.goto(URL + '?lowperf=0');
    check('?lowperf=0 overrides saved choice', !(await page.evaluate(() => document.documentElement.classList.contains('lowperf'))));
    await page.goto(URL + '?lowperf=1');
    check('?lowperf=1 turns it on', await page.evaluate(() => document.documentElement.classList.contains('lowperf')));
    await page.click('#perfToggle'); // leave it OFF (saved) for the remaining checks
    await page.goto(URL);
    // art: intro scene, pig per material, no emoji glyphs anywhere in the UI
    if (await isStudio()) { await page.waitForFunction(() => [...document.querySelectorAll('.ai-intro img')].every(i => i.complete), null, { timeout: 10000 });
      check('Studio title shows wolf + 3 pigs (all loaded, visible)', await page.$$eval('.ai-intro img', ims => ims.length === 4 && ims.every(i => i.naturalWidth > 0 && i.getClientRects().length > 0))); }
    else check('intro scene has wolf + 3 pigs + 3 icons', await page.$$eval('#introScene > *', n => n.length) === 7);
    await page.locator('.dot').nth(2).click();
    for (const [sc, mat] of [['emergency', 'straw'], ['limited', 'sticks'], ['plenty', 'bricks']]) {
      await page.click(`[data-sc=${sc}]`); await page.click(`[data-mat=${mat}]`);
      if (await isStudio()) {
        const st = await page.evaluate(() => ({ file: document.getElementById('aiPig').dataset.file, rigHidden: getComputedStyle(document.getElementById('pigRig')).display === 'none' }));
        check(`Studio shows the ${mat} pig for ${mat}`, st.rigHidden && st.file.startsWith(mat + '-'), JSON.stringify(st));
      } else {
        const shown = await page.$$eval('#pigRig .pg', gs => gs.filter(g => getComputedStyle(g).display !== 'none').map(g => g.id));
        check(`only the ${mat} pig is shown for ${mat}`, shown.length === 1 && shown[0] === 'p-' + mat, shown.join(','));
      }
    }
    const emoji = await page.evaluate(() => { const t = document.body.innerText + [...document.querySelectorAll('*')].map(e => getComputedStyle(e, '::before').content + getComputedStyle(e, '::after').content).join(''); return (t.match(/[\p{Emoji_Presentation}\u2601]/gu) || []).join(' '); });
    check('no emoji glyphs in UI text or pseudo-content', emoji === '', emoji);
    await page.goto(URL);
  }

  // --- Hooks for the new animation (only checked if present)
  const hasRig = await page.locator('#wolfRig').count();
  if (hasRig) {
    await page.locator('.dot').nth(2).click();
    check('wolf rig is an inline SVG', await page.locator('#wolfRig').evaluate(e => e.tagName.toLowerCase() === 'svg'));
    // frame pacing during a run
    await page.click('[data-sc=emergency]');
    const pacing = await page.evaluate(() => new Promise(res => {
      const t = []; let start = performance.now();
      document.getElementById('wolfBtn').click();
      function f(now) { t.push(now); if (now - start < 2500) requestAnimationFrame(f); else res(t); }
      requestAnimationFrame(f);
    }));
    const d = pacing.slice(1).map((v, i) => v - pacing[i]);
    const longFrames = d.filter(x => x > 50).length;
    check('frame pacing: no frames > 50 ms during animation', longFrames === 0, `frames=${d.length}, max=${Math.max(...d).toFixed(1)}ms, >50ms=${longFrames}`);
    await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
    await page.click('[data-sc=plenty]'); await page.click('[data-mat=bricks]');
    // keyboard: Space/Enter on focused button still triggers
    await page.focus('#wolfBtn'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
    check('keyboard Enter runs the wolf test', (await txt('#outcome')).includes('HOUSE STANDS'));
    // presenter clicker keys
    await page.locator('.dot').nth(1).click();
    await page.keyboard.press('PageDown');
    check('PageDown (presenter clicker) advances', (await current()) === 2);
    await page.keyboard.press('PageUp');
    check('PageUp (presenter clicker) goes back', (await current()) === 1);
    // reduced motion still produces an outcome quickly
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.dot').nth(2).click();
    const t0 = Date.now(); await page.click('#wolfBtn');
    await page.waitForFunction(() => /HOUSE (STANDS|FALLS)/.test(document.getElementById('outcome').textContent), null, { timeout: 10000 });
    check('reduced motion: outcome within 1.5 s', Date.now() - t0 < 1500, `${Date.now() - t0} ms`);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }

  // --- Responsive / overflow
  for (const [w, h] of [[1920, 1080], [1280, 720], [1024, 768], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.locator('.dot').nth(2).click();
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`no horizontal overflow at ${w}x${h}`, ov <= 0, `overflow=${ov}px`);
    const gap = await page.evaluate(() => { const h = document.querySelector('#house .house-wall').getBoundingClientRect(), ai = document.getElementById('aiPig');
      if (ai && ai.getClientRects().length) { const r = ai.getBoundingClientRect(), m = { straw: 442, sticks: 408, bricks: 440 }[(ai.dataset.file || 'bricks').split('-')[0]]; return Math.round(r.left + (512 - m) / 512 * r.width - h.right); } // mirrored art: visible pixels start at (512-maxX)/512
      const p = document.getElementById('pigRig') || document.querySelector('.gameview .pig'); const r = p.getBoundingClientRect(); return Math.round(r.left - h.right); });
    check(`pig clear of house at ${w}x${h}`, gap >= 0, `gap=${gap}px`);
    await shot(`10-game-${w}x${h}`);
  }

  check('no JS errors', errors.length === 0, errors.join(' | '));
  check('no network requests (offline-safe)', external.length === 0, external.join(', '));
  await browser.close();

  const failed = results.filter(r => !r.ok);
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
  console.log(`\n${browserName}: ${results.length - failed.length}/${results.length} passed`);
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
