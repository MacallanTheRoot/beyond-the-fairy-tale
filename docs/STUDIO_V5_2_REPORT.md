# Studio V5.2 — classroom layout patch

**Input:** uploaded `sunumsitesi.tar(1).gz` (V5.1 + Unslop as delivered).
**Scope:** only a CSS block appended to `index.html` after the Unslop layer. All literary text, games, JavaScript, character masters and atlas files are unchanged.

## Changes
- Classroom 1280×720: the Moral Jury panel is compact enough to remain above the sticky footer. All buttons and content remain visible.
- Mobile 390×844: 5 presenter controls move into one horizontally scrollable toolbar. Touch height 42 px.
- Mobile footer: chapter dots and Previous/Next now share a shorter, single row, around 56 px rather than 95 px.
- 1024×768 and 1920×1080: no jury/footer overlap.

## Local checks performed
- Headless Chromium via Playwright `page.set_content()` using the generated offline single-file HTML. Normal navigation to localhost and file:// is blocked by the current execution environment, so this is **not** an HTTP-serving test.
- 4 AI character images all decoded (512×512). Studio mode active, not in fallback.
- Jury votes 0/2 tally, percentages, Undo: passed.
- Quiz correct answer and 10-point update: passed.
- Bricks -> house stands and straw -> house falls using Skip: passed.
- JS page errors: 0 in tested flows.
- Measured at 1280×720: jury results bottom 597.75 px, footer begins 672 px. Before patch jury bottom 684 px and document scrollHeight 738 px; after patch scrollHeight 720 px.
- Mobile toolbar: topbar 159 px before, 93.25 px after; controls horizontally scrollable, button height 42 px.

## Not verified
- Real smart-board performance, Github Pages live deployment, cross-browser behavior, all 77+ existing regression checks. Original Claude V5.1 reports test results for earlier files only.
- V5.2 does not alter AI character acting or fix original AI-generated inter-frame anatomy fluctuations.

## Integration
- GitHub Pages: deploy all contents of `TLP_Studio_V5_2_GitHub_Pages.zip` into repository root; leave the assets directory intact.
- Offline: single HTML file is fully embedded and can open without fetching local assets. The directory ZIP is another backup.
- Claude source: extract `TLP_Studio_V5_2_Claude_Overlay.zip` in the project directory only if it matches the uploaded V5.1/Unslop starting point. Or apply the stand-alone `TLP_Studio_V5_2_Layout_Fix.patch` as a Git patch. No upload or push to GitHub has been made.
