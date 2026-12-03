// Before/after screenshot capture: node tests/screens.cjs <html> <outdir> [--lowperf]
// Captures every chapter at each viewport, plus wolf poses at fixed timeline points,
// and writes layout.json (page height per chapter: does it fit the screen without scrolling?).
'use strict';
const path = require('path'), fs = require('fs');
const G = require('child_process').execSync('npm root -g').toString().trim();
const pw = require(path.join(G, '@playwright/cli/node_modules/playwright'));
const [file, out] = process.argv.slice(2);
const lowperf = process.argv.includes('--lowperf');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await pw.chromium.launch();
  const layout = {};
  for (const [w, h] of [[1280, 720], [1024, 768], [1920, 1080], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.goto('file://' + path.resolve(file) + (lowperf ? '?lowperf=1' : ''));
    await p.waitForTimeout(300);
    const key = `${w}x${h}`; layout[key] = [];
    for (let i = 0; i < 6; i++) {
      await p.evaluate(n => go(n), i); await p.waitForTimeout(550);
      layout[key].push(await p.evaluate(() => document.documentElement.scrollHeight));
      await p.screenshot({ path: `${out}/${key}-p${i}.png` });
    }
    if (w === 1280 || w === 390) {
      await p.evaluate(() => go(2));
      for (const [mat, sc] of [['straw', 'emergency'], ['sticks', 'limited'], ['bricks', 'plenty']]) {
        await p.evaluate(([m, s]) => { setScenario(s); setMaterial(m); }, [mat, sc]);
        for (const ms of [0, 1900, 3000]) {
          await p.evaluate(([safe, ms]) => { wolfRig.play(safe, false); wolfRig.anims.forEach(a => { a.pause(); a.currentTime = Math.min(ms, a.effect.getTiming().duration); }); }, [mat === 'bricks', ms]);
          await p.waitForTimeout(60);
          await p.locator('#gameview').screenshot({ path: `${out}/${key}-game-${mat}-${String(ms).padStart(4, '0')}.png` });
        }
        await p.evaluate(() => wolfRig.reset());
      }
    }
    await p.close();
  }
  fs.writeFileSync(`${out}/layout.json`, JSON.stringify(layout, null, 1));
  console.log(JSON.stringify(layout));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
