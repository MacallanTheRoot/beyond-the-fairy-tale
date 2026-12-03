# Performance

Target: an old, low-powered classroom smart board at 1280×720. **None of these numbers come from the real board.** They are Chromium measurements on a desktop with emulated CPU throttling (DevTools `Emulation.setCPUThrottlingRate` 6× and 20×). A throttled desktop CPU is not a smart board: its GPU, compositor and browser all differ. Use the numbers to compare builds, not to predict the board.

## Payload

| Build | Files | Bytes | Notes |
|---|---|---|---|
| V6 baseline | – | 2,279,863 | before V7 |
| V7 release gate (`d448f37c`) | 32 assets | 2,681,529 | adds fonts (101 kB) and three wolf atlases (about 280 kB) |
| **Public site** (`08c31341`, `tools/build_dist.sh pages`) | 36 assets | 3,004,100 | adds 4 homepage atlases (306,616 B); no video |
| **Offline copy** (`08c31341`) | 37 assets | about 93.2 MB | as the public site, plus the original video (90,166,410 B, 28.6 s, 1080×1920, about 25 Mbit/s) |

Loading behaviour:

- **Fonts and the title page:** everything needed for the title page loads with the page.
- **Homepage atlases:** about 300 kB, requested 400 ms after `load`. The master drawings show until the atlases are decoded, then cross-fade.
- **Game atlases:** downloaded after `load` and decoded when chapter 2 opens.
- **Video:** `preload="none"`, so not a byte is requested until **Play video** is pressed.

The decoded homepage atlases need about 6.5 MB of image memory (wolf 1280×640 and pigs 1024/1024/768×256, RGBA).

## Frame pacing and main-thread load

Method: `node tests/perf.cjs <page> --throttle 6,20 --viewport 1280x720 --settle 3000 --intro 12000 [--lowperf]`, 3 repetitions per row, run with nothing else on the machine. The script samples:

- the title page for one full 12 s homepage loop, starting once its atlases are decoded;
- the straw-house run.

It records rAF intervals, main-thread busy time (`TaskDuration`), JS heap and DOM nodes. Summary: `python3 -I tests/perf-summary.py tests/perf/v7-homepage`.

**Status:** a release-gate measurement taken earlier was discarded, because other test suites ran on the machine at the same time. The clean remeasurement of V6, the release gate and the final source starts after the first publication. Its results replace this paragraph.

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
