# Performance

Target: an old, low-powered classroom smart board at 1280×720. **None of these numbers come from the real board.** They are Chromium measurements on a desktop with emulated CPU throttling (DevTools `Emulation.setCPUThrottlingRate` 6× and 20×). A throttled desktop CPU is not a smart board: its GPU, compositor and browser all differ. Use the numbers to compare builds, not to predict the board.

## Payload

| Build | Files | Bytes | Notes |
|---|---|---|---|
| V6 baseline | – | 2,279,863 | before V7 |
| V7 release gate (`d448f37c`) | 32 assets | 2,681,529 | adds fonts (101 kB) and three wolf atlases (about 280 kB) |
| **Public site** (`3331f51c`, `tools/build_dist.sh pages`) | 36 assets | 3,005,033 | adds 4 homepage atlases (306,616 B); no video file; streams it from Cloudflare R2 on click |
| **Offline copy** (`3331f51c`) | 37 assets | 93,172,062 B | as the public site, plus the original video (90,166,410 B, 28.6 s, 1080×1920, about 25 Mbit/s) |

Loading behaviour:

- **Fonts and the title page:** everything needed for the title page loads with the page.
- **Homepage atlases:** about 300 kB, requested 400 ms after `load`. The master drawings show until the atlases are decoded, then cross-fade.
- **Game atlases:** downloaded after `load` and decoded when chapter 2 opens.
- **Video:** `preload="none"`, so not a byte is requested until **Play video** is pressed. The offline copy reads the local file; the public site streams the same file from Cloudflare R2 at about 25 Mbit/s.

The decoded homepage atlases need about 6.5 MB of image memory (wolf 1280×640 and pigs 1024/1024/768×256, RGBA).

## Frame pacing and main-thread load (measured 3 Dec 2026)

**Method.** Each row is the median of 3 runs:

```bash
node tests/perf.cjs <page> --throttle 6,20 --viewport 1280x720 --settle 3000 --intro 12000 [--lowperf]
```

Nothing else ran on the machine during the measurements; the pipeline was paused once between two runs, never during one. Each run samples:

- the title page for one full 12 s homepage loop, starting once its atlases are decoded;
- the straw-house run (3 s).

It records rAF intervals, main-thread busy time (`TaskDuration`), JS heap and DOM nodes. Summary: `python3 -I tests/perf-summary.py tests/perf/v7-final`. Raw JSON is in `tests/perf/v7-final/` (local).

**Sources measured:**

- **V6:** `backup/round7-v6-baseline/index.html`, with its own assets.
- **Final:** four title/house runs (normal 1–2, Low Performance 1–2) used `86000870`. The third run of each, the brick runs and startup used `3331f51c`. They differ only by the chapter-6 network fallback, which these runs never trigger.
- **Release gate:** measured, but **excluded**. Its backup folder has no `assets/`, so it ran without images (8 requests, 132 kB).

Each cell lists avg fps / p95 frame / worst frame / frames over 50 ms / main thread busy.

| CPU | Mode | Title page, V6 | Title page, final (homepage loop) | House run, V6 | House run, final |
|---|---|---|---|---|---|
| 6× | normal | 60.1 / 16.7 / 16.8 ms / 0 / 5.5 % | 60.1 / 16.7 / 16.8 ms / 0 / **19.7 %** | 59.3 / 16.8 / 33.3 ms / 0 / 43.7 % | 58.8 / 16.8 / 33.4 ms / 0 / 49.8 % |
| 6× | Low Performance | 60.1 / 16.7 / 16.8 ms / 0 / 5.3 % | 60.1 / 16.7 / 16.8 ms / 0 / 6.2 % | 59.9 / 16.8 / 33.3 ms / 0 / 22.5 % | 59.9 / 16.8 / 30.9 ms / 0 / 26.9 % |
| 20× | normal | 59.8 / 16.8 / 50 ms / 0 / 22.9 % | 58.7 / 16.8 / **83.3 ms / 3 / 62.2 %** | 42.9 / 50 / 132.1 ms / 4 / 96.6 % | 40.4 / 50 / 112.6 ms / 6 / 93.4 % |
| 20× | Low Performance | 59.9 / 16.8 / 33.4 ms / 0 / 21.7 % | 59.6 / 16.8 / 50 ms / 0 / 23.9 % | 55.6 / 33.3 / 91 ms / 1 / 76.7 % | 52.5 / 33.3 / 108.4 ms / 1 / 85.3 % |

