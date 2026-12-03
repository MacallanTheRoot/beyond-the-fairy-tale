# Studio V5.1: verification and fixes (3 Dec 2026)

Starting point: Studio V5 (`index.html`, sprite atlases) as described in `CLAUDE_V5_TASKS.md` and `docs/STUDIO_V5_QA.md`.
Received files are preserved read-only, with checksums, in `backup/round5-v5-as-received/`. Nothing was pushed or uploaded.

**AI character masters:** `wolf-master`, `straw/sticks/bricks-master`, `wolf-idle`, both end poses and the five source clips in
`assets/ai/original_v4_clips/` are byte-identical to the Round 3 originals. The atlases were not re-generated or edited.
Educational text is unchanged; Skip now shows the original sentences (see fix 4).

## How it was tested

All tests ran in real Playwright/Chromium on this computer, against a local static server (and `file://` for the offline copy).
CPU and network limits are DevTools emulation, not the classroom board.

| Tool | What it proves |
|---|---|
| `tests/atlas-playback.cjs` | **Exact** atlas check: every `drawImage()` into the wolf/pig canvas is logged with its atlas cell (= frame) and the house timeline's clock at that moment, then compared with the authored frame start times |
| `tests/ai-sync.cjs` + `ai-sync-analyse.py` | Painted-frame check (screencast): what the class actually sees |
| `tests/v5-flows.cjs` | Classroom flows in Studio/Classic × normal/low-perf: 3 resource settings × their houses, both results, Skip (button + Esc), chapter interruption, missing-atlas fallback, reduced motion, keyboard (1–3, Space, Esc, PgUp/PgDn), touch taps, all 5 quiz questions |
| `tests/regression.cjs --art studio\|classic` | The 77-check suite from earlier rounds (navigation, presenter cues, jury, quiz, layout, offline) |
| `tests/studio.cjs` | 74 Studio checks (art × low-perf × reduced-motion matrix, assets, request budget, toggle lock, fallback), updated for V5's canvas player |
| `tests/perf.cjs --viewport 1280x720 --lowperf [--settle ms]` | Frame pacing and main-thread load under CPU throttling |

## Problems found in V5 and fixed (V5.1)

| # | Problem | Measured (as received) | Fix | Measured (V5.1) |
|---|---|---|---|---|
| 1 | Atlas frames were mapped to time **uniformly** (4300 ms / 42 frames ≈ 102 ms each), but the clips were authored with uneven timing (450 ms opening hold, 31 ms lunge frames) | wolf vs house: huff **350–430 ms early**, reaction **520–1050 ms late** | the authored frame start times (from the original clips) are in the manifest; key poses are always drawn the moment they are reached | every key pose within **0–17 ms** (≤ 1 display frame), normal and low-perf, at 1× and 6× CPU; ≤ 50 ms at 20× |
| 2 | Wolf canvas had its own clock, started a frame or two before the house's Web Animations | constant 0–67 ms lead | the wolf reads the house timeline's clock (one shared clock) | 0–17 ms |
| 3 | First `drawImage()` from a 1792×1536 atlas decoded ~11 MB synchronously, so the page **froze when the wolf started** | worst frame **≈350–420 ms** at 6×, 1.3 s at 20×; avg 53 fps (low-perf, 1280×720) | atlases download after page load, are decoded into `ImageBitmap` when chapter 2 opens (or on first use) and stay decoded | worst frame **67 ms** at 6×, 200–250 ms at 20×; **60 fps** at 6×, 55–57 fps at 20× |
| 4 | **Skip wrote different result sentences** ("…skill, luck, or access to better resources?" / "…motives remain open to interpretation") from a full run | text differed by path | one `outcomeHTML()` for both paths, using the original wording | identical text: full run, Skip button, Esc, reduced motion |
| 5 | Pig escape on a fall was removed in Studio; Skip instead left the pig at 25 % opacity. Classic still shows the escape | inconsistent end states | escape (and brick-house hop) on the reaction beat, as in Classic; Skip/reduced motion show the escaped end pose | same end state for full run, Skip, Esc, reduced motion |
| 6 | Low-perf/reduced-motion idle wolf is the 512 px master, framed taller and lower than atlas frames, so it **popped** (≈ 5 % smaller, feet ≈ 10 px higher) at every run start; pig masters likewise | asset analysis | masters framed to match atlas frame 0 (wolf via CSS, pigs in their transform). Masters untouched | on screen: **+1 px height, 0 px foot line** at the swap |
| 7 | Idle `<img>` kept its drop shadow in low-perf while the canvas had none, so the shadow switched off/on at each swap; canvas/img shadows also differed in normal mode | regression check | identical shadows; none in low-perf | regression 77/77 |
| 8 | Stage grew when the result text appeared (the grid stretches the stage to the panel), shifting every character down | **14 px** at 1280×720, 14–40 px elsewhere (present since V4) | room reserved for the full result sentence | **0 px** at 1280×720, 1366×768, 1280×800, 1024×768; ≤ 1 px at 1440–1920 |
| 9 | Leaving the house game mid-run left "The wolf is huffing and puffing…" next to an idle stage | flow test | status cleared on cancel | flow test passes |
| 10 | `e.target?.id` (optional chaining) is a **syntax error before Chromium 80**: on an old board the whole page script would stop | source scan | plain `&&` | no `?.` / `??` left; script parses |
| 11 | `loadAtlas()` treated 4.5 s **from the start of the download** as failure and cached it; on a slow link Studio switched itself to Classic for the visit even without a click | code review | no failure timer on downloads, no cached failures; sequential preload (attack atlases first); the click waits up to 8 s with a status line, then falls back | fallback test passes |
| 12 | Low-perf cap of 7 fps (143 ms) skipped every other 140 ms build frame (pig builds showed 5 of 8 frames) | 0,1,3,5,7 | cap 8 fps (125 ms): every build frame and every wolf hold is drawn; only fast lunge in-betweens are thinned | all 8 build frames, normal and low-perf |
| 14 | Under the low-perf cap the short wind-up frame before each blow stayed on screen, so the lunge appeared ~125 ms after the gust and the "HUFF!"/"PUFF!" callouts | drawn frames: lunge at ≈1375 / 2725 ms | the first lunge frames (11, 30) are also key poses | lunge drawn at 1317 / 2700 ms (authored 1312 / 2686), normal and low-perf |
| 13 | Canvas 280 px drew 256 px cells scaled up (two resamples); `desynchronized` canvas flag (risky on some GPUs, no benefit at 8–12 fps) | – | 256 px canvas drawn 1:1; flag removed | – |

