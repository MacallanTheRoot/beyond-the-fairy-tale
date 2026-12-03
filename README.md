# Beyond the Fairy Tale: The Three Little Pigs

An interactive, instructor-led children's-literature lesson for university students. It's a single static web page that runs from GitHub Pages or from a USB stick with no internet connection.

**Live demo:** https://macallantheroot.github.io/beyond-the-fairy-tale/  
**Repository:** https://github.com/MacallanTheRoot/beyond-the-fairy-tale

![Title page](docs/screenshots/01-invitation.png)

## Purpose: why this project exists

Beyond the Fairy Tale turns *The Three Little Pigs* into a short, cinematic, interactive literature lesson. Rather than retelling a familiar story, it asks students to compare versions, build and test a house, vote as a jury and answer as teams. Along the way they discover how storytelling choices shape moral judgment, the sense of danger, and ideas about responsibility and fairness.

The tale is ideal for this because everyone "knows" it. Its moral ("work hard and you'll be safe") is usually accepted without checking the text. Joseph Jacobs's 1890 version and a softened modern retelling differ in who dies, who is rescued and how the wolf ends. Those differences change what a reader learns. The lesson also separates **what a text says** (Jacobs never calls the first two pigs "lazy"; the second pig's material is *furze*) from **what readers infer**.

Full thesis and outcomes: [`docs/PROJECT_PURPOSE.md`](docs/PROJECT_PURPOSE.md).

**Audience:** university students in a children's-literature course. One presenter drives the smart board (1280×720) for about 8–10 minutes.

**Learning goals:** by the end, students can:
- describe how the two endings differ, with accurate attribution;
- tell textual evidence from interpretation;
- explain how changed consequences shift a story's moral emphasis;
- test a simple moral against circumstances the text does not mention;
- argue for a reading in one sentence, using evidence.

## How it maps to the assessment criteria

| Criterion (10 each) | In the experience |
|---|---|
| Understanding of the Work | accurate Jacobs 1890 account (fate of the pigs, *furze*, turnips/apples/fair, chimney and pot), cited sources, Jacobs as collector, not author |
| Analysis and Insight | version comparison, "printed page vs pencil note" evidence system, the labelled resource thought experiment, jury reasoning |
| Presentation Delivery | presenter cues in the app, [`docs/PRESENTATION_SCRIPT.md`](docs/PRESENTATION_SCRIPT.md), clicker/keyboard control, Skip and Reset |
| Visuals / Creativity | storybook art direction, animated wolf and pigs, the brick-house sequence |
| Engagement with Audience | volunteer house experiment, show-of-hands jury, two-team quiz with answer review |

## The eight chapters

| # | Chapter | What happens | Discussion question |
|---|---|---|---|
| 0 | The invitation | hook, learning goal, the animated opening scene | "Is this really just a story about hard work?" |
| 1 | The hidden endings | reveal Jacobs 1890, then one softened retelling | "When storytellers change the consequences, do they also change the lesson?" |
| 2 | Build a house | choose resources and a material; the wolf tests it | "Is building from straw always a sign of laziness?" |
| 3 | The moral jury | show-of-hands vote with undo and a live tally | "Who gets to decide the moral?" |
| 4 | Team challenge | 5 questions, team scores, explanations, answer review | each explanation names its evidence |
| 5 | The real lesson | three takeaways, sources, closing question | "Which version would you read to a young child, and why?" |
| 6 | A Thought from Cem Yılmaz | a short clip by Cem Yılmaz on luck and preparation, played only on click; our one-line reading of it, labelled as interpretation | "Preparation does not guarantee success, but it helps us face the unexpected." (our words, not his) |
| 7 | Thank you | thank-you screen and credit | – |

| | |
|---|---|
| ![Hidden endings](docs/screenshots/02-endings.png) | ![House game](docs/screenshots/03-house-game.png) |
| ![Moral jury](docs/screenshots/04-jury.png) | ![Team challenge](docs/screenshots/05-quiz.png) |
| ![The real lesson](docs/screenshots/07-conclusion.png) | ![A Thought from Cem Yılmaz](docs/screenshots/finale/08-cem-yilmaz.png) |
| ![Thank you](docs/screenshots/finale/09-thank-you.png) | Screenshots: Chromium at 1280×720, Studio art, normal mode, from the current build |

**The brick-house sequence.** The wolf walks on. The pig builds the house brick by brick. The wolf inhales, huffs, takes a bigger breath and puffs. The house stands. The wolf ends up exhausted, stomps in anger and runs off, and the pig celebrates. Then the takeaway appears. With straw or sticks the house falls and the pig escapes.

![Brick-house sequence](docs/screenshots/06-brick-sequence.png)

**The opening scene.** On the title page the four characters act out a 12-second loop:

- **0–3 s:** the wolf breathes and blinks, and the first pig hops and waves.
- **3–6 s:** the second pig leans in, then points at the wolf, and the third pig studies him.
- **6–9 s:** the wolf dips, then leans in with a raised brow and a sly grin. The first pig recoils, the second turns nervous and the third stands confident.
- **9–12 s:** everyone settles back, so the loop has no visible seam.

