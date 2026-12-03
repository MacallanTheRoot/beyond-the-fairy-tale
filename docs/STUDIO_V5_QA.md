# Studio V5 QA (2026-12-03)

## Modifications
- Switched wolf attack and pig construction animation from self-playing animated WebP to static sprite atlases, manually rendered on Canvas with the shared storyboard clock.
- Scheduled playback independent of accumulated render delays: late frames are skipped rather than slowing the 4.3-second story.
- Caps drawing frequency at up to 12 FPS, 7 FPS in Low Performance Mode; **these are software targets, not measured smart-board FPS**.
- Added Escape / Skip animation control to advance directly to a final result.
- Added subtle impact camera shake (disabled in low-performance/reduced-motion mode).
- Preserved original layout, literary context, jury, team quiz, notes, Classic fallback and offline support.

## Tests
- Chromium exercised with Playwright using a self-contained HTML/data-URI harness, because navigation to localhost is blocked in this container.
- Browser dimensions: 1280×720, 1024×768, and 390×844.
- Verified Studio asset loading, active wolf canvas playback, correct brick outcome, straw outcome via Skip, interruption and cleanup, jury vote/undo, quiz scoring, Low Performance while running, Classic mode toggle.
- Console and page JavaScript errors in the tested workflows: none.
- JavaScript parsing checked with Node.js.
- Atlas and master sizes verified by Pillow; public assets remain roughly the same total compressed size as V4.

## Unverified
- Real classroom smart-board frame rate, graphics memory use, browser version and 4K projector compatibility.
- Real GitHub Pages hosting/navigation (not published from this environment).
- Complete coverage of every rare interaction sequence; important paths tested but not exhaustive.

## Future art direction
The AI-generated source images already contain occasional inter-frame anatomy/style changes. Atlas playback corrects timing and start synchrony, but cannot repair inconsistencies embedded in the art. For true studio-quality expressions, rebuild selected animations from clean key poses or rig layered character art.