## 1280×720 Low Performance (classroom priority): measurements

Chromium headless, CPU throttling emulated, median of 3; "settle" = 3 s on the game page before clicking.

| | 6× fps | 6× worst frame | 20× fps | 20× worst frame | wolf key-pose error |
|---|---|---|---|---|---|
| V4 (animated WebP) | 60.1 | 33 ms | 56.5 | 117 ms | not measurable this way |
| V5 as received | 53.4 | **347 ms** | 33.2 | **1333 ms** | −430 … +1050 ms |
| **V5.1** | **59.9** | **67 ms** | **57.0** | 217 ms | **0 … +17 ms** |

Main-thread busy time during the run is higher in V5.1 (≈ 25 % vs 18 % at 6×). V5's freezes weren't main-thread work (they were frame-production stalls), and V5.1 renders 13–60 % more frames in the same time. Per frame the work is about the same (style ≈ 1.0 vs 0.95 ms).

**Not measured:** a real smart board. Emulation doesn't model its GPU, decode threads, memory or browser build. Treat the table as an ordering of versions, not a promise of frame rates.

## Results (final build, `index.html` SHA-256 starts `0502d9a4276b704e`)

| Target | Regression (Studio / Classic) | V5 flows | Studio matrix | Exact atlas playback |
|---|---|---|---|---|
| Source via local HTTP (1280×720, 1024×768, 1920×1080 flows) | 77/77 · 77/77 | 181/181 at each size | 74/74 | key poses 0–17 ms, all build frames, normal + low-perf |
| Source via `file://` | 77/77 (Studio) | – | – | – |
| **Pages release** `release-v5/github-pages` at `/beyond-the-fairy-tale/` (HTTP) | 77/77 · 77/77 | 181/181 | 74/74 | key poses 0–17 ms; 416 requests, all `200`, none outside the prefix, only release files |
| **Offline release** `release-v5/offline` via `file://`, network blocked | 77/77 | 181/181 | – | key poses 0–17 ms |
| V5 as received (same tests) | 77/77 · 77/77 | – | 73/74 (pig escape) | key poses −430 … +1050 ms |

V5 flows cover, per mode (Studio/Classic × normal/low-perf):
- each resource setting enabling the right houses;
- all 6 setting/house combinations with the exact original result text, timing and end pose;
- Skip by button and by Esc (same text and pose as a full run);
- leaving mid-run and returning;
- keys 1–3, Space and Esc.

Plus: the missing-atlas fallback, reduced motion, touch taps (navigation, game, Skip, jury vote and undo), and all 5 quiz questions with per-team scoring.

Visual evidence: `tests/shots/v5-compare/wolf-beats-before-after.png` (as received vs V5.1 at the huff, puff and reaction beats) and `tests/shots/v5-after/sheet-lowperf-1280.png`.

## Release

`tools/build_v5_release.sh` (local only) writes `release-v5/github-pages/` and `release-v5/offline/`:
- `index.html` and `.nojekyll`;
- the 10 scenery SVGs;
- the 12 runtime AI files (4 masters, idle, 2 end poses, 5 atlases).

The build fails if the page references a missing file or if anything unreferenced is included. Not shipped: `original_v4_clips/`, the unused V4 animated clips, `characters-ai/`, backups, tests, logs. Size: 2.3 MB.
To publish: upload the contents of `release-v5/github-pages/` to the Pages branch root. **Not done**: needs your approval.

## Remaining limitations

- Chromium only (Firefox/WebKit not installed here). `createImageBitmap` and canvas playback are supported widely, and old engines fall back to plain images.
- The atlas frames are 256 px (downscaled from the 280 px clips by the V5 tool). On a high-DPI board they're softer than the 512 px masters; regenerating atlases at 280 px is possible but wasn't done, to keep the frames as delivered.
- Inter-frame jitter and anatomy changes inside the AI animation are in the source art (as `STUDIO_V5_QA.md` notes) and weren't edited.
- Reserving room for the result sentence adds a little scrolling at layouts that already scrolled (960×720, 1440×900, 1600×900), and 9 px at 1024×1024.
- GitHub Pages itself wasn't exercised (local static server at a nested path instead).
