# Technical report: round 3, AI Studio edition (3 Dec 2026)

Scope: audit, fix and release `The_Three_Little_Pigs_AI_Studio.html` + `assets/ai/` (the AI artwork is the definitive character art).
Nothing was pushed or uploaded. The original project, Round 2 file, Round 2 release and the AI art were not modified.
The received Studio files are preserved read-only, with checksums, in `backup/round3-studio-as-received/`.

## What the Studio build is

The Round 2 file plus:
- an `ai-art` CSS layer;
- the **Art: STUDIO / CLASSIC** toggle;
- two `<img>` actors (wolf, pig) and four title-screen images;
- an `aiCharacters` controller that swaps WebPs;
- one line in the rig that skips SVG character tracks in Studio mode.

All literary content, game logic, jury, quiz and presenter controls are inherited unchanged. The general suite confirms this (77/77, both art modes).

Assets (2.17 MB, unchanged):
- 4 masters, 512 px;
- wolf idle, 6 × 300 ms;
- wolf attacks: falls 42 frames and stands 44 frames, **both 4300 ms**;
- 3 pig builds, 8 × 140 ms;
- 2 wolf end poses.

All are transparent, with no opaque corners and pig feet steady within ±1 px. The attack frame boundaries land exactly on the rig's beats: huff 1250, recover 1500, inhale 1800, puff 2600, reaction 2950 ms.

## Problems found and fixed

| # | Problem (as received) | Evidence | Fix |
|---|---|---|---|
| 1 | **Pig stuck off-stage** after any straw/sticks run, until a page reload (changing material or Art did nothing) | pig `left` stays +165 px, 1 lingering animation | cancel pig animations in `clear()` |
| 2 | **Wolf ran ~320–330 ms behind the house** on the first click over a 1.5 Mbit/s link (the clip downloaded after the click) | screencast sync analysis | `attack()` returns a promise; the house timeline and outcome timer start only once the clip is decoded ("Getting the wolf ready…" after 0.4 s; Classic fallback after 6 s) |
| 3 | Classic mode still downloaded AI art: 4–5 requests, 232–324 kB; slow-link load 1.9 s vs 0.6 s for Round 2 | request log | images carry `data-src` and get a `src` only while Studio is on |
| 4 | Brick pig's build clip (166 kB) played at page load | `aiPig` = `bricks-building.webp` at start | build clip only after a user choice (`navReady`) |
| 5 | Hidden SVG rig and title scene kept their CSS loops running (`visibility:hidden`) | idle main-thread time | `display:none` |
| 6 | Pig overlapped the house at 1024×768 and 390×844 | screenshots; visible-pixel gap | breakpoints 951–1180 px and ≤650 px |
| 7 | Reduced motion: idle wolf still looped (animated WebP ignores CSS) | matrix test | still master pose when reduced motion or low-perf is on |
| 8 | No fallback if an image can't be shown (old engine, missing file): the wolf just disappeared | blocked-asset test | `error` → switch to CLASSIC for the visit, with an explanation on the Art button |
| 9 | README said 320 px clips and `release/github-pages/` | file inspection | rewritten (`AI_STUDIO_README.md`) |

Restarting the clip: Chromium shares one animation state per image while anything references it. A first preload design kept references, and the next run started mid-clip (caught by the sync test). The preload is therefore sequential (attack clips first), and each preload image is released after loading. Seven consecutive runs now restart at frame 0.

## Measurements

All in headless Chromium 1255 (Playwright 1.66). CPU and network are **emulated**, not real board measurements.

### Wolf/house synchronisation (`tests/ai-sync.cjs` + `ai-sync-analyse.py`)

Method: a test-only patch encodes the rig clock in its colour each frame. DevTools screencast captures composited paints, and each paint's wolf region is matched against every WebP frame composited on the real background. The lag is the rig clock minus the authored start time when each phase is first painted.

| Case | Inhale / huff / inhale 2 / reaction lag | Notes |
|---|---|---|
| As received, local | 0 ms | restarts work (no lingering references) |
| As received, 1.5 Mbit/s, first click | **+317 / +333 ms** | wolf behind house |
| Fixed, local, 7 runs (straw, sticks, bricks, repeats) | 0 ms (one run −17 ms = 1 frame) | |
| Fixed, 1.5 Mbit/s, first click | 0 ms | result after 6.0 s instead of 3.3 s (waits for the clip); later runs 3.3 s |
| Fixed, 6× CPU, normal and low-perf | 0 / −17 ms | |

The "puff" phase reads a constant +200 ms in every run. That's a matcher artifact: the puff frames look the same as the huff lunge. The surrounding phases at 0 ms show the clip plays continuously. Painted-frame evidence: `tests/shots/r3-sync/painted-sync-sheet.png`.

