# Development guide

## Ground rules

- `index.html` is the single source. The project is a git repository (`main` deploys to GitHub Pages; `develop` is for ongoing work, merged into `main` to publish). The local `backup/` folder, not committed, still holds read-only snapshots of every round with checksums (`round7-v6-baseline/` is the state before V7).
- Never commit the Cem Yılmaz video: `.gitignore` excludes `assets/videos/`. The public build points the `<video>` at the hosted copy (`VIDEO_URL` in `tools/public-video.conf`, Cloudflare R2); the offline build ships the local file.
- Change it with small exact-match patch scripts (`tools/patch_*.py`). Each one fails without writing anything if its target text isn't found exactly once. Run the tests after every patch.
- No frameworks, no build step, no runtime network requests. JavaScript stays ES2017: **no `?.` or `??`**, because older smart-board engines would fail to parse the whole script.
- Educational text (the endings, insights, jury wording, quiz questions and explanations, result sentences) changes only deliberately, and is checked with a word diff.

## Architecture (inside `index.html`)

The page is eight `<section class="page">` chapters, shown one at a time by `go(n)`. `go(n)` also sets `body[data-ch]` (chapter atmosphere), cancels a running game when you leave chapter 2, manages focus and announcements, and starts the wolf's walk-on when you enter chapter 2.

CSS is in one `<style>` block of ordered layers. Later layers override earlier ones:

| Layer | Purpose |
|---|---|
| base (V1–V3) | layout, chapters, game panel, jury, quiz |
| R2 additions | low performance mode, focus, dots, contrast |
| RIG CSS | Classic SVG wolf/pig rig |
| V4 / ORIGINAL AI CHARACTER ART | Studio actors, scenery SVGs |
| V5/V5.1 | canvas actors, master framing, result-height reservation |
| UNSLOP LAYER | quiet chrome (ink ramp, sentence case, radii) |
| V5.2 | 720p jury compaction, phone toolbar |
| V6 cinematic | wind, dust, debris, speech bubble, compact 1024 layout |
| **V7 STORYBOOK LAYER** | local fonts, night-to-dawn tones, paper surfaces (re-themed through the existing CSS variables), pencil-note interpretations, contrast fixes, camera origin |

JavaScript, in load order:
- `wolfRig`: the Classic SVG rig and the **house/gust timeline** (WAAPI, 4.3 s, beats in `wolfRig.beats`). In Studio mode it animates only the house, gusts and debris.
- `aiCharacters`: the Studio controller.
  - **`manifest`** lists every atlas: columns, frame count, duration, authored frame `starts`, and `keys` (poses never skipped).
  - **`play(name, img, canvas, {rig, loop})`** draws atlas cells on a 256 px canvas. With `rig: true` it reads the house timeline's clock, so wolf and house share one clock. Late frames are skipped; the redraw rate is capped (12 fps, 8 fps in Low Performance); key poses are always drawn.
  - **Loading:** `download()` fetches after page load. `loadAtlas()` decodes into an `ImageBitmap` when chapter 2 opens (`warm()`) or on first use.
  - **Acting (V7):** `walkOn()`, `houseReveal()`, `camera()`, `pigNudge()`, `brickExit()`. Each is scheduled with `later()` against a **token**.
  - **`clear()`** increments the token, clears timers and rAF loops, and cancels every animation on actors, house and camera. Skip, chapter changes, replay, art toggle, material changes and reduced motion all go through it.
- `heroScene` (V7 homepage): the title-page loop.
  - **`A`** lists each actor's atlas, its `acts` (`[from, to, pose]` in loop ms) and its `move` keyframes (feet-anchored transforms, never rotation).
  - **`R`** lists the tap reactions.
  - One WAAPI loop per actor, all started at the same `startTime`. `tick()` reads the wolf loop's `currentTime` and sets every pose, then sleeps until the next pose change.
  - **`sync()`** chooses the mode:
    - `off`: Classic art, or the atlases are missing (the master images stay);
    - `paused`: another chapter is shown, or the tab is hidden;
    - `static`: Low Performance or reduced motion;
    - `live`.
  - It listens to class changes on `#p0` and `<html>`, and to `visibilitychange` and the reduced-motion query, so `go()` needs no changes.
  - `seek(ms)` exists for tests and screenshots.
- Finale (chapter 6): the `<video>` has native controls and `preload="none"`. A small IIFE shows the **Play video** button only before the first play and after the end. A `MutationObserver` on `#p6` pauses the video, and leaves its full screen, when the chapter is left. The MP4 is never re-encoded: `tools/build_dist.sh` copies it and `cmp`-checks it, and `tests/finale.cjs` checks its SHA-256.
- `stageFX` (V6): CSS-class wind, dust and debris, plus the speech bubble.
- `blow()` / `skipTest()` / `cancelGameRun()`: the game run. `outcomeHTML()` is the one source of the result sentences.
- Jury (`vote`, `undoVote`, `renderVotes`), quiz (`renderQuiz`, `answer`, `renderQuizReview`, `resetQuiz`), presenter controls (`perf`, fullscreen, notes, keyboard).