The full brick sequence (`--scenario brick`, 8.5 s, 1 run per cell) gives avg fps / worst frame / frames over 50 ms:

| CPU | V6 normal | Final normal | V6 Low Performance | Final Low Performance |
|---|---|---|---|---|
| 1× | 60.2 / 16.8 ms / 0 | 60.2 / 16.8 ms / 0 | 60.1 / 16.8 ms / 0 | 60.2 / 16.8 ms / 0 |
| 6× | 60.0 / 33.3 ms / 0 | 60.0 / 33.3 ms / 0 | 60.0 / 16.8 ms / 0 | 60.0 / 29.9 ms / 0 |
| 20× | 54.6 / 88.7 ms / 3 | 52.8 / 100.1 ms / 4 | 57.1 / 105.1 ms / 2 | 56.8 / 93.7 ms / 2 |

The JS heap after a run was 1.8–2.6 MB (V6 2.4 MB), with 1,974–2,209 DOM nodes (V6 1,774–1,954).

**Startup** (`tests/startup.cjs`, local HTTP, 4× CPU, median of 3):

| Page | First paint | DOMContentLoaded | Load | Requests / kB, no network limit | Load on the "slow" network profile |
|---|---|---|---|---|---|
| V6 | 124 ms | 192 ms | 255 ms | 12 / 2,165 | 3,201 ms |
| Final | 128 ms | 242 ms | 307 ms | 23 / 2,831 | 3,720 ms |
| Final, `?lowperf=1` | 136 ms | 243 ms | 302 ms | 22 / 2,740 | 3,223 ms |
| Final, `?art=classic&lowperf=1` | 128 ms | 215 ms | 219 ms | 5 / 209 | 1,369 ms |

**What this means**

- **6× CPU:** the final build holds 60 fps everywhere, with no frame over 50 ms. The homepage loop costs main-thread time: 19.7 % busy, against 5.5 % for V6's still title page.
- **20× CPU:** the loop still averages 58.7 fps, but it had 3 frames over 50 ms per 12 s loop (worst 83 ms), and the main thread was 62 % busy. Most of that cost is likely the repaint of the drop-shadowed sprite on each pose change (the wolf breathes every 300 ms). This is the first thing to optimise if the board struggles.
- **Low Performance:** the title page drops to V6 levels (6.2 % and 23.9 % busy).
- **Game and brick sequence:** within about 2–3 fps of V6 at every throttle level.
- **Startup:** first paint is unchanged. Load is about 50 ms later locally and about 0.5 s later on the slow network profile. The homepage atlases themselves are requested only after `load`.

**Bottom line:** on a board that is as slow as 20× throttling, the opening scene may hitch slightly. Press **Low performance**, which makes the scene still and keeps tap reactions as pose swaps. Everything else behaves like V6.

## Low Performance and fallbacks

- **Low Performance:**
  - no ambient loops, filters, camera, shake or walk-on;
  - a still homepage scene, where a tap swaps the pose;
  - character drawing capped at 8 fps, with key poses always drawn.
- **Reduced motion:** still poses and instant results.
- **Classic art (`?art=classic&lowperf=1`):** the lightest mode. It loads no character raster art.

## Rehearsal checklist (real board, before class)

1. Open the offline copy from USB at 1280×720 and press F.
2. **Title page:** does the loop look smooth? If it stutters, press **Low performance**.
3. **Chapter 2:** run bricks, then straw. Check that Skip works.
4. **Chapter 6:** press **Play video**. Check that the sound comes from the board's speakers, at the right volume. Leave the chapter and check that the video stops.
5. Try the clicker: Page Down and Page Up through all 8 chapters.
6. Write down what you see here, next to the emulated numbers.
