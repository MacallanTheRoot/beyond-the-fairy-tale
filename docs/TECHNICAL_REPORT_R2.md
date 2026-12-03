# Technical report: round 2 (3 Dec 2026)

Target: an older, low-powered classroom smart board, mainly through GitHub Pages, with a fully offline fallback.

**State:** all five tasks done. Nothing was pushed or uploaded; no remote repository was touched.

## Deliverables

| Path | What it is |
|---|---|
| `The_Three_Little_Pigs_Interactive.html` | The single source file (edit this) |
| `release/github-pages/index.html` + `.nojekyll` | Minimal Pages release; byte-identical to the source |
| `release/offline/Beyond_the_Fairy_Tale_OFFLINE.html` + README | Offline fallback; byte-identical to the source |
| `release/SHA256SUMS` | Checksums of the release files |
| `tools/build_release.sh` | Rebuilds `release/` from the source and verifies the hashes. Local only |
| `tools/build_prototype.py` | Regenerates the animation lab from the source's `=== RIG ===` blocks |
| `prototype/wolf-huff-prototype.html` | Animation lab (generated): scrubber, speed, lite toggle, lineup |
| `backup/original/`, `backup/round2-start/` | Untouched originals with checksums (both verified OK) |
| `tests/shots/r2-compare/` | Before/after comparison images |

## What changed

1. **Low Performance Mode** (top-bar toggle, `aria-pressed`). It's remembered per computer in `localStorage` (wrapped in try/catch), and `?lowperf=1` / `?lowperf=0` override it from a link.
   - It turns off: ambient CSS animations and transitions (title float, cloud, idle breathing and blinking, page fade); the fixed particle background; drop-shadow filters on the characters, house and title scene; button and sun glows.
   - It thins the wolf sequence to 20 animated parts (from 38).
   - It keeps every story beat, the result text, and all game, jury and quiz mechanics.
   - It's independent of **reduced motion**, which still jumps straight to the final pose and shows the result in about 0.3 s.
2. **Art:** new wolf (moving gold irises, solid brow, cheek and chest ruff, gesturing arm, legs that crouch and sit). Three distinct pig constructions with textual props (straw sprig, **gorse/furze** sprig, trowel). New 4.3 s beat sheet with anticipation and holds. Roof-lift and wall-fold collapse with debris. Different reactions for each outcome and each pig. Details: `ART_DIRECTION.md`.
3. **Audit fixes:**
   - fullscreen button and F key
   - live "/ 0N" page label
   - jury undo (button and Backspace)
   - 24 px progress-dot targets
   - focus kept out of hidden chapters, plus chapter announcements
   - house on the ground line with phone spacing fixed
   - all emoji replaced by inline SVG (title scene, material icons, cloud)

   Details: `AUDIT.md`.
4. **Engine safety:** if a browser can't do `transform-box: view-box`, the game skips the animation and shows the final pose and result, so a very old engine never shows a broken rig. The code is ES2017, with no optional chaining and no `:has()`.

Text check: all six chapters were compared word for word with the original. Every interpretation, date and source is unchanged; only emoji and decorative glyphs were removed.

## Measurements

### Regression (Playwright 1.66, Chromium 1255, headless)

| Target | Result |
|---|---|
| Source file, `file://`, every outside request blocked | **77 / 77** |
| Offline release copy, `file://` | **77 / 77** |
| Pages release served over HTTP at a nested path `/beyond-the-fairy-tale/` (Python `http.server`) | **77 / 77**. Server log: only the document was requested (7×, all `200`); no root-relative or external requests |
| Original file (baseline) | passes all checks that existed before; fails only the new "pig clear of house at 390×844" (gap −31 px), which is the bug fixed here |

The 77 checks cover navigation (buttons, dots, Alt+arrows, Page Up/Down), presenter cues, endings reveal, every game rule, input locking, all three outcomes, Enter key, jury votes, undo, Backspace and reset, the quiz, fullscreen on and off, Low Performance Mode (class, persistence, `?lowperf`, running-animation count, filters, game in lite), focus and announcements, 24 px dot targets, intro scene, correct pig per material, no emoji, no horizontal overflow and no pig/house overlap at 1920×1080, 1280×720, 1024×768 and 390×844, reduced motion, frame pacing, no JS errors, and no network requests.

