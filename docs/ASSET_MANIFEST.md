# Asset manifest

Generated from the files on disk (3 Dec 2026) by the snippet in `DEVELOPMENT.md`. Sizes are raw bytes on disk.

**Provenance of character art:** AI-generated for this project (see `characters-ai/`; the generator and prompts were not recorded in this repository). No third-party character art is used. The masters in `characters-ai/` are kept unchanged and are not shipped in the public release.

## Runtime character assets (`assets/ai/`)

| File | Pixels | Alpha | Frames / timing | Bytes | Used by V7 page | Provenance / notes |
|---|---|---|---|---|---|---|
| `bricks-building-atlas.webp` | 1024×512 | yes | atlas 4×2 cells of 256 px | 150,778 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `bricks-building.webp` | 280×280 | yes | 8 frames, 1120 ms (animated WebP) | 165,900 | no (kept for V4/V5 builds) | derived from characters-ai masters/GIFs (V3–V5) |
| `bricks-master.webp` | 512×512 | yes | still | 38,948 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `hero-pig1-atlas.webp` | 1024×256 | yes | 4 poses (rest, wave, cheer, hands on hips), cells of 256 px | 54,942 | yes (homepage) | V7 homepage: cells 0, 1, 3, 6 of `pig-1/Cheerful Pig Building Action Sprite Sheet.png`, mirrored, feet-anchored (`tools/make_hero_atlases.py`) |
| `hero-pig2-atlas.webp` | 1024×256 | yes | 4 poses (rest, worried, pointing, curious lean), cells of 256 px | 59,240 | yes (homepage) | V7 homepage: cells 0, 1, 2, 5 of `pig-2/Pig 2’s Stick-Building Adventure.png`, mirrored, feet-anchored |
| `hero-pig3-atlas.webp` | 768×256 | yes | 3 poses (rest, thinking, confident), cells of 256 px | 43,112 | yes (homepage) | V7 homepage: cells 0, 1, 7 of `pig-3/Pig Brick-Building Animation Sequence.png`, mirrored, feet-anchored |
| `hero-wolf-atlas.webp` | 1280×640 | yes | atlas 4×2 cells of 320 px: 5 breathing, blink, sly fists, lean | 149,322 | yes (homepage) | V7 homepage: breathing GIF frames 0–5, Celebration GIF frame 2, Blow GIF frame 1, framed to `wolf-master.webp` |
| `sticks-building-atlas.webp` | 1024×512 | yes | atlas 4×2 cells of 256 px | 175,498 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `sticks-building.webp` | 280×280 | yes | 8 frames, 1120 ms (animated WebP) | 194,246 | no (kept for V4/V5 builds) | derived from characters-ai masters/GIFs (V3–V5) |
| `sticks-master.webp` | 512×512 | yes | still | 37,068 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `straw-building-atlas.webp` | 1024×512 | yes | atlas 4×2 cells of 256 px | 154,472 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `straw-building.webp` | 280×280 | yes | 8 frames, 1120 ms (animated WebP) | 171,934 | no (kept for V4/V5 builds) | derived from characters-ai masters/GIFs (V3–V5) |
| `straw-master.webp` | 512×512 | yes | still | 41,478 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-anger-atlas.webp` | 1536×256 | yes | atlas 6×1 cells of 256 px | 89,230 | yes | V7: built from characters-ai/wolf/Animated Wolf Anger Escalation.gif (6 frames, re-framed) |
| `wolf-exhausted-end.webp` | 320×320 | yes | still | 14,056 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-house-falls-atlas.webp` | 1792×1536 | yes | atlas 7×6 cells of 256 px | 671,422 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-house-falls.webp` | 280×280 | yes | 42 frames, 4300 ms (animated WebP) | 664,852 | no (kept for V4/V5 builds) | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-house-stands-atlas.webp` | 2048×1536 | yes | atlas 8×6 cells of 256 px | 691,230 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-house-stands.webp` | 280×280 | yes | 44 frames, 4300 ms (animated WebP) | 687,602 | no (kept for V4/V5 builds) | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-idle.webp` | 280×280 | yes | 6 frames, 1800 ms (animated WebP) | 93,390 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-master.webp` | 512×512 | yes | still | 39,404 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-run-atlas.webp` | 1536×256 | yes | atlas 6×1 cells of 256 px | 87,970 | yes | V7: built from characters-ai/wolf/Panicked Wolf Running Animation.gif (6 frames, re-framed) |
| `wolf-victory-end.webp` | 320×320 | yes | still | 19,896 | yes | derived from characters-ai masters/GIFs (V3–V5) |
| `wolf-walk-atlas.webp` | 2048×256 | yes | atlas 8×1 cells of 256 px | 102,830 | yes | V7: built from characters-ai/wolf/Animated Wolf Walking Cycle.gif (8 frames, re-framed) |

