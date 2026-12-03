# Audit: Beyond the Fairy Tale

Audited file: `backup/original/The_Three_Little_Pigs_Interactive.html` (38,201 bytes, SHA-256 in `backup/original/SHA256SUMS`).
Method: full source read and a Playwright regression baseline (`tests/regression.cjs`). The original passes every check that existed before round 2. Of the round-2 checks it fails only "pig clear of house at 390×844", which is the overlap bug fixed in round 2.

Status key: **FIXED R1** / **FIXED R2** = changed in round 1 / round 2 · **OPEN** = reported, not changed.

## Architecture

- One self-contained HTML file: inline CSS, JS and SVG; no external requests; no runtime dependencies. This is the right shape for an offline deck that also has to run on GitHub Pages, so I kept it. The same file is published as `release/github-pages/index.html` and `release/offline/…OFFLINE.html`.
- State lives in globals and is wired through inline `onclick=` attributes. This is brittle with attribute selectors: in round 1 the stage's `data-mat` was matched by `querySelectorAll('[data-mat]')`. The tests caught it, and the attribute became `data-build`.
- **FIXED R2:** the animation code was duplicated in the prototype. The game file is now the single source; the rig lives between `=== RIG … ===` markers, and `tools/build_prototype.py` generates the prototype from them.
- **OPEN:** CSS and JS outside the rig are still very long single lines. It's cosmetic, so I left it alone.
- **OPEN:** dead data `materials[*].def`, `resources[*].title` (not mine to delete).

## Classroom controls and usability

| Finding | Status |
|---|---|
| Presenter clickers (Page Up/Page Down) did nothing | **FIXED R1** |
| Wolf button label was misleading after a run | **FIXED R1** ("↺ Run the test again", resets on change) |
| No in-page fullscreen control | **FIXED R2**: "Full screen" button and F key, with `webkit` fallbacks for older engines. The button hides itself if the browser has no fullscreen API. |
| Top bar showed a static "/ 01" | **FIXED R2**: follows the current chapter |
| Keys 1–3 add votes; an accidental vote couldn't be undone individually | **FIXED R2**: "↶ Undo last vote" button and Backspace on the jury page (undoes in order; disabled when there's nothing to undo) |
| No way to lighten the page on slow hardware | **FIXED R2**: Low Performance Mode (see `TECHNICAL_REPORT_R2.md`) |
| Pig overlapped the house at ≤650 px; house floated above the ground line | **FIXED R2**: house anchored to the ground (`bottom:57px`), narrower phone offset. Test: pig-to-house gap is ≥ 0 at all four viewports (was −31 px at 390 px). |
| At 1280×720 every chapter is taller than the screen (737–952 px), so a 720p board needs scrolling | **OPEN**: same as the original. At 1920×1080 every chapter fits exactly. |
| At 390 px the header wraps to two rows of buttons (+89 px) | **OPEN**: accepted, since phones aren't the presentation target |

## Accessibility

| Finding | Status |
|---|---|
| Reduced-motion loops jittered | **FIXED R1** |
| Reduced motion still waited 2.25 s for the game result | **FIXED R1** (~0.3 s) |
| Progress dots were 9×9 px | **FIXED R2**: 24×24 px hit areas (40 px for the active one); the look is unchanged |
| Focus could be left inside a hidden chapter (for example after "Enter the story" or the quiz's last button), and chapter changes weren't announced | **FIXED R2**: if the focused control disappears, focus moves to the new chapter's heading. Every change is announced in a polite live region ("Chapter 2 of 6: The hidden endings"). Focus stays on Next/Previous when they're still visible, so repeated keyboard presses keep working for presenters. |
| Emoji rendered differently on each OS, sometimes in monochrome | **FIXED R2**: intro scene, stage cloud, material icons, wolf button and characters are all inline SVG. The test confirms no emoji-presentation glyphs remain in text or pseudo-content. |
| Low Performance Mode must not remove meaning | By design: decorative only. Story beats, the result text, and the `aria-live` outcome are unchanged. |

## Presentation flow and educational value

- The text of all six chapters was compared word for word with the original. The only differences are removed emoji/decorative glyphs and the Reset button moving into a tools row. Every interpretation, date and source is unchanged.
- The pigs are told apart by props tied to the text: straw; a gorse sprig for **furze**, the word Jacobs actually uses; and a trowel for bricks. None is drawn as lazy. That's deliberate, so the drawings don't settle the jury question for the class.
- **Content decision to review (unchanged from R1):** when a house falls, the pig escapes off-stage (straw pig at once; furze pig after a look back). That follows the softened retelling; in Jacobs (1890) the wolf eats the first two pigs. It's useful as a prompt: "Which version did the animation just show?"

## Round 3: AI Studio edition

Audited `The_Three_Little_Pigs_AI_Studio.html` + `assets/ai/` as received (backup: `backup/round3-studio-as-received/`). Nine problems were found and fixed: the stuck pig after an escape, wolf/house desync on a first slow load, Classic downloading AI art, the build clip at page load, hidden-art CSS loops, pig/house overlap at 1024 and 390 px, a looping idle wolf under reduced motion, no image-failure fallback, and README errors. Details and measurements: `TECHNICAL_REPORT_R3.md`.

Open:
- the pigs are identified mostly by overall colour;
- the build clips show no building material;
- the blue-overalls brick pig needs an originality judgement;
- no real-board, Firefox or Safari test yet.

## Round 5: Studio V5 (sprite atlases) → V5.1

Verified V5's atlas playback exactly (every canvas draw logged against the house timeline) and fixed 14 issues:
- non-uniform authored timing played uniformly (wolf up to 1 s out of sync);
- a decode freeze when the wolf starts;
- Skip showing different result sentences;
- the pig escape missing in Studio;
- a still-pose/animation pop and a shadow pop in low-perf;
- the stage growing when the result appears;
- a stale status line after leaving mid-run;
- optional chaining breaking old engines;
- slow-link self-disabling of Studio;
- the low-perf cap dropping build frames and delaying the lunge;
- canvas double resampling.

Masters and educational content are unchanged. Details: `STUDIO_V5_1_REPORT.md`. Release: `tools/build_v5_release.sh` → `release-v5/`.