Tap, click or focus a character and press Enter for a short reaction; another tap restarts it. Every pose is an original drawing from `characters-ai/`. Nothing is stretched or rotated to fake a pose. The pigs are mirrored so they face the wolf.

| | |
|---|---|
| ![Second pig points, third pig studies](docs/screenshots/homepage/homepage-04600.png) | ![The wolf leans in](docs/screenshots/homepage/homepage-07100.png) |

## Presenter guide (smart board)

| Action | Control |
|---|---|
| Next / previous chapter | **Page Down / Page Up** (clicker), Next/Previous buttons, chapter dots, Alt+→/← |
| Full screen | **F** or the Full screen button |
| Choose a house / start / skip | **1–3**, **Space**, **Esc** (house game) |
| Vote / undo vote | **1–3** / **Backspace** (jury) |
| Presenter cues | top-bar switch (off by default) |
| Slow board | **Low performance** button, or open the page with `?lowperf=1` |
| Fallback art | **Art: Classic**, or `?art=classic` (lightest: `?art=classic&lowperf=1`) |
| Sound | off by default; never needed |

**The video (chapter 6):** press **Play video**. It plays once, with its original sound, and uses the browser's own controls (pause, volume, full screen). Leaving the chapter pauses it and leaves its full screen. If the video can't load, it retries once by itself, then shows **Try again** and a pointer to the offline copy. Nothing plays or downloads before the click.

Keyboard shortcuts never fire while a text field is focused. All controls are buttons with visible focus and work by touch.

## Accessibility and motion

- **Reduced motion** (OS setting): still poses, no walk-on or exit, results in about 0.3 s, no camera or shake. The opening scene shows still characters; a tap only swaps the pose.
- **Low Performance:** still opening scene (a tap swaps the pose), no ambient loops, filters, particles, camera, shake or walk-on. Character drawing is capped at 8 fps, but key poses are never dropped. Every activity stays fully usable.
- Text contrast meets WCAG AA (`tests/contrast-audit.cjs`: 0 failures). Chapter changes are announced to screen readers, and focus never stays in a hidden chapter.
- Everything works without sound and without animation.

## Technology (only what is used)

- One `index.html`: HTML, CSS and plain JavaScript (ES2017; no optional chaining, so older engines parse it). No framework, no build step, no runtime downloads.
- **Characters:** AI-generated raster art. Animations are static WebP sprite atlases drawn on `<canvas>` from authored frame times. The wolf's attack follows the house animation's own clock. Atlases are decoded off the main thread with `createImageBitmap`.
- **House, wind and stage:** Web Animations API and CSS on SVG scenery.
- **Opening scene:** pose atlases shown as CSS sprites. Body motion is Web Animations API transforms, and poses change only at scheduled moments, read from one animation clock. It runs only while the title page is visible, in Studio art.
- **Fonts:** Noto Serif Display, Noto Serif and Noto Sans as local WOFF2 subsets (SIL OFL 1.1).
- **Tests:** Playwright (Chromium) scripts in `tests/`.

Architecture and ongoing work: [`DEVELOPMENT.md`](DEVELOPMENT.md).

```
index.html                  the whole app (layers: V1–V5 app, unslop, V5.2, V6 FX, V7 storybook + slice)
assets/ai/                  character masters, end poses, idle loop, sprite atlases (runtime)
assets/scenery/             SVG forest, houses
assets/fonts/               Noto WOFF2 subsets + LICENSE-NOTO.txt
assets/videos/              the original Cem Yılmaz clip (local only, not in the repository; offline copy only)
characters-ai/              original AI masters and GIFs (source, not shipped)
docs/                       purpose, script, art direction, asset manifest, audits, QA, performance
tests/                      Playwright suites and results
tools/build_dist.sh         builds dist/github-pages and dist/offline
dist/                       deployable output (built, not committed)
backup/                     read-only snapshots of every round (local only, not in the repository)
.github/workflows/pages.yml builds and deploys GitHub Pages from main
```

## Run locally

Open `index.html` in Chrome, Edge or Firefox. That's all it needs. To test the way GitHub Pages serves it:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Build and deploy

```bash
tools/build_dist.sh
```

This produces `dist/github-pages/` and `dist/offline/`, with checksums and a `VERSION.txt`.

**GitHub Pages:** every push to `main` runs `.github/workflows/pages.yml`, which builds `tools/build_dist.sh pages` and deploys `dist/github-pages/` (Settings › Pages › Source: GitHub Actions). All paths are relative, so the project URL `https://macallantheroot.github.io/beyond-the-fairy-tale/` works. Work in progress goes to the `develop` branch, which never deploys; merge it into `main` to publish.

After a new deploy, ask the presenter to hard-refresh (Ctrl+Shift+R) so the browser doesn't serve the old version from cache. `VERSION.txt` shows which build is live.

