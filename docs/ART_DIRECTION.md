# Art direction: V7 "picture book at night"

Earlier rounds' direction (the SVG character set, now the Classic fallback) is preserved in `backup/round7-v6-baseline/docs/ART_DIRECTION.md`.

## Concept

The lesson is a picture book opened at night.
- **Plates:** the illustrated stages, the title scene and the house game, are the only places with rich colour and character.
- **Pages:** reading and activity text sits on calm book paper.
- **Night:** everything else is night.

The book moves from **night (the opening) to dawn (the conclusion)**, one solid background tone per chapter, matching the lesson's arc from a familiar fable to a critical reading.

The one memorable device: **evidence and interpretation look physically different.**
- What a text says is set as **printed matter**: ink on the page, roman type. The ending cards and quiz questions use it.
- What *we* read into it is a **pencil note**: a lighter slip, pencil-blue serif italic, with a pencil rule. The literary question, critical insight, why-it-matters and closing question use it.

The key on chapter 1 tells the class this explicitly. It puts the brief's central requirement, keeping facts apart from interpretations, into the visual system.

It's an original look based on our own AI character masters. It doesn't imitate any studio or franchise. See "Originality" below.

## Palette

| Token | Hex | Use |
|---|---|---|
| Night | `#13232b` (chapter tones `#182630` `#13262a` `#1b2534` `#202f3a` `#283a45`) | page background, night to dawn |
| Page | `#ece0c2` (raised `#f4ead3`) | reading and activity surfaces |
| Ink | `#2a231b` (secondary `#544a3c`, muted `#6b604f`) | printed text, primary buttons on paper |
| Pencil | `#2d5b86` | interpretation notes, focus ring on paper |
| Lamplight | `#f2c46d` | the single action accent on night surfaces (Enter, current page, focus) |
| Rubric red | `#a33a2c` | meaning only: Jacobs 1890 marker, wrong answer, the "older ending" |
| Sage | `#3d7a5f` | meaning only: the softened retelling, right answer |

All text passes WCAG AA (`tests/contrast-audit.cjs`: 0 failures across 264 text elements in 8 states, at 1280×720 and 1024×768).

## Type

Bundled locally as WOFF2 subsets (SIL OFL 1.1, `assets/fonts/LICENSE-NOTO.txt`). Every board renders the same faces, offline.
- **Noto Serif Display Medium:** chapter headlines, the closing quotation, scores and big numbers.
- **Noto Serif:** reading text on paper; italic for pencil notes.
- **Noto Sans:** controls, labels and buttons.

Sentence case everywhere, no tracked capitals. Chapter labels read "Chapter 2: Interactive experiment", because chapters *are* a sequence.

## Characters (our AI masters, unchanged)

| Character | Silhouette | Palette | Acting range in V7 |
|---|---|---|---|
| Wolf | tall, lanky, digitigrade, long snout, big bushy tail | charcoal-brown fur, cream muzzle/chest/tail tip, yellow eyes | walk-on, idle breath, inhale, huff, second inhale, puff; victory grin (straw/sticks); exhausted recoil, anger stomp, panic run off-stage (bricks) |
| Straw pig | round, short | pink, mustard overalls | idle, building, startled flinches, escape (turns and runs) |
| Sticks (furze) pig | slimmer | pink, olive overalls, teal kerchief | idle, building, startled flinches, escape |
| Brick pig | sturdy | pink, navy overalls | idle, building, startled flinches, hops, celebration hops after the wolf flees |

Line, shading and scale are as delivered: thick dark contour, cel shading, warm rim light. All clips are aligned to one feet line (≈0.95 of a 256 px cell) and one height (≈0.94), so a character never jumps when one clip hands over to the next. Facing: the wolf faces right (towards the house); pigs face left (mirrored); the panic run is mirrored to flee left.

## Staging and camera

- Stage composition: wolf left, house centre, pig right, moon top right. Callouts sit top centre on the calm sky.
- One camera move only: a slow **push-in (3.5 %) towards the wolf on the second, bigger breath**, released on the puff. A short shake on impact (V5) and the V6 wind, dust and debris complete the beat. All are off in Low Performance and reduced motion.
- The brick house is **built** in eight steps, synchronised with the eight frames of the pig's building clip.

## Atmospheres

| Chapter | Tone | Why |
|---|---|---|
| Invitation | deepest night | the familiar tale, before questioning it |
| Hidden endings | lamplit archive (warmer night) | reading old printed versions |
| House game | forest night | the illustrated world |
| Moral jury | late-night blue | deliberation |
| Team challenge | pre-dawn | testing what we learned |
| Real lesson | dawn slate | the critical reading |

## Motion principles

Anticipation and holds come from the authored clip timings (450 ms opening hold, 275–324 ms breath holds, 31–43 ms lunge frames). These are played from one clock with key poses never skipped. Overlap and follow-through come from the scene: wind after the lunge, the house reacting, the pig flinching a beat later. Reactions resolve: exhausted hold (700 ms), then anger, then exit, so the class reads each emotion before the next. UI motion is limited to colour/surface changes on interaction.

## Realism constraint: what the art can and cannot do

- The AI masters and clips are **flat raster drawings**. There are no layers, so they can't be rigged (Rive or skeletal) without redrawing parts. Rive CLI 1.12 is installed, but it wasn't used for that reason. See `DEVELOPMENT.md`.
- Inside each AI clip, small anatomy and costume details drift between frames. Better timing doesn't remove this.
- The pigs have no drawn startled, flee or celebrate poses. V7 performs those as transforms on the master (nudge, turn, run, hop) rather than inventing a different-looking pig.

### Specification for the missing pig frames (if they are commissioned or generated later)

Match the existing masters exactly: same proportions, outfit, line weight and palette. Transparent background, 512×512, feet line at 0.95 of the canvas, character height 0.94, facing right (the page mirrors). Keep identical framing across frames.

1. **Startled (each pig), 4 frames, 120 ms each:** neutral → ears up, eyes wide, body leaning back 8° → arms raised to chest → settle.
2. **Flee (straw and sticks), 6-frame run cycle, 100 ms each:** turned away from the wolf, ears back, overalls straps bouncing; the sticks pig's kerchief trailing.
3. **Relief/celebrate (brick), 6 frames, 140 ms each:** exhale with shoulders dropping, a small fist pump, a hop with both feet off the ground, landing with a smile.

Prompt base: "same character as the reference image, identical design, colours and proportions, full body, transparent background, consistent framing across frames, 2D cel-shaded storybook illustration, thick dark outline". Check every frame against the master before use. Reject any frame where the face, outfit or proportions change.

## Originality

No studio or franchise is copied. Unchanged review note from Round 3: the brick pig's navy overalls resemble an element of Disney's 1933 *Practical Pig*. There's no cap or instruments here, but judge this before public posting.
