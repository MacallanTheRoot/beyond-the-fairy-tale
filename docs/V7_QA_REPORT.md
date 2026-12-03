# V7 QA report

All results are local runs: Playwright 1.x with its bundled Chromium 159 on Linux. Nothing here was measured on the classroom smart board, and Firefox and Safari were not run.

## Sources tested

| Source | SHA-256 (first 16) | What it is |
|---|---|---|
| Release gate | `d448f37c1325633e` | V7 storybook + slice + quiz review; snapshot in `backup/round7-v7-pre-homepage/` (local) |
| Integrated | `f3b3c6ba345d3a1d` | gate + homepage scene (`tools/patch_v7_homepage.py`) + chapters 6–7 (`tools/patch_v7_finale.py`) |
| First publication | `08c313413d4cd812` | integrated + one CSS fix: the **Play video** button radius (999 px → 6 px), found by the unslop audit |
| Walk-on fix | `860008708566373b` | + walk-on atlas preloaded first (`tools/patch_v7_preload.py`), found on live GitHub Pages |
| **Final** | `3331f51cb71d8607` | + chapter-6 network fallback (`tools/patch_v7_video_fallback.py`); the public build streams the video from Cloudflare R2 |

## Commands

```bash
node tests/regression.cjs <page> --art studio|classic   # 77 checks
node tests/v5-flows.cjs <page> --viewport WxH            # 189 classroom flows (Studio/Classic × normal/low-perf, reduced motion, touch, keyboard)
node tests/studio.cjs <page>                              # 82 checks (art × low-perf × reduced motion)
node tests/v7-slice.cjs <page>                            # 30 checks: walk-on, brick exit, every cancel path
node tests/hero-scene.cjs <page>                          # 64 checks: homepage scene
node tests/finale.cjs <page>                              # 51 checks (offline/local build) or 8–9 checks (public build)
node tests/atlas-playback.cjs file://$PWD/<page>          # frame-vs-clock sync per atlas
node tests/contrast-audit.cjs <page> WxH                  # WCAG AA text contrast, every chapter
node tests/unslop-audit.cjs <page>
bash tools/build_dist.sh [pages|offline]
python3 -I tests/doc-links.py
```

`<page>` is a file path (`file://`) or an HTTP URL. Raw outputs are in `tests/results-v7/` (local, not committed).

## Results

### Release gate source (`d448f37c`), 3 Dec 2026

| Suite | 1280×720 | 1024×768 | 1920×1080 | 390×844 |
|---|---|---|---|---|
| Flows | 189/189 | 189/189 | 189/189 | 189/189 |
| Contrast (failures) | 0 / 264 | 0 / 264 | 0 / 264 | 0 / 248 |

Also:

- regression: 77/77 in Studio, 77/77 in Classic;
- Studio matrix: 74/74;
- slice: 30/30;
- atlas sync: every key pose within 0–17 ms;
- unslop audit: clean.

Release build `v7-20261203-d448f37c`: 32 assets, 2,681,529 B.

| Build tested | Regression (Studio, Classic) | Flows | Slice | Studio matrix | Atlas |
|---|---|---|---|---|---|
| Pages copy at `/beyond-the-fairy-tale/` (HTTP) | 77/77, 77/77 | 189/189 | 30/30 | 74/74 | OK |
| Offline copy (`file://`, network blocked) | 77/77 | 189/189 | 30/30 | – | – |

The Pages server log showed 737 × `200` and 3 × `304`, with no request outside the prefix.

### Final source (`08c31341`; `f3b3c6ba` where marked)

| Suite | Result |
|---|---|
| Regression, Studio / Classic | 77/77 · 77/77 |
| Studio matrix | 82/82 |
| Homepage scene | 64/64 |
| Finale (video and thank-you) | 51/51 |
| Slice | 30/30 |
| Flows 1280×720 | 189/189 |
| Flows 1024×768 · 1920×1080 · 390×844 (`f3b3c6ba`) | 189/189 · 189/189 · 189/189 |
| Contrast, 4 viewports | 0 failures (300 elements; 280 at 390×844) |
| Atlas sync (`f3b3c6ba`) | OK |
| Unslop audit | clean |

The two sources differ only by one `border-radius` value.

### Public build (`tools/build_dist.sh pages`, from a clean `git archive`, as CI builds it)

The build has 36 assets, 3,004,100 B, and no video. It was served at a nested `/beyond-the-fairy-tale/` path over HTTP:

| Suite | Result |
|---|---|
| Regression, Studio / Classic | 77/77 · 77/77 |
| Homepage scene | 64/64 |
| Finale, public variant | 8/8 |
| Flows 1280×720 | 189/189 |
| Slice | 30/30 |
| Studio matrix | 82/82 |

The server log showed 958 × `200` and 5 × `304`, with no request outside the prefix. The YouTube variant was checked with a dummy video id: nothing loads before the click, a click loads the no-cookie player, and leaving the chapter removes it (9/9).

### Live GitHub Pages (https://macallantheroot.github.io/beyond-the-fairy-tale/, build `08c31341`)

| Suite | Result |
|---|---|
| Regression, Studio / Classic | 76/77 · 77/77; then Studio 77/77 on two reruns |
| Homepage scene | 64/64 |
| Finale, public variant | 8/8 |
| Flows 1280×720 | 189/189 |
| Slice | 29/30, reproducible |