**The video on the public site:** it streams the same original file from Cloudflare R2 (https://pub-a9422d6480634cc4898df84db2b2dfa8.r2.dev/cemyilmaz-quoete.mp4), byte-identical to the local copy, via `VIDEO_URL` in `tools/public-video.conf`. The MP4 is not in the repository. The R2 address is Cloudflare's `r2.dev` development domain, which is rate-limited. From the test machine, 8 of 12 `curl` connections were reset and 1 of 5 browser playbacks failed (all others played and seeked correctly). So use the offline copy in class, or connect a custom domain to the bucket.

**Offline (USB, recommended for the lesson):** run `tools/build_dist.sh offline` on the machine that has the video, copy the whole `dist/offline/` folder and open `index.html`. The page needs its `assets/` folder beside it. The folder includes the original video (90 MB), byte-identical to `assets/videos/cemyilmaz-quoete.mp4`.

The video is never committed (`.gitignore`), so a fresh clone builds the public site only. Put the original file at `assets/videos/cemyilmaz-quoete.mp4` to build the offline copy.

## Performance

The target is an old, low-powered smart board at 1280×720. Measured in Chromium with emulated CPU throttling (not on the real board): [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md). The deploy payload is about 2.7 MB. Rehearse once on the real board; if motion stutters, use Low Performance.

## Testing

```bash
node tests/regression.cjs index.html --art studio
node tests/v5-flows.cjs index.html
node tests/v7-slice.cjs index.html
```

`node tests/regression.cjs` runs 77 checks; `tests/hero-scene.cjs` runs 64 checks on the opening scene; `tests/finale.cjs` runs 55 checks on the video and thank-you chapters, including seeking and the no-network fallback; `tests/v5-flows.cjs` runs 189 classroom-flow checks; `tests/v7-slice.cjs` checks the walk-on, the exit and every cancel path. `tests/studio.cjs` (82 checks), `atlas-playback.cjs`, `contrast-audit.cjs` and `unslop-audit.cjs` cover the rest. Results and what was *not* verified: [`docs/V7_QA_REPORT.md`](docs/V7_QA_REPORT.md).

## Known limitations

- Verified in Chromium only. Firefox and Safari weren't run here.
- Not measured on the real smart board, and not deployed to live GitHub Pages.
- The AI character clips drift slightly in anatomy between frames. The pigs have no drawn startled, flee or celebrate poses, so those reactions are motion on the master drawings. See [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md) for the specification of frames that would fix this.
- The brick pig's navy overalls resemble an element of Disney's 1933 *Practical Pig*. Judge this before public posting.
- The Cem Yılmaz clip is shared with permission, as confirmed by the project owner. It's not in the repository: the public site streams it from Cloudflare R2, and the offline copy ships the local file. The `r2.dev` domain is rate-limited and was unreliable in tests (see "Build and deploy").

## Credits, sources and licensing

- **Text:** Joseph Jacobs (collector), "The Story of the Three Little Pigs", in *English Fairy Tales* (London, 1890). Public domain. Read via [CommonLit](https://www.commonlit.org/texts/the-three-little-pigs/) and [SurLaLune](https://www.surlalunefairytales.com/oldsite/threepigs/index.html). Softened retelling compared: [seojaestory.app lesson](https://www.seojaestory.app/lesson/the-three-little-pigs) (one example only).
- **Character art:** AI-generated for this project. The tool and prompts were not recorded in this repository. No rights beyond the project's own use are claimed. Provenance per file: [`docs/ASSET_MANIFEST.md`](docs/ASSET_MANIFEST.md).
- **Fonts:** Noto Serif Display, Noto Serif and Noto Sans, © Google, SIL Open Font License 1.1 (`assets/fonts/LICENSE-NOTO.txt`).
- **Video (chapter 6):** Cem Yılmaz, shared with permission. Shown unmodified (offline copy: local file; public site: streamed from Cloudflare R2); all rights remain with the rights holder. The sentence beside it is our interpretation, not a quotation.
- **Design process:** an earlier polish pass used the *unslop* method by Damir Sokolovsky (CC BY 4.0).
- **Presented by** Hamza Efe Şahinbaş.
- No third-party JavaScript libraries are used.

## Status and roadmap

- **Done in V7:**
  - storybook art direction;
  - local fonts;
  - evidence and interpretation system;
  - learning goal, closing question and quiz answer review;
  - brick-house vertical slice (walk-on, exhausted, anger, exit, celebration, house construction, camera, startled pig);
  - the animated opening scene with tap reactions;
  - the Cem Yılmaz chapter and the thank-you screen;
  - documentation;
  - dist builds.
- **Next:**
  - drawn pig reaction frames (blink, ears up, wide eyes, surprise) for the game and the opening scene;
  - redrawn wolf in-betweens to remove anatomy drift;
  - a real-board performance rehearsal;
  - Firefox and Safari checks.

See [`CHANGELOG.md`](CHANGELOG.md).