`assets/ai/original_v4_clips/` holds the V4 animated WebPs that the atlases were cut from. They are kept for reversibility and never shipped.

## Source masters (`characters-ai/`, not shipped)

| File | Pixels | Frames | Bytes | Status in V7 |
|---|---|---|---|---|
| `pig-1/Cheerful Pig Building Action Sprite Sheet.png` | 1774×887 | 1 | 1,411,803 | build atlas; homepage poses |
| `pig-1/Cheerful Pig in Mustard Overalls.png` | 1254×1254 | 1 | 1,235,155 | source of earlier atlases / masters |
| `pig-2/Cheerful Pig Builder Character.png` | 1254×1254 | 1 | 978,791 | source of earlier atlases / masters |
| `pig-2/Pig 2’s Stick-Building Adventure.png` | 1774×887 | 1 | 1,481,729 | build atlas; homepage poses |
| `pig-3/Confident Pig in Blue Overalls.png` | 1254×1254 | 1 | 1,171,095 | source of earlier atlases / masters |
| `pig-3/Pig Brick-Building Animation Sequence.png` | 1774×887 | 1 | 1,485,888 | build atlas; homepage poses |
| `wolf/Animated Big Bad Wolf Celebration.gif` | 512×512 | 6 | 270,083 | homepage: sly-fists pose (frame 2) |
| `wolf/Animated Wolf Anger Escalation.gif` | 512×512 | 6 | 295,336 | anger clip |
| `wolf/Animated Wolf Walking Cycle.gif` | 443×443 | 8 | 259,121 | walk-on clip |
| `wolf/Big Bad Wolf’s Exhausted Recoil.gif` | 443×443 | 8 | 313,071 | source of earlier atlases / masters |
| `wolf/Mischievous Cartoon Wolf in Charcoal Fur.png` | 1254×1254 | 1 | 867,887 | source of earlier atlases / masters |
| `wolf/Mischievous Wolf Blow Animation.gif` | 443×443 | 8 | 323,605 | homepage: lean pose (frame 1) |
| `wolf/Mischievous Wolf Breathing Animation.gif` | 512×512 | 6 | 241,659 | idle loop; homepage breathing and blink |
| `wolf/Panicked Wolf Running Animation.gif` | 512×512 | 6 | 322,769 | exit clip |
| `wolf/Wolf’s Dramatic Inhale Build-Up.gif` | 443×443 | 8 | 289,891 | source of earlier atlases / masters |

## Scenery (`assets/scenery/`)

| File | Bytes | Used |
|---|---|---|
| `archive.svg` | 773 | yes |
| `bricks-roof.svg` | 1,144 | yes |
| `bricks-wall.svg` | 3,575 | yes |
| `forest.svg` | 4,614 | yes |
| `intro-forest.svg` | 1,568 | yes |
| `retelling.svg` | 773 | yes |
| `sticks-roof.svg` | 886 | yes |
| `sticks-wall.svg` | 4,846 | yes |
| `straw-roof.svg` | 3,556 | yes |
| `straw-wall.svg` | 11,198 | yes |

`archive.svg` and `retelling.svg` are still referenced by the V4 rule for the version cards, but V5.2-unslop hides them (`content:none`). They are tiny and harmless.

## Fonts (`assets/fonts/`)

| File | Bytes | Licence |
|---|---|---|
| `NotoSans-Regular.woff2` | 15,112 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |
| `NotoSans-SemiBold.woff2` | 15,092 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |
| `NotoSerif-Italic.woff2` | 18,380 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |
| `NotoSerif-Regular.woff2` | 17,292 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |
| `NotoSerif-SemiBold.woff2` | 18,100 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |
| `NotoSerifDisplay-Medium.woff2` | 17,308 | SIL OFL 1.1, Google (Noto). Subset to the characters this page uses. See `LICENSE-NOTO.txt` |

## Atlas format

Each atlas is a static WebP grid of 256×256 cells, read left to right, top to bottom. Frame start times live in the `manifest` in `index.html`, taken from the source GIF/WebP timings, not uniform. Every character cell is aligned to the same feet line (≈0.95 of the cell) and character height (≈0.94), so swapping clips does not jump. The 512 px masters are framed to match atlas frame 0 in CSS/JS (V5.1).

## Quality notes (honest)

- Frame-to-frame anatomy and costume details drift slightly inside the AI clips (an ear, a claw, fur tufts). Timing cannot fix this. Fixing it needs redrawn in-betweens.
- The pigs have only a master pose and a building clip. There are no startled, flee or celebrate drawings. Those reactions are transform-based (nudge, hop, turn and run) on the master image.
- No layered/rigged sources exist, so Rive or skeletal rigs were not used (see `ART_DIRECTION.md`).
