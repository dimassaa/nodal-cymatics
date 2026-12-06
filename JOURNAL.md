# JOURNAL — Nodal (cymatics sand plate)

## Session log

- **2026-12-06 17:00:50** start. Empty directory. `node v26`, `python 3.14`, `firefox` available.
- **17:01** Project chosen: **Cymatics Sand Lab** — an interactive Chladni-plate
  simulation. Sand grains migrate to the nodal lines of a vibrating square
  plate; sweeping the drive frequency morphs the figures continuously. Vision:
  dark laboratory, glowing sand, audible tone, draggable "bow", presets, PNG
  export. Single self-contained `index.html`, no build step.
- **Why this:** visually spectacular, real physics/math, and compact enough to
  finish and polish in one session.

### Definition of done (minimum)
1. `index.html` opens and renders a live Chladni pattern at 60 fps.
2. Frequency slider morphs between resonant mode groups.
3. Mouse drag disturbs the sand; patterns re-settle.
4. README explains how to run and what is/isn't done.

### Initial assumptions (superseded — kept for the record)
- "Plate" is modeled as a simply-supported square plate: modal shapes
  `sin(m*pi*x)*sin(n*pi*y)`, eigenfrequency ordering by `m^2+n^2`.
- Between resonances the time-averaged squared amplitude fields are blended
  (artistic interpolation, not a full transient solve).
- Sand dynamics: gradient descent on `A^2` plus vibration-proportional noise.

*The clamped sine basis and the squared-amplitude blending were both replaced
during the build; the final choices are under "Decisions / assumptions" below.*

## Status log

- **17:05–17:08** First `index.html` built (single file, canvas, WebAudio,
  sand particles, slider, presets, save). First screenshot exposed a physics
  bug: using a *clamped* plate basis (`sin*sin`) and a sum of squared mode
  amplitudes drove all sand onto the plate rim and made degenerate modes
  collapse to isolated points.
- **17:09–17:12** Switched to a **free-edge** cosine basis and a *single real
  combined displacement* per resonance (`W = Σ c_k cos(mπx)cos(nπy)`,
  `A² = W²`). This produces line nodes, no rim accumulation, and figures that
  match real Chladni plates. Verified with a standalone Node harness
  (`debug/field-test.js`, `debug/modes-ascii.js`).
- **17:12–17:15** Aesthetic pass: gold particle density buffer, blue
  relief-lit plate, moving specular sheen, glass control bar. Increased
  gradient rate to 0.0031 to shrink the flat "quartic" trap at node crossings.
- **17:15–17:17** Transition bug: blending *squared* amplitudes made sand
  collapse to isolated intersection points between resonances. Fixed by
  blending the signed displacements instead, then squaring. Added a plateau
  in the slider mapping so clean resonance figures dominate and the morph
  happens quickly in the middle.
- **17:17** Performance check via a built-in `#shot&bench=120` mode: headless
  Firefox reports ~16.4 ms/frame (~61 fps) with a field rebuild every frame
  (worst case) during a quiet interval. Live mode rebuilds only when the
  slider moves.
- **17:18** Syntax check of the inline script (`node --check`): OK.
- **17:19–17:20** Generated the 18-tile resonance atlas and full-UI screenshot
  from the page itself (`#shot&i=…`), then wrote README + LICENSE.
- **17:22–17:27** Cleanup and verification pass:
  - removed dead variables/branches (`paused`, `phase`, `shotMode`, etc.);
  - audio pitch now updates in `buildField` whenever the nearest resonance
    changes, so jumps/prev/next stay in tune;
  - `setPointerCapture` is guarded against synthetic/unsupported pointers;
  - double-click/tap strike wired;
  - interaction smoke test (synthetic pointer drag + slider input + Space +
    Next) reports **“interact ok”** with no exceptions;
  - PNG export capability verified synchronously via `canvas.toDataURL`
    (246,062 bytes at 1000×700); `save` uses the equivalent `toBlob`.
- **17:28** Final q=17 screenshot after all edits: renders correctly.
- **17:29–17:30** Final bench re-run reported ~77.6 ms/frame (13 fps), but the
  host load average was ≈45 (other projects' processes); the page code was
  unchanged from the 16.4 ms run. Treat both numbers as load-dependent
  environment samples, not a stable benchmark. README updated to say so.
- **17:30** Wrote final docs. Stopping early: the instrument is complete and
  runnable; the only unverified items are real audio output and real mobile
  hardware (see README “What is not done / verified”).
- **17:31** Final checks: inline script syntax OK; all README image references
  exist; no external network references. Done.

## Final summary

**Deliverable:** `index.html` — a single-file,
dependency-free interactive Chladni/cymatics instrument. Open it directly in a
browser. `README.md` explains the physics, controls, test modes and honest
limitations. `docs/atlas.png` is a generated atlas of all 18 resonance groups.

**What works and was verified here**
- Live canvas rendering and the rAF loop (headless Firefox screenshots).
- Pre-settled static mode for every one of the 18 resonance groups (atlas).
- Continuous morph between resonances (screenshots at fractional `p`).
- Pointer drag / slider / keyboard / next-prev handlers (synthetic event
  smoke test, no exceptions).
- Canvas PNG export capability (`toDataURL`, 246,062 bytes).
- In-page benchmark: 16–78 ms/frame at 1400×900 in headless Firefox while
  rebuilding the field every frame, depending on shared-host load (host load
  average was ≈45 during the slow sample). Not a stable hardware benchmark.
- `node --check` on the inline script; all three `debug/` Node harnesses run.

**Not verified / known limits**
- Audio was never auditioned (no sound device in headless environment).
- No real phone/tablet test.
- The physics is an artistic minimal model, not a calibrated structural or
  discrete-element solver. Some node crossings form dense knots (“sand
  piles”); acceptable by design.
- The project was not a git repository during the build; it was initialized
  afterwards for publication.

**Total elapsed:** 17:00:50 → 17:31, about 30 minutes of wall clock.

**Lessons worth keeping**
- Summing squared modal amplitudes is wrong for a *single* driven mode shape:
  it turns line nodes into isolated points. Use one signed real displacement
  per resonance, then square.
- Blending squared amplitude fields between resonances produces spurious
  point-like attractors; blend the signed displacements instead.
- A clamped (sin·sin) basis makes the rim a global attractor and hides the
  interior figure; a free-edge (cos·cos) basis gives the familiar Chladni
  figures and no rim frame.
- Headless Firefox is enough to iterate on a canvas/WebAudio project if the
  page exposes a deterministic `#shot` mode.


### Decisions / assumptions
- Free-edge (Neumann) cosine modes; equal-weight combination of degenerate
  modes. This is one physical choice of relative phase, not the only one.
- Eigenfrequency ordering by `m²+n²` is an illustrative ordering for a square
  plate, not a calibrated structural solve.
- Uniform-mass sand grains, no grain-grain collisions. Accumulation is from
  gradient descent on the local vibration amplitude plus vibration-scaled
  random kicks. Intentionally a plausible model, not a rigorous DEM.
- Audio is optional, starts only after a user gesture, and maps the nearest
  resonance index to a pentatonic pitch.
- No external assets, fonts, libraries or data. Everything is generated.

## Publication

- **2026-12-06** Repository initialized for GitHub. README restructured for
  publication, MIT license assigned to `dimassaa`, `.gitignore` and
  `.gitattributes` added; the instrument itself was not changed.