### Main-thread load during the wolf run (`tests/perf.cjs`, 1920×1080, median of 3 (min–max))

| Build / mode | 6× busy | 20× fps | 20× worst frame | Title idle 20× busy |
|---|---|---|---|---|
| Round 2, normal | 64% | 25.7 | 100 ms | 54% |
| Round 2, low perf | 36% | 43.1 | 67 ms | 19% |
| Studio as received | 43% | 38.8 | 50 ms | 65% |
| Studio as received, low perf | 18% | 58.6 | 67 ms | 16% |
| **Studio fixed** | **29%** | **54.2** | 133 ms | 50% |
| **Studio fixed, low perf** | **18%** | **58.3** | 83 ms | 28%* |
| Studio fixed, Classic | 60% | 26.8 | 121 ms | 42% |
| Studio fixed, Classic + low perf | 36% | 44.2 | 77 ms | 19% |

\* Includes the background clip preload, which runs during this window.

**Caveat:** CPU-throttle emulation slows only the main thread. WebP decoding and rasterisation run on other threads, so Studio's advantage here may not carry over to a single- or dual-core board. Rank the modes on the real board.

### Startup (`tests/startup.cjs`, 4× CPU, cold cache, median of 3)

| Page | Fast: req / kB / load | 1.5 Mbit/s: load |
|---|---|---|
| Round 2 | 1 / 73 / 116 ms | 583 ms |
| Studio as received | 7 / 486 / 163 ms | 2344 ms |
| Studio fixed | 11 / 2168† / 136 ms | 2134 ms |
| Studio fixed, low perf | 10 / 2076† / 168 ms | 1633 ms |
| **Studio fixed, Classic** | **1 / 81 / 133 ms** | **641 ms** |

† Includes the background preload of the action clips after `load`. It doesn't delay the page.

### Functional

| Target | General suite (Studio art / Classic art) | Studio matrix |
|---|---|---|
| Source via HTTP | 77/77 · 77/77 | 74/74 (as received: 61/74) |
| Source via `file://` | 77/77 · 77/77 | – |
| Pages release at `/beyond-the-fairy-tale/` (HTTP) | 77/77 · 77/77 | 74/74. 175 requests, all `200`, none outside the prefix |
| Offline release via `file://`, network blocked | 77/77 · 77/77 | 74/74 |
| Round 2 file (unchanged) | 77/77 | – |

The Studio matrix (`tests/studio.cjs`) covers:
- **Modes:** all 8 Art × Low-perf × Reduced-motion combinations (outcome, timing, idle pose, end pose, ambient animation count).
- **Assets:** every image decodes; zero AI requests in Classic.
- **Fixes:** build-clip rules, the pig-return fix, the toggle lock during a run, persistence and URL overrides, and the image-failure fallback.

### Size

| File | Raw | gzip |
|---|---|---|
| HTML as received | 80,185 B | 24,211 B |
| HTML fixed | 82,974 B | 25,333 B |
| AI assets | 2.17 MB | (unchanged) |

Re-encoding the attack clips at quality 80/70 saved only 7–16% (pixel error ≈1/255), so I kept the supplied files.

## Character art review (not changed)

- **Identity:** each pig is told apart mainly by overall colour: yellow (straw), green with a teal kerchief (sticks), blue (bricks). Body shapes are near-identical, and the build clips mime work without showing any straw, sticks or bricks. The title screen and the game still read correctly.
- **Wolf clips:** about 11 px vertical variation in the attack clips. That's in the source art; it reads as part of the motion.
- **Originality check for you:** the AI pigs wear overalls, which the Round 1 guardrails had avoided. A **brick-building pig in blue overalls** is close to a well-known element of Disney's 1933 Practical Pig (no cap or instruments here). I haven't changed the art you designated as definitive, but please judge this before public posting.

## Limitations

- Chromium only. Firefox (its Playwright build isn't installed here) and Safari/WebKit weren't run, and animated-WebP behaviour differs between engines. The automatic Classic fallback covers outright failure, not partial support (for example, only the first frame shown).
- No real smart board, real GitHub Pages, physical clicker or screen-reader session.
- Emulated throttling doesn't model GPU, image-decode threads or the board's browser build.

## Recommended rehearsal on the board

1. Open the Pages URL with `?lowperf=1`, then click "Let the wolf blow!" for straw, sticks and bricks. Watch that the house shakes and collapses exactly when the wolf lunges.
2. Repeat without `?lowperf=1`. If either looks choppy, present with `?lowperf=1`. If Studio looks choppy even then, use `?art=classic&lowperf=1`.
3. Turn off Wi-Fi and open `release-ai-studio/offline/index.html` from the USB stick.