The one Studio regression failure was a single 50.1 ms frame against a 50 ms limit. It did not recur on two reruns.

The slice failure was the walk-on not playing on entering chapter 2, 2.5 s after load. Over a real network, the walk atlas (103 kB) was queued behind the two house atlases (1.36 MB), and the walk-on waits only 600 ms for it. Fixed by preloading the walk atlas first.

On `86000870` locally:

| Suite | Result |
|---|---|
| Slice | 30/30 |
| Studio matrix | 82/82 |
| Regression, Studio / Classic | 77/77 · 77/77 |
| Flows 1280×720 | 189/189 |
| Homepage scene | 64/64 |
| Finale | 51/51 |
| Atlas sync | OK |

The fix was deployed as `86000870` (commit `c437e3e`). On the live site the slice test then passed 30/30 on three consecutive runs.

### Cloudflare R2 video (public build) and network fallback (`3331f51c`)

The object is https://pub-a9422d6480634cc4898df84db2b2dfa8.r2.dev/cemyilmaz-quoete.mp4.

- **Type and size:** `Content-Type: video/mp4`, 90,166,410 B.
- **Same bytes:** ETag `84f23e1b202d770315d571519100a825` equals the MD5 of the local original.
- **Seeking:** range requests answer `206 Partial Content`, with `Accept-Ranges: bytes`.
- **CORS:** none sent; a plain `<video src>` doesn't need it.

Reliability from the test machine was poor:

- 8 of 12 `curl` connections were reset during the TLS handshake;
- in 5 Chromium playbacks, 1 failed and 1 took 6.2 s to start;
- the other 4 played 1080×1920 with audio and seeked to 20 s correctly.

Cloudflare documents `r2.dev` as rate-limited and not meant for production.

| Run | Result |
|---|---|
| Source: regression, Studio / Classic | 77/77 · 77/77 |
| Source: flows 1280×720 | 189/189 |
| Source: homepage scene | 64/64 |
| Source: finale | 55/55 |
| Source: Studio matrix | 82/82 |
| Source: slice | 30/30 |
| Source: contrast | 0 failures |
| Source: unslop audit | clean |
| Public build from `git archive`, nested HTTP, real R2 video: regression, Studio / Classic | 77/77 · 77/77 |
| Public build: flows | 189/189 |
| Public build: homepage scene | 64/64 |
| Public build: finale | 54/54 |

The finale suite now also covers:

- seeking to 20 s while playing;
- no network: one automatic retry, then the fallback with **Try again** and a pointer to the offline copy;
- **Try again** reloading the video.

## Fixes made in this phase

1. **Panic-run loop:** it kept drawing on a hidden canvas after the wolf left. Its draw loop and animation are now cancelled.
2. **Leaving after a finished brick run:** this did not cancel the exit sequence. `cancelGameRun()` now runs on every exit from chapter 2.
3. **Quiz answer review:** it sat under the bottom bar at 720p. It now replaces the question on demand, and the card is compact on short screens.
4. **Flow test 180/181:** the failure was the intended walk-on, not a leak. The assertion was strengthened, not deleted: the attack timeline must be gone, and the only canvas on return must be the walk-on.
5. **Homepage scene (requested loop):**
   - The Studio-matrix rule "no looping decoration on title page" predated the request. It now excludes only the scene's own animations, and also checks that the scene is `live` with exactly 6 loops, or still with no loops in Low Performance, reduced motion and Classic.
   - Two acting beats were changed after visual review. The wolf's fists frame moved to his tap reaction only, and pig 1's "surprise" is now a recoil hop, because no drawn surprise pose exists.
6. **Chapter count 6 → 8:** regression, contrast, unslop and sections now read the count from the page. This covers the counter, the last dot and the screen-reader announcement, which was "Chapter 2 of 6".
7. **Play video button:** the pill shape was flagged by the unslop audit and changed to a 6 px radius.
8. **Walk-on preload:** the walk atlas is now preloaded first (on `develop`); see the live results above.
9. **Release build:** it did not ship the homepage atlases, whose names are built in script. Fixed: `tools/build_dist.sh` now reads `file:'hero-…'`. The public build replaces the video. The offline build ships it byte for byte, checked with `cmp` and by SHA-256 in `tests/finale.cjs`.

## Not verified

- **Real smart board:** not tested; see the rehearsal checklist in `docs/PERFORMANCE.md`.
- **Live GitHub Pages:** checked once after the push; see the README.
- **Audible sound:** only that the audio is decoded, not muted and at full volume. Speakers were not tested.
- **Other browsers:** Firefox and Safari were not run.
- **Offline copy of the final source** (`3331f51c`, `file://`, network blocked):

  | Check | Result |
  |---|---|
  | `index.html` | identical to the source |
  | Video SHA-256 | `f8321d2f…612d`, identical to the original |
  | Regression, Studio / Classic | 77/77 · 77/77 |
  | Flows 1280×720 | 189/189 |
  | Slice | 30/30 |
  | Homepage scene | 64/64 |
  | Finale | 55/55 |

  The first finale run gave 54/55 because of a boundary bug in the test, which I had introduced: it waited for `currentTime > 0.8` and then compared a value rounded to two decimals with `> 0.8`. The test now waits for 1.2 s.

  Source flows at 1024×768, 1920×1080 and 390×844 were 189/189 each.
- **Performance:** measured; see `docs/PERFORMANCE.md`.
