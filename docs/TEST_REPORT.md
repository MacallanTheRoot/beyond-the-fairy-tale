# Test report

Measurements, performance tables and limitations for round 2 are in **`TECHNICAL_REPORT_R2.md`**. This page lists how to rerun everything.

| Command | What it does |
|---|---|
| `node tests/regression.cjs <file.html or http-url> [--shots dir]` | 77-check functional, accessibility, layout and offline suite. Outside requests are blocked; an HTTP URL may load only from its own origin |
| `node tests/perf.cjs <file or url> --throttle 1,6,20 [--lowperf]` | Frame pacing and main-thread busy time under emulated CPU throttling (emulation only) |
| `node tests/screens.cjs <file> <outdir> [--lowperf]` | Every chapter at 1280×720, 1024×768, 1920×1080, 390×844, plus stage poses; writes `layout.json` (page heights) |
| `node tests/poses.cjs <file> <outdir> [--lite]` | Stage at 11 beats for each material at 2×, tiled into `sheet-*.png` |
| `tools/build_release.sh` | Rebuilds `release/` and checks that the copies match the source hash |
| `node tests/regression.cjs <file-or-url> --art studio\|classic` | Same 77 checks on the AI Studio build in either art mode (character checks follow whichever art is visible) |
| `node tests/studio.cjs <file-or-url>` | 74 AI Studio checks: Art × Low-perf × reduced-motion matrix, asset loading, request budget, pig reset, toggle lock, persistence, image-failure fallback |
| `node tests/ai-sync.cjs <http-url> <dir> [--net slow] [--cpu N] [--lowperf]` + `python3 -I tests/ai-sync-analyse.py <dir>` | Wolf-WebP vs house-timeline sync, measured from painted frames |
| `node tests/startup.cjs <base-url> <page>... [--net slow] [--cpu N]` | Cold-cache startup: FCP, DCL, load, requests, bytes |
| `python3 -I tests/perf-summary.py tests/perf/r3-rep- <name>...` | Medians of repeated perf runs |
| `tools/build_ai_studio_release.sh` | Builds `release-ai-studio/{github-pages,offline}` and verifies hashes and assets |

## Latest results (3 Dec 2026)

- `tests/last-run-source.txt`: source file via `file://`: **77/77**
- `tests/last-run-offline-file.txt`: offline release copy via `file://`: **77/77**
- `tests/last-run-pages-http.txt`: Pages copy via HTTP at `/beyond-the-fairy-tale/`: **77/77**
- `tests/perf/rep-{before,normal,lowperf}-{1,2,3}.json`: repeated throttled measurements (summarised in the technical report)

## Round 3 (AI Studio) results

`tests/results-r3/`: Pages release at a nested path and offline release, 77/77 in both art modes, 74/74 Studio matrix. Sync reports: `tests/perf/r3-sync/`. Summary: `TECHNICAL_REPORT_R3.md`.

## History

- Round 1: original 43/43 → 49/49 after the wolf rig (frame pacing, reduced motion, clicker keys).
- Round 2: 77 checks; the original fails only the new phone-overlap check, the bug this round fixed.

Screenshots: `tests/shots/r2-before/` and `r2-after/` (+ `r2-after-lowperf/`), comparisons in `r2-compare/`, animation beats in `r2-poses/`, round 1 in `baseline/`, `after/`, `prototype/`.
