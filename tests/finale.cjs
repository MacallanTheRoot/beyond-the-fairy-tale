// V7 finale: chapter 6 (original Cem Yılmaz MP4) and chapter 7 (thank you).
// node tests/finale.cjs <html-or-url> [--shots <dir>]
// Checks the video is the untouched original, never loads or plays before a click, plays with sound, keeps its 9:16
// shape uncropped inside the layout, pauses (and leaves its full screen) when the chapter is left.
'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const arg = process.argv[2], URL = /^https?:/.test(arg) ? arg : 'file://' + path.resolve(arg);
const si = process.argv.indexOf('--shots'), SHOTS = si > 0 ? process.argv[si + 1] : null;
const ORIGINAL = path.join(__dirname, '..', 'assets/videos/cemyilmaz-quoete.mp4');
const ORIGINAL_SHA = 'f8321d2f1f124638b38a67ec2e9f8f75e0a37c1be27981662d3762398b5f612d';
const R = []; const check = (n, ok, d = '') => R.push({ n, ok: !!ok, d: typeof d === 'string' ? d : JSON.stringify(d) });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  // The source video must be byte-identical to the original (and so must any copy this page is served from).
  const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  // (A public clone has no video: it is not redistributed. The check then runs only where the file exists.)
  if (fs.existsSync(ORIGINAL)) check('source video is the untouched original (SHA-256)', sha(ORIGINAL) === ORIGINAL_SHA, sha(ORIGINAL));
  const html = /^https?:/.test(arg) ? null : fs.readFileSync(path.resolve(arg), 'utf8');
  const PUBLIC = /^https?:/.test(arg) ? null : html.includes('id="cemPublic"'); // null: decided after loading
  if (html && !PUBLIC && html.includes('src="assets/videos/cemyilmaz-quoete.mp4"')) { const local = path.join(path.dirname(path.resolve(arg)), 'assets/videos/cemyilmaz-quoete.mp4');
    check('video next to this page is byte-identical to the original', fs.existsSync(local) && sha(local) === ORIGINAL_SHA, local); }
  const b = await pw.chromium.launch();
  async function open(q, opts = {}) {
    const vp = opts.vp || [1280, 720];
    const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
    const media = [], ext = [];
    await ctx.route('**/*', r => { const u = r.request().url(); if (/\.mp4/.test(u)) media.push(u);
      const own = (/^https?:/.test(URL) && u.startsWith(new (require('url').URL)(URL).origin + '/')) || /^https:\/\/[^/]+\/cemyilmaz-quoete\.mp4/.test(u); // page origin, or the hosted video
      if (opts.blockVideo && /\.mp4/.test(u)) { media.push(u); return r.abort('internetdisconnected'); }
      if (!own && !/^(file|https?:\/\/(127\.0\.0\.1|localhost))/.test(u)) { ext.push(u); return r.abort(); } return r.continue(); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL + (URL.includes('?') ? '&' : '?') + q, { waitUntil: 'load' }); await wait(300);
    return { ctx, p, errs, media, ext };
  }
  const vs = p => p.evaluate(() => { const v = document.getElementById('cemVideo');
    return { paused: v.paused, t: +v.currentTime.toFixed(2), muted: v.muted, volume: v.volume, w: v.videoWidth, h: v.videoHeight, ready: v.readyState,
      audio: v.webkitAudioDecodedByteCount || 0, playBtn: !document.getElementById('cemPlay').hidden, fs: document.fullscreenElement ? (document.fullscreenElement.id || document.fullscreenElement.tagName) : null }; });

  // 0. Public (GitHub Pages) build: the video is replaced by a note or a click-to-load YouTube player.
  let isPublic = PUBLIC;
  if (isPublic === null) { const o = await open('art=studio&lowperf=0'); isPublic = await o.p.evaluate(() => !!document.getElementById('cemPublic')); await o.ctx.close(); }
  if (isPublic) {
    const { ctx, p, errs, media, ext } = await open('art=studio&lowperf=0');
    await p.evaluate(() => go(6)); await wait(500);
    const P = await p.evaluate(() => ({ video: document.querySelectorAll('video').length, ref: document.documentElement.outerHTML.includes('assets/videos/'),
      text: document.getElementById('p6').innerText, yt: (document.getElementById('cemPublic').dataset.youtube || '') }));
    check('public build: no <video>, no reference to the MP4', P.video === 0 && !P.ref, P);
    check('public build: title, statement, interpretation note and attribution kept', P.text.includes('A Thought from Cem Yılmaz') && P.text.includes('Preparation does not guarantee success, but it helps us face the unexpected.') && /not a quotation/i.test(P.text) && P.text.includes('Video: Cem Yılmaz'), P.text);
    await wait(800);
    check('public build: nothing requested from other sites before a click', ext.length === 0 && media.length === 0, ext.concat(media));
    if (P.yt) {
      await p.click('#cemLoad'); await wait(300);
      const src = await p.evaluate(() => { const i = document.querySelector('#cemPublic iframe'); return i ? i.src : null; });
      check('public build: click loads the YouTube player (no-cookie domain)', src && src.startsWith('https://www.youtube-nocookie.com/embed/' + P.yt), src);
      await p.keyboard.press('PageDown'); await wait(300);
      check('public build: leaving the chapter removes the player (stops playback)', await p.evaluate(() => !document.querySelector('#cemPublic iframe') && !!document.getElementById('cemLoad')));
    } else check('public build: shows the note that the clip is shown in class from the offline copy', /offline copy/.test(P.text), P.text);
    const box = await p.evaluate(() => { go(6); const f = document.querySelector('.cem-frame').getBoundingClientRect(), bar = document.querySelector('.bottombar').getBoundingClientRect(); return { r: f.width / f.height, bottom: f.bottom, barTop: bar.top }; });
    check('public build: 9:16 frame above the bottom bar', Math.abs(box.r - 9 / 16) < .01 && box.bottom <= box.barTop, box);
    await p.evaluate(() => go(7)); await wait(300);
    check('public build: thank-you chapter', (await p.evaluate(() => document.getElementById('p7').innerText)).includes('Created and Presented by H. Efe Şahinbaş'));
    check('public build: no console errors', errs.every(e => /ERR_FAILED|Failed to load resource/.test(e)), errs.join(' | '));
    if (SHOTS) { await p.evaluate(() => go(6)); await wait(300); await p.screenshot({ path: path.join(SHOTS, '08-cem-yilmaz-public.png') }); }
    await ctx.close(); await b.close();
    for (const r of R) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.ok ? '' : '  ' + r.d}`);
    console.log(`finale (public build): ${R.filter(r => r.ok).length}/${R.length} passed`);
    process.exit(R.every(r => r.ok) ? 0 : 1);
  }

  // 1. Studio, 1280x720: attributes, no loading before the click, playback, leaving.
  {
    const { ctx, p, errs, media } = await open('art=studio&lowperf=0');
    const attrs = await p.evaluate(() => { const v = document.getElementById('cemVideo');
      return { controls: v.controls, preload: v.getAttribute('preload'), autoplay: v.autoplay || v.hasAttribute('autoplay'), muted: v.muted || v.hasAttribute('muted'),
        loop: v.loop, src: v.getAttribute('src'), tracks: v.querySelectorAll('track').length, sources: v.querySelectorAll('source').length }; });
    check('video: native controls, preload="none", no autoplay, not muted, no loop', attrs.controls && attrs.preload === 'none' && !attrs.autoplay && !attrs.muted && !attrs.loop, attrs);
    const remote = /^https:\/\/[^/]+\/cemyilmaz-quoete\.mp4$/.test(attrs.src);
    check(`video: the original file (${remote ? 'hosted copy, public build' : 'local'}), no subtitles or other sources`, (attrs.src === 'assets/videos/cemyilmaz-quoete.mp4' || remote) && attrs.tracks === 0 && attrs.sources === 0, attrs);
    check('chapters: 8, counter shows "/ 08"', await p.evaluate(() => pages.length === 8 && document.getElementById('pagecount').textContent === '01 / 08' && document.querySelectorAll('.dot').length === 8));
    await p.keyboard.press('PageDown'); await p.keyboard.press('PageDown'); await p.keyboard.press('PageDown');
    await p.keyboard.press('PageDown'); await p.keyboard.press('PageDown'); await p.keyboard.press('PageDown'); await wait(400);
    check('Page Down from the conclusion reaches chapter 6 ("A thought from Cem Yılmaz")', await p.evaluate(() => currentPage === 6 && document.getElementById('chapterName').textContent === 'A thought from Cem Yılmaz' && document.getElementById('pagecount').textContent === '07 / 08'));
    const text = await p.evaluate(() => document.getElementById('p6').innerText);
    check('chapter 6: title, the connecting statement and attribution', text.includes('A Thought from Cem Yılmaz') && text.includes('Preparation does not guarantee success, but it helps us face the unexpected.') && text.includes('Video: Cem Yılmaz'), text);
    check('chapter 6: says the statement is our interpretation, not his words', /our interpretation/i.test(text) && /not a quotation/i.test(text) && !/[“"]Preparation/.test(text), text);
    await wait(1500); let s = await vs(p);
    check('before any click: not playing, nothing downloaded, play button visible', s.paused && s.t === 0 && media.length === 0 && s.playBtn && s.ready === 0, { s, media });
    const box = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), f = r(document.querySelector('.cem-frame')), bar = r(document.querySelector('.bottombar')), t = r(document.querySelector('.cem-text'));
      return { f: [f.x, f.y, f.width, f.height].map(Math.round), barTop: Math.round(bar.top), textRight: Math.round(t.right), vw: innerWidth }; });
    check('9:16 frame, uncropped (object-fit: contain), clear of the bottom bar', Math.abs(box.f[2] / box.f[3] - 9 / 16) < .01 && box.f[1] + box.f[3] <= box.barTop && box.f[0] + box.f[2] <= box.vw && box.f[0] >= box.textRight, box);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '08-cem-yilmaz.png') });
    await p.click('#cemPlay'); await p.waitForFunction(() => document.getElementById('cemVideo').currentTime > 0.8, null, { timeout: 20000 }).catch(() => {}); s = await vs(p);
    check('click Play: plays the original 1080x1920 video', !s.paused && s.t > 0.8 && s.w === 1080 && s.h === 1920 && !s.playBtn, s);
    check('plays with its own sound (not muted, full volume, audio decoded)', !s.muted && s.volume === 1 && s.audio > 0, s);
    // Seeking: jump to 20 s (range requests), playback continues from there.
    const seek = await p.evaluate(() => new Promise(res => { const v = document.getElementById('cemVideo'), tm = setTimeout(() => res('timeout'), 20000);
      v.addEventListener('seeked', () => { clearTimeout(tm); setTimeout(() => res({ t: +v.currentTime.toFixed(2), paused: v.paused }), 1200); }, { once: true }); v.currentTime = 20; }));
    check('seeking to 20 s works and playback continues', seek && seek.t >= 20 && seek.t < 23 && !seek.paused, seek);
    check('object-fit keeps the whole picture', await p.evaluate(() => getComputedStyle(document.getElementById('cemVideo')).objectFit === 'contain'));
    // Full screen on the video (user activation from the click above), then leave the chapter.
    await p.evaluate(() => document.getElementById('cemVideo').requestFullscreen()).catch(() => {}); await wait(500); s = await vs(p);
    check('video full screen works', s.fs === 'cemVideo', s);
    await p.keyboard.press('PageDown'); await wait(700); s = await vs(p);
    check('leaving (Page Down in full screen): video paused and full screen left', s.paused && s.fs === null && await p.evaluate(() => currentPage === 7), s);
    const t1 = s.t; await wait(800);
    check('stays paused while away', (await vs(p)).t === t1);
    const thanks = await p.evaluate(() => ({ t: document.getElementById('p7').innerText, last: document.getElementById('next').disabled, count: document.getElementById('pagecount').textContent }));
    check('chapter 7: thank-you text and credit, last chapter', thanks.t.includes('Thank You for Being Part of the Story!') && thanks.t.includes('Thank you to everyone who watched, participated, and shared their thoughts.') && thanks.t.includes('Created and Presented by H. Efe Şahinbaş') && thanks.last && thanks.count === '08 / 08', thanks);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '09-thank-you.png') });
    await p.keyboard.press('PageUp'); await wait(400); s = await vs(p);
    check('return: still paused where it was, controls to resume', s.paused && s.t === t1 && await p.evaluate(() => document.getElementById('cemVideo').controls), s);
    await p.evaluate(() => { const v = document.getElementById('cemVideo'); return v.play(); }); await wait(600);
    await p.evaluate(() => go(0)); await wait(300); s = await vs(p);
    check('leaving by a chapter dot / go(): paused', s.paused, s);
    // App full screen stays usable around the video.
    await p.evaluate(() => go(6)); await p.click('#fsToggle'); await wait(400);
    const appFs = await p.evaluate(() => !!document.fullscreenElement && document.fullscreenElement === document.documentElement);
    await p.evaluate(() => document.getElementById('cemVideo').requestFullscreen()).catch(() => {}); await wait(400);
    const vidFs = (await vs(p)).fs; await p.evaluate(() => document.exitFullscreen()).catch(() => {}); await wait(400);
    const back = await p.evaluate(() => document.fullscreenElement === document.documentElement);
    check('app full screen -> video full screen -> back to app full screen', appFs && vidFs === 'cemVideo' && back, { appFs, vidFs, back });
    await p.evaluate(() => document.exitFullscreen()).catch(() => {}); await wait(300);
    check('earlier chapters unaffected: quiz last button still goes to the conclusion', await p.evaluate(() => { go(4); return typeof nextQuestion === 'function'; }) && await p.evaluate(() => { qi = questions.length - 1; answered = true; nextQuestion(); return currentPage === 5; }));
    check('no console errors', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }
  // 1b. Network unavailable: one automatic retry, then the fallback message with Try again.
  {
    const { ctx, p, errs, media } = await open('art=studio&lowperf=0', { blockVideo: true });
    await p.evaluate(() => go(6)); await wait(300); await p.click('#cemPlay');
    await p.waitForFunction(() => !document.getElementById('cemFallback').hidden, null, { timeout: 15000 }).catch(() => {});
    const F = await p.evaluate(() => ({ fb: !document.getElementById('cemFallback').hidden, text: document.getElementById('cemFallback').innerText,
      play: !document.getElementById('cemPlay').hidden, retry: !!document.getElementById('cemRetry').offsetParent }));
    check('no network: fallback message and Try again shown, Play hidden (after one automatic retry)', F.fb && /could not load/.test(F.text) && /offline classroom copy/.test(F.text) && F.retry && !F.play && media.length >= 2, { F, attempts: media.length });
    await p.click('#cemRetry'); await wait(200);
    check('Try again: tries to load again', media.length >= 3, media.length);
    await p.evaluate(() => go(7)); await p.evaluate(() => go(6)); await wait(200);
    check('no network: no script errors (only the failed loads)', errs.every(e => /ERR_|Failed to load resource/.test(e)), errs.join(' | '));
    await ctx.close();
  }

  // 2. Modes and viewports: layout fits, nothing plays by itself.
  for (const [q, vp, label, reduce] of [['art=classic&lowperf=0', [1280, 720], 'Classic 1280x720'], ['art=studio&lowperf=1', [1280, 720], 'low perf 1280x720'],
    ['art=studio&lowperf=0', [1280, 720], 'reduced motion 1280x720', true], ['art=studio&lowperf=0', [1920, 1080], 'Studio 1920x1080'],
    ['art=studio&lowperf=0', [1024, 768], 'Studio 1024x768'], ['art=studio&lowperf=0', [390, 844], 'Studio 390x844']]) {
    const { ctx, p, errs, media } = await open(q, { vp, reduce });
    await p.evaluate(() => go(6)); await wait(600);
    const L = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), f = r(document.querySelector('.cem-frame')), bar = r(document.querySelector('.bottombar'));
      const sticky = getComputedStyle(document.querySelector('.bottombar')).position;
      const btn = r(document.getElementById('cemPlay')), hit = document.elementFromPoint(btn.x + btn.width / 2, btn.y + btn.height / 2);
      return { f: [f.x, f.y, f.width, f.height].map(Math.round), barTop: Math.round(bar.top), sticky, vw: innerWidth, docH: document.documentElement.scrollHeight, vh: innerHeight, playHit: !!(hit && hit.closest('#cemPlay')) }; });
    const ratio = Math.abs(L.f[2] / L.f[3] - 9 / 16) < .01, inside = L.f[0] >= 0 && L.f[0] + L.f[2] <= L.vw;
    const clear = vp[0] <= 650 ? true : L.f[1] + L.f[3] <= L.barTop; // phones scroll the chapter; the bar is sticky there
    check(`${label}: 9:16 video fits the layout${vp[0] <= 650 ? ' (scrolls on a phone)' : ', above the bottom bar'}`, ratio && inside && clear, L);
    if (vp[0] > 650) check(`${label}: Play button visible and not covered`, L.playHit, L);
    await wait(800); check(`${label}: nothing loads or plays by itself`, media.length === 0 && (await vs(p)).paused, media);
    await p.evaluate(() => go(7)); await wait(400);
    const T = await p.evaluate(() => { const c = document.querySelector('.thanks-card').getBoundingClientRect(), bar = document.querySelector('.bottombar').getBoundingClientRect(); return { bottom: Math.round(c.bottom), barTop: Math.round(bar.top), right: Math.round(c.right), vw: innerWidth }; });
    check(`${label}: thank-you card fits`, T.right <= T.vw && (vp[0] <= 650 || T.bottom <= T.barTop), T);
    if (SHOTS && vp[0] !== 1280) { await p.evaluate(() => go(6)); await wait(300); await p.screenshot({ path: path.join(SHOTS, `08-cem-yilmaz-${vp.join('x')}.png`) }); }
    check(`${label}: no console errors`, errs.length === 0, errs.join(' | '));
    await ctx.close();
  }
  await b.close();
  for (const r of R) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.n}${r.ok ? '' : '  ' + r.d}`);
  console.log(`finale: ${R.filter(r => r.ok).length}/${R.length} passed`);
  process.exit(R.every(r => r.ok) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
