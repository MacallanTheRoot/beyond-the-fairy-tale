# Changelog

## V7: storybook (3 Dec 2026)

- **Art direction:** a picture book opened at night. Paper pages on night scenes, one background tone per chapter from night to dawn, and printed page (evidence) vs pencil note (interpretation), with a key.
- **Fonts:** Noto Serif Display, Noto Serif and Noto Sans bundled as WOFF2 subsets (OFL 1.1, 101 kB), replacing machine-dependent Georgia/system fonts.
- **Characters:** three new wolf clips from our own unused GIFs (walk-on, anger stomp, panic run), re-framed to the shared feet line.
- **Brick-house sequence:**
  - house built in 8 steps;
  - wolf walks on;
  - pig flinches at the huff and the puff;
  - camera push-in on the second breath;
  - house stands, wolf exhausted;
  - anger stomp;
  - panic run off-stage;
  - pig celebrates.

  Every step cancels cleanly (Skip, chapter change, replay, art toggle, material change).
- **Education:** explicit learning goal, the evidence key, a closing discussion question, and a quiz answer review after question 5.
- **Contrast:** WCAG AA fixes for every text that the paper surfaces affected (audit: 0 failures).
- **Template chrome removed:** middle-dot chapter labels and accent-coloured headline words.
- **Docs:**
  - `README.md`;
  - `DEVELOPMENT.md`;
  - `docs/PROJECT_PURPOSE.md`;
  - `docs/PRESENTATION_SCRIPT.md`;
  - `docs/ART_DIRECTION.md`;
  - `docs/ASSET_MANIFEST.md`;
  - `docs/BASELINE_AUDIT.md`;
  - `docs/V7_QA_REPORT.md`;
  - `docs/PERFORMANCE.md`.
- **Release:** `tools/build_dist.sh` builds `dist/github-pages` and `dist/offline` (only referenced files, checksums, `VERSION.txt`).
- **Tests:** `tests/v7-slice.cjs`, `tests/contrast-audit.cjs`, `tests/sections.cjs`.

### V7 public video and network fallback

- **Public site:** chapter 6 streams the original MP4 from Cloudflare R2 (`VIDEO_URL` in `tools/public-video.conf`). The file is byte-identical to the local copy: R2 ETag = MD5 `84f23e1b…a825`, 90,166,410 B. It is still not in the repository.
- **Fallback:** if the video can't load, the page retries once, then shows "could not load", a **Try again** button and a pointer to the offline copy (`tools/patch_v7_video_fallback.py`).
- **Walk-on:** the walk-on atlas is preloaded first (`tools/patch_v7_preload.py`).
- **Tests:** `tests/finale.cjs` adds seeking and the no-network fallback (55 checks).

### V7 finale

- **Chapter 6, "A Thought from Cem Yılmaz":**
  - links the brick house to preparation and the unexpected;
  - shows our one-line reading as a pencil note, labelled as our interpretation, not a quotation;
  - embeds the original MP4 (`assets/videos/cemyilmaz-quoete.mp4`, unmodified, SHA-256 `f8321d2f…612d`) with native controls, `preload="none"` and no autoplay, in its 9:16 shape, uncropped;
  - plays with its original sound only after a click;
  - leaving the chapter pauses the video and leaves its full screen.
- **Chapter 7:** the thank-you screen and credit.
- **Navigation:** eight chapter dots; the counter reads `/ 08`.
- **Release:** `tools/build_dist.sh` ships the video byte for byte.
- **Tests:**
  - new `tests/finale.cjs` (51 checks);
  - `regression`, `contrast-audit`, `unslop-audit` and `sections` read the chapter count from the page.

### V7 homepage scene

- **Opening scene:** on the title page the wolf and the three pigs act out a 12-second loop:
  - the wolf breathes and blinks;
  - the first pig hops and waves;
  - the second pig leans in and points;
  - the third studies;
  - the wolf leans in with a sly grin;
  - the pigs recoil, worry or stand firm;
  - everyone settles back.
- **Interaction:** tapping, clicking or pressing Enter/Space on a character plays a short, interruptible reaction.
- **Art:** only original frames from `characters-ai/` are used, scaled uniformly, mirrored for the pigs and anchored at the feet (`tools/make_hero_atlases.py`; 4 atlases, 307 kB). No pose is stretched or rotated.
- **Performance:**
  - body motion is WAAPI transforms;
  - poses change only at scheduled moments, from one animation clock;
  - the scene pauses on other chapters and in a hidden tab;
  - it is still in Low Performance and reduced motion (a tap still swaps the pose);
  - it is off in Classic art;
  - the master images stay as the fallback if an atlas is missing.
- **Accessibility:** the characters are buttons with names and a focus ring.
- **Tests:** `tests/hero-scene.cjs` (64 checks). `tests/perf.cjs --intro 12000` samples a full loop.

### V7 release-gate fixes (found by the new tests and the visual review)

- The looping panic-run clip kept redrawing on a hidden canvas after the wolf left. Its draw loop and animation are now stopped (`tests/v7-slice.cjs`: three runs draw 43/44/44 frames, no drawing after the sequence).
- Leaving the house game after a finished run did not cancel the exit sequence. Leaving now always resets the whole stage (house, result text, button, characters) through `cancelGameRun()`.
- The quiz answer review was appended under question 5 and ended up under the fixed bottom bar at 1280×720. It now replaces the question area on demand ("Show answer review").
- At 720p the V7 question type pushed the quiz buttons to within 2–7 px of the bottom bar. The quiz card is now compact in the short-screen layout, and the card and buttons stay above the bar at 1280×720, 1366×768, 1024×768 and 1280×800.
- The classroom-flow test for leaving mid-run was strengthened, not removed. It proves the attack timeline is gone and that the only canvas on return is the intended walk-on.

## V6: cinematic FX layer (before this round)

SVG wind, dust and debris, a speech bubble, and a compact 1024×768 layout.

## V5.2: layout patch

720p jury compaction and a phone toolbar (`patches/V5_2_Layout_Fix.patch`).

## V5.1 / unslop (earlier rounds)

Atlas timing from authored frame starts, a shared clock, ImageBitmap decoding, consistent Skip text, pig escape, master framing, result-height reservation, release builds, and the quiet chrome pass. Details in `docs/STUDIO_V5_1_REPORT.md` and `docs/UNSLOP_REPORT.md`.