### Frame pacing and main-thread load: emulated slow CPU

`tests/perf.cjs`, 1920×1080, DevTools `Emulation.setCPUThrottlingRate`. Each cell is the median (min–max) of **3 runs**. "Busy" is main-thread task time divided by the 3 s window.

| | Title page idle, busy | Wolf run, busy | Wolf run fps | Worst frame |
|---|---|---|---|---|
| Before (round-2 start), 6× | 12.5% (10.2–13.3) | 51.4% (50.9–53.1) | 60.2 | 33 ms |
| New, normal, 6× | 14.8% (13.1–15.4) | 65.9% (64.1–67.7) | 60.2 | 33 ms |
| **New, low performance, 6×** | **5.4%** (5.3–5.6) | **38.0%** (36.7–38.5) | 60.4 | **17 ms** |
| Before, 20× | 41.7% (41.1–43.0) | 101% (saturated) | 35.6 (31.4–37.8) | 67 ms |
| New, normal, 20× | 50.7% (42.5–62.8) | 104% (saturated) | **26.6** (25.5–31.1) | **117 ms** |
| **New, low performance, 20×** | **22.8%** (21.2–22.9) | 100% (saturated) | **41.8** (40.0–44.2) | 67 ms |

At 1× (no throttle) all three hold 60 fps with ≤10% busy.

What this means:
- The richer art in **normal mode costs about 30% more main-thread time** than round 1 did.
- **Low Performance Mode is lighter than round 1** on every measure, and at 20× it keeps 42 fps where normal drops to 27.
- The cost is style recalculation of animated SVG parts. An experiment that moved whole-body motion onto the compositor-friendly outer `<svg>` gave no measurable gain (within noise), so I reverted it.

### Load and size

| File | Raw | gzip -9 (what Pages serves) |
|---|---|---|
| Original | 38,201 B | 12,252 B |
| Round 1 | 52,272 B | 16,218 B |
| **Round 2** | **74,457 B** | **22,600 B** |

Rig share in round 2: JS 13.3 KB, pig SVG 8.3 KB, wolf SVG 5.9 KB, CSS 2.2 KB. One HTTP request in total.

## Limitations: read before presenting

- **No real-board measurement.** Every number above comes from headless Chromium on this machine. CPU throttling slows JavaScript and style work but **not** GPU rasterisation, compositing or the board's own browser build. `requestAnimationFrame` timing in headless mode also under-reports raster cost. Treat 20× as a stress ordering ("low-perf is lighter than normal"), not as a prediction for the board.
- **Chromium only.** Firefox and WebKit/Safari weren't run (Playwright's Firefox build isn't installed here, and I didn't download it). Smart boards often run an Android WebView or an old Chrome/Edge. The CSS `scale` property (used only below 950 px wide) needs Chrome 104+; older engines show the house unscaled on narrow screens, which doesn't affect a 1920 px board.
- **GitHub Pages itself wasn't exercised**, only a local static server at a nested path. Pages adds HTTPS and gzip and serves `/favicon.ico` 404s (harmless).
- **Fullscreen** was verified in headless Chromium. Some kiosk-mode board browsers block the Fullscreen API; the button then hides itself or does nothing, and F11 still works.
- No screen-reader session and no physical clicker were tested.

## Recommended rehearsal on the actual board (10 minutes)

1. Open the Pages URL, press Full screen, and step through all six chapters with the clicker.
2. On chapter 2, run straw, sticks and bricks once each in normal mode. If the wolf stutters or the result text appears late, press **Low performance** and repeat.
3. If low performance is needed, present from a link ending in `?lowperf=1`, so it's on even if the browser profile is reset.
4. Pull the network cable or turn off Wi-Fi and open the offline file from a USB stick to confirm the fallback.

## Publishing (not done; needs your approval)

The files to publish are `release/github-pages/index.html` and `release/github-pages/.nojekyll`, at the root of the Pages branch or folder. Nothing was committed, pushed or uploaded.
