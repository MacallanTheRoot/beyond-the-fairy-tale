# Unslop pass (3 Dec 2026)

Process: **unslop** by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, <https://github.com/heydamir/unslop>.
The plugin was already installed on this computer (`unslop@heydamir`, enabled for other projects). It was used from that copy; nothing new was downloaded.

Scope: interface chrome only. The literary analysis, both ending texts, the jury wording, the quiz, the result sentences, the scenery, the AI characters and the game logic are unchanged. A word-level diff of all six chapters against `backup/round6-pre-unslop/index.html` shows only interface-label changes (listed below).

## Audit (what the skill's sign list found)

| Group | Signs found | Where |
|---|---|---|
| Surfaces and color | radial colour washes and a dot grid behind every page; glassy gradient cards; 3–4 px coloured top stripes; gradient gold buttons with a shadow band; gold used for almost everything; mint-filled selected chips/team | `#particles`, `body`, `.contrast-card`, `.takeaway`, `.primary`, `.choice.on`, `.team-toggle .on` |
| Type | uppercase, widely tracked labels everywhere; weights 700–900 on labels and buttons; very tight display tracking (−0.057em) | logo, eyebrows, `label`, `.year`, `.small-tag`, `.num`, `.sidenote`, scene caption, presenter-cue label |
| Components | pills on every control and tag | top-bar toggles, scenario chips, tags, captions, callouts |
| Copy (interface) | exclamation marks; filler caption; doubled disclosure marker | "Let the wolf blow!", callouts "HUFF!"/"PUFF!"/"The house falls!", "· live animation", "▾", "↠" |
| Visuals | decorative house drawings behind the version-card text, hurting legibility | `.contrast-card::after` |
| Spacing | cards stretched into empty bands | jury cards, "Why this matters", quiz card, discoveries |
| Motion | floating/swaying title illustration, overshooting callout pop, hover jumps, `transition: all` | `.intro-scene`, `.hero-wolf`, `#beatCallout`, `.ballot:hover`, `.primary:hover` |

Not slop, kept: the illustrated stage and title scene (the "moments"), character idle breathing/blinks, the serif headline voice, the dark night palette.

## Direction

- **Product:** a classroom presentation where a literature class tests, votes on and discusses how retellings of The Three Little Pigs change its moral.
- **Character:** storybook, evidence-minded, warm.
- **World:** a night scene, lamplight and the printed 1890 collection.
- **Moments:** the illustrated stage and title scene; the jury tally.
- **Signature:** book running heads for chapters ("Chapter 02 · Interactive experiment", serif, small).

## Passes (all in one CSS layer at the end of the style block, marked `UNSLOP LAYER`, plus label edits; script `tools/patch_unslop.py`)

1. **Spacing:** stretched cards no longer fill empty bands (jury cards, quiz card, discoveries align to content).
2. **Color:**
   - one ink ramp (page `#0e1820`, card `#14212a`, raised `#1b2a34`, hairline at 9%);
   - three text roles;
   - lamplight gold is the single accent (primary action, selection, headline accent, key scores);
   - coral and mint now appear only as meaning: a small dot for the 1890 version vs the retelling, right/wrong quiz answers, the endings' headlines;
   - washes, dot grid, glass gradients, coloured stripes and glows removed.
3. **Icons:** no emoji existed. The doubled "▾" and the "↠" decoration were removed.
4. **Copy (interface only):**
   - sentence case for all labels ("Discovery 01", "Team A", "Choose who answers");
   - chapter labels use "·";
   - "Let the wolf blow!" → "Let the wolf blow";
   - callouts "Huff", "Puff", "The house falls/stands";
   - "Wolf-proof challenge" (filler dropped).

   Educational sentences, including the original result sentences (which contain exclamation marks), are unchanged on purpose.
5. **Type:**
   - interface in the system UI face (no font downloads, offline-safe);
   - Georgia kept for headlines and running heads;
   - weights 400–600;
   - no uppercase or wide tracking;
   - display tracking −0.025em;
   - tabular figures for scores and counts.
6. **Layout:** sections and order unchanged.
7. **Details:**
   - radius by size: controls 8–10, cards 12–14, tags 6;
   - no pills;
   - flat gold primary button with a press scale;
   - raised secondary buttons with hairlines;
   - selected states use a surface step plus an accent hairline.
8. **Visuals:** the decorative drawings behind the version-card text were removed. The scene and characters are untouched.
9. **Motion:**
   - floating title illustration and overshooting callout removed;
   - one ease-out curve;
   - named transitions only;
   - no hover jumps.

## Checks

| Check | Result |
|---|---|
| `tests/unslop-audit.cjs` (uppercase, wide tracking, weight > 600, hue gradients, glows, pill radii, looping animations, on every visible element outside the scene, all 6 chapters) | before: 9 kinds of sign on dozens of elements; **after: none** |
| Educational text (word diff, quiz, result sentences) | unchanged; only the labels listed above |
| Regression 77 checks (Studio / Classic) | 77/77 · 77/77 |
| Studio matrix | 74/74 (one expectation updated: the title page now has no looping decoration in any mode) |
| V5 flows at 1280×720 and 1024×768 | 181/181 · 181/181 |
| Atlas playback (exact) | every key pose within 0–17 ms, all build frames, normal and low-perf |
| Release (nested HTTP + offline) | Pages copy: 77/77 · 77/77, flows 181/181, Studio 74/74, atlas 0–17 ms, 415 requests all `200`, none outside the prefix · Offline: 77/77, flows 181/181, atlas 0–17 ms |

Before/after images: `tests/shots/unslop-compare/` (all six chapters at 1280×720).

## Template check (skill)

If you swapped in another product's name, would the screen still fit? Not easily. The chapter running heads, the 1890 version and retelling markers, the jury tally and the illustrated stage all belong to this lesson.

## Not done (suggestions)

- A full 4-px re-spacing of every legacy value (e.g. 13 px / 17 px paddings from earlier rounds). The audit found no visible rhythm problems beyond the stretched cards, so this was left as is.
- At 1280×720 the jury results panel still runs under the bottom bar, as before this pass. A tighter jury layout would fix it.
- The phone top bar still wraps to three rows of buttons (unchanged).
