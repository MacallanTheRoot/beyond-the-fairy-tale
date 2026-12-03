# Rive CLI vs GSAP vs native: for an offline classroom deck

**Hard requirement:** the deck runs by double-clicking one HTML file (`file://`) on an unknown classroom computer with no Wi-Fi.

**Decision for this round:** neither. I used inline SVG with the browser's built-in Web Animations API: zero dependencies, 0 KB added runtime, works under `file://`. Measured in Chromium: 150 frames over 2.5 s, worst frame 16.8 ms, no dropped frames.

## What I verified

- **`fetch()` is blocked under `file://` in Chromium.** I tested this here: a local `fetch('t.bin')` fails with `TypeError`. Any runtime that loads a `.riv` file or a `.wasm` module by URL breaks when the deck is double-clicked, unless those bytes are inlined as base64 or the deck is served from a local web server. (Firefox wasn't tested; its Playwright build isn't installed.)
- **Rive CLI installer** (`~/Downloads/rive-install.sh`, read, **not executed**): downloads a binary from `releases.rive.app`, checks it against a SHA-256 manifest, and installs to `~/.rive`. Builds exist for Linux x64 and macOS arm64 only (Windows uses a separate PowerShell script). Commands it advertises: `rive create`, a live preview window (needs libEGL/GLES/X11), `rive docs`, `rive samples`, and `rive login`, which is needed only for `--publish` / `push`. I didn't install it, because that means downloading and running a third-party binary, and the evaluation below doesn't depend on it. If you want hands-on authoring experience, run the installer yourself and try `rive create` plus `rive samples`.

## Comparison

| | Native (WAAPI + SVG), *chosen* | GSAP | Rive (CLI-authored `.riv` + web runtime) |
|---|---|---|---|
| Works from `file://` | Yes | Yes, if the script is inlined (no fetch) | Only if the `.riv` **and** the WASM runtime are base64-inlined. Otherwise blocked (verified above) |
| Added weight | 0 KB | ~70 KB minified core, inlined | WASM runtime plus JS wrapper, typically hundreds of KB to over 1 MB (check the exact current size before committing), plus ~33% base64 overhead |
| License | n/a | Free, including the former bonus plugins, under GSAP's own "standard no-charge" license (not OSI open source; it restricts use in tools that compete with Webflow). Fine for a classroom deck; keep the license text with the file | Runtimes are MIT. The CLI and editor are Rive's own products and need an account for publishing. Confirm terms before relying on them |
| Authoring | Hand-written keyframes (shown in the prototype with a scrubber) | Same, with better sequencing (`timeline()`, labels, `stagger`) | Visual or state-machine authoring, bones and meshes, designer-friendly |
| Strength | Nothing to install or ship; same file opens anywhere | Nicer timeline ergonomics; very robust cross-browser | Real character animation: mesh deformation, blend states, interactive state machines |
| Risk | Verbose keyframes; SVG transform origins need `transform-box` care | Another dependency to vendor and update | Toolchain lock-in; platform-limited CLI; bigger offline payload; harder to review in a diff |

## Recommendation

1. **Now:** keep native SVG + WAAPI. The wolf rig needs only transforms and opacity, and native already holds 60 fps with no dependencies.
2. **Adopt GSAP only if** we go beyond about three choreographed sequences and keyframe bookkeeping becomes the bottleneck. Vendor `gsap.min.js` inline (never from a CDN) and keep its license header.
3. **Adopt Rive only if** we need deformation, lip-sync, or state-machine-driven characters that a few dozen SVG parts can't fake. Plan for inlined WASM and `.riv` data, test the double-click path on Windows and macOS, and keep an SVG fallback.

## Round 2 addendum (measured)

The decision stands: native SVG + Web Animations API, no libraries. Under emulated 20× CPU throttling the cost is **style recalculation** of the animated SVG parts, not script time. Neither GSAP nor Rive is needed to fix that:
- GSAP would drive the same SVG properties and pay the same restyle cost, plus its own per-frame script.
- Rive's canvas/WASM renderer avoids SVG restyling but would still need its runtime and the `.riv` file inlined for `file://`, plus GPU canvas work on boards whose GPUs we can't measure.

The lever we control is how many parts animate: Low Performance Mode cuts it from 38 to 20, and cuts main-thread time on the wolf run from 66% to 38% at 6× (see `TECHNICAL_REPORT_R2.md`).
