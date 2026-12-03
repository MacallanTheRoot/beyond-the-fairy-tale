# Baseline audit: Studio V6 (3 Dec 2026, before V7 work)

**Source of truth audited:** `index.html` at 15:38 (SHA-256 `5e6afda6…`). It's a copy of `backup/round7-v6-baseline/index.html` (read-only, with checksums for 62 files). Not a git repository, so the backup is the rollback path.

## What V6 is, verified in code

Layers, each present exactly once (marker counts checked):
- V1–V3: the presentation, game, jury and quiz;
- V4: SVG scenery and Studio art;
- V5/V5.1: deterministic sprite-atlas player, sync, decode, Skip, fixes;
- the unslop pass;
- **V5.2** layout patch (`patches/V5_2_Layout_Fix.patch`, applied once);
- **V6** cinematic layer: SVG wind, dust and debris, a speech bubble, a compact 1024×768 layout.

The script parses, and there's no optional chaining.

## Test results on V6 (real runs, Playwright 1.66 / Chromium, this computer)

| Suite | Result |
|---|---|
| Regression, Studio art / Classic art | 77/77 · 77/77 |
| Studio matrix (art × low-perf × reduced motion, assets, fallback) | 74/74 |
| Classroom flows 1280×720 / 1024×768 | 181/181 · 181/181 |
| Exact atlas playback (wolf vs house clock) | all key poses within 0–17 ms, normal and low-perf; all pig build frames |
| Unslop sign scan | no signs outside the scenes |
| WCAG text contrast (264 elements, 8 states) | 0 failures |

Files: `tests/results-v7/baseline/` (`NOTE.txt` says which file each ran on).

## Load size

`index.html` is 119,290 B (35,660 B gzipped). With the 22 referenced assets, the total is **2,279,863 B** (2,127,640 AI art, 32,933 scenery). No referenced asset is missing.

## Screenshots

`tests/shots/v7-baseline/`: every section plus revealed endings, jury with votes and an answered quiz, at 1280×720 and 1024×768.

## Deficiencies found (and V7 status)

| # | Finding | Evidence / repro | V7 |
|---|---|---|---|
| 1 | Headline font differs by machine: `Georgia, 'Times New Roman'` | Linux: `fc-match` resolves to Liberation Serif; Windows has Georgia; Android differs again | fixed: bundled Noto subsets (OFL) |
| 2 | Generic dark UI panels next to illustrated scenes; no distinction between section moods | screenshots | storybook layer: paper pages, night-to-dawn chapter tones |
| 3 | No explicit learning objective on the opening (brief requirement) | chapter 0 text | added |
| 4 | Fact vs interpretation only implicit in wording | chapter 1 | printed-page vs pencil-note system plus a key |
| 5 | Wolf lacks walk-on, anger and exit; the brick ending stops at the exhausted pose | the `characters-ai/wolf` walking, running and anger GIFs were never used | three new atlases, brick sequence, walk-on |
| 6 | House appears instantly when a material is chosen | choose any material | built in 8 steps with the pig's building clip |
| 7 | Pigs react only on the reaction beat | watch the huff and puff | startled flinches on huff and puff, celebration after the wolf flees |
| 8 | Quiz has no correct-answer review | finish question 5 | answer review after question 5 |
| 9 | Conclusion has no closing discussion question or transition | chapter 5 | closing question (pencil note) |
| 10 | Template chrome from my own unslop pass: "Chapter 02 · …" middle-dot strings | chapter labels | "Chapter 2: …" |

No functional bugs were found in V6: every flow above passed. Not measured: a real smart board, Firefox/Safari, live GitHub Pages.