## Assets

Inventory and provenance: `docs/ASSET_MANIFEST.md`. To make an atlas from a GIF or animated WebP (the V7 wolf atlases are rebuilt by `python3 -I tools/make_v7_atlases.py`):

1. Read the frames with Pillow, keeping their durations.
2. Scale about bottom-centre so the character height is ≈0.941 of the cell.
3. Move the feet line to ≈0.949.
4. Resize to 256×256, lay the frames out in a row, and save WebP at quality 84.
5. Add a `manifest` entry with the authored `starts`.

The homepage atlases are rebuilt by `python3 -I tools/make_hero_atlases.py`. Each cell is framed like the matching master drawing so it replaces the master in the same box. The wolf clips use one transform per clip, and the pig poses are anchored by their own feet.

Validate alpha, cell size, frame order and the feet line (`tests/atlas-playback.cjs` and the slice test log the frames actually drawn).

## Tests

All tests use the Playwright library bundled with `@playwright/cli` and run on Chromium. Each accepts a file path or an HTTP URL.

| Script | Covers |
|---|---|
| `tests/regression.cjs [--art studio\|classic]` | 77 checks: navigation, cues, endings, game rules, jury, quiz, focus, contrast-sensitive states, offline, viewports |
| `tests/v5-flows.cjs [--viewport WxH]` | 189 classroom flows in 4 modes (houses × resources, Skip/Esc, interruption, keyboard, touch, quiz, fallback, reduced motion) |
| `tests/hero-scene.cjs [--shots dir]` | 64 checks: homepage loop beats, seam, reactions (tap, re-tap, keyboard), pause on leave/hidden tab, low-perf/reduced-motion/Classic, missing atlas, sprite alignment at 4 viewports |
| `tests/finale.cjs [--shots dir]` | 51 checks: chapter 6 video (original file by SHA-256, `preload="none"`, no autoplay, plays with sound on click, 9:16 uncropped, pause and full-screen exit on leaving, app/video full screen) and chapter 7, in 4 modes and 4 viewports |
| `tests/v7-slice.cjs` | walk-on, brick exit, replay/skip/leave during the sequence, repeated runs without duplicated loops |
| `tests/studio.cjs` | art × low-perf × reduced-motion matrix, asset budget, fallback |
| `tests/atlas-playback.cjs` | exact frame-vs-clock sync for every atlas |
| `tests/contrast-audit.cjs [WxH]` | WCAG AA text contrast in 8 states |
| `tests/unslop-audit.cjs` | uppercase, glows, gradients and similar signs outside scenes |
| `tests/sections.cjs <out> WxH…` | screenshots of every section and key states |
| `tests/perf.cjs` | frame pacing and main-thread load under CPU throttling |

For Pages-style testing, serve a parent folder with `python3 -m http.server` and copy `dist/github-pages` into a sub-folder, e.g. `/beyond-the-fairy-tale/`.

## Tooling decisions (V7 audit)

| Tool | Status here | Used for |
|---|---|---|
| Playwright (library + Chromium) | installed | all QA |
| `frontend-design` skill | loaded | the V7 design plan and critique loop |
| `web-design-guidelines` skill | installed | not run separately; its accessibility basics (focus, contrast, motion, touch) are covered by the test suites |
| Context7 MCP | connected | not needed (no third-party libraries) |
| Rive CLI 1.12 (`~/.rive/bin/rive`) | installed | **not used.** The character art is flat raster with no layers to rig, and shipping the Rive runtime offline would add about 1 MB of WASM and new risk the day before the presentation |
| `superpowers` plugin | installed, disabled for this project | not needed |
| Figma / Slack / … MCPs | present, unauthenticated | not used, not changed |

No new tools were installed in V7.

## Ongoing work

1. Drawn pig reaction frames (specification in `docs/ART_DIRECTION.md`). The homepage would use the same frames for blinks, raised ears and wide eyes: add them to `tools/make_hero_atlases.py` and to `acts` in `heroScene`.
2. Redrawn wolf in-betweens where the AI clips drift.
3. A real-board rehearsal with `tests/perf.cjs` numbers recorded next to the emulated ones.
4. Firefox and Safari passes.
5. Optional: remove the dead V4 `.contrast-card::after` rule and the unused `archive.svg`/`retelling.svg`.
