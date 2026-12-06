# Nodal — a cymatics sand plate

An interactive Chladni-plate instrument in a single HTML file. Thousands of
sand grains migrate to the nodal lines of a vibrating square plate; sweeping
the drive frequency morphs one standing-wave figure into the next. The plate
also sings: the nearest resonance is mapped to a quiet pentatonic tone.

![Resonance atlas](docs/atlas.png)

*All 18 resonant mode groups in the instrument. Each tile is a live simulation
after the sand has settled.*

![The instrument running on q = 8](docs/ui.png)

*The instrument on q = 8: the free-edge (2,2) mode with its grid of nodal lines
and small star-like knots where the lines cross.*

## What it is

Nodal is a browser instrument and a small piece of computational art. It is
for people who like physics, generative visuals, or Chladni figures, and for
anyone who wants a dependency-free example of a real-time canvas simulation.
It is one self-contained page: no build step, no package manager, and no
network access at runtime.

## Run it

No build, no dependencies, and no server required.

| Variant | How |
|---|---|
| Open the file directly | `xdg-open index.html` (Linux), `open index.html` (macOS), or double-click it |
| Serve it locally | `python3 -m http.server 8000`, then open <http://localhost:8000> |

**Requirements**

- A modern desktop browser with Canvas 2D. The reference screenshots were
  rendered in Firefox.
- WebAudio is optional and starts only after your first click or drag.
- No network requests, external fonts, libraries, or data files.
- Node.js is needed only for the `debug/` harnesses (tested with Node 26).

If your browser refuses to run local files, use the local-server variant.

## Controls

| Action | Control |
|---|---|
| Change frequency continuously | drag the slider, or scroll over the plate |
| Jump to next/previous resonance | `◀` / `▶` buttons or `←` / `→` |
| Disturb the sand | drag on the plate (a local gust) |
| Strike the plate | `strike` button, `Space`, or double-click/tap the plate |
| Auto-sweep through all resonances | `sweep` button or `S` |
| Toggle the tone | `♪` button or `M` |
| Save the current plate as PNG | `save` (the UI is not included) |

The slider is intentionally not linear in frequency: it has a short plateau at
each resonance, so clean figures dominate and the morph happens quickly in the
middle.

## How the simulation works

**Plate modes.** The plate is modelled as a free-edge square membrane/plate.
Its real mode shapes are, up to signs and normalisation,

```text
W_mn(x,y) = cos(m π x) · cos(n π y),     m,n = 1,2,3,…
```

The instrument uses modes with `m,n ≤ 8` and `m²+n² ≤ 50`, which yields 18
resonance groups. Free edges are antinodes, so sand is *not* dragged onto the
rim — the visible figures are interior nodal networks. Degenerate modes with
the same `m² + n²` are combined into one real displacement field with equal
weights; different relative phases would give rotated/deformed variants of the
same family. Frequencies are ordered by `m² + n²` (an illustrative ordering
for a square plate, not a calibrated structural solve).

**Sand.** Each grain performs gradient descent on the squared local vibration
amplitude `A² = W²`, plus random kicks whose size scales with the local
amplitude and a global "excitation" that decays after you change frequency.
Grains are independent (no grain–grain collisions). This is a plausible
minimal model of Chladni sand, not a rigorous discrete-element simulation.

**Transitions.** Between two resonances the *signed* displacement fields are
linearly blended, then squared. Because the signed fields are blended, the
nodal lines move continuously; blending squared amplitudes instead would make
the sand collapse onto isolated intersection points. The result is an artistic
morph, not a transient structural solve.

![Morph between two resonances](docs/transition.png)

*Half-way between q = 5 and q = 8: the nodal network deforms continuously
instead of jumping.*

<details>
<summary>More example figures</summary>

![q = 17](docs/q17.png)

*q = 17: the (1,4) and (4,1) pair combined into one field.*

![q = 50](docs/q50.png)

*q = 50: the three-mode (1,7), (5,5), and (7,1) group.*

</details>

**Audio.** The nearest resonance index maps to a pentatonic pitch (E2 upward).
Two oscillators (sine + quiet triangle at the octave below) feed a low-pass
filter and a very low master gain. Toggle it off if you want silence.

## What works

- Live 2D simulation of 6,500 sand grains on a 180×180 physics field.
- Continuous frequency morphing, 18 resonance groups, auto-sweep, drag gusts,
  strike, keyboard shortcuts, PNG export.
- Warm gold particle-density rendering over a relief-lit dark plate, with a
  moving specular sheen.
- Self-contained: no libraries, no external fonts, no network requests, no
  data files.

## Status and limitations

> [!WARNING]
> Nodal is an artistic instrument, not a calibrated structural or
> discrete-element solver. The plate model ignores stiffness, Poisson ratio,
> clamping, and drive-point coupling.

- **Audio was not auditioned by a human in this environment.** The WebAudio
  graph is standard and guarded, but headless Firefox cannot play sound here.
- **No mobile-device testing.** The layout has a compact breakpoint; touch
  drag and scroll are wired, but not verified on a real phone.
- **Frame rate is measured only under headless Firefox** on a heavily loaded
  shared machine. The in-page benchmark gave ~16 ms/frame (~61 fps) during a
  quiet interval and ~78 ms/frame (~13 fps) during a later run when the host
  load average was ≈45; the page did not change between those runs. Treat the
  numbers as environment-dependent, not a hardware guarantee. The design uses
  one 180×180 field update, a 300×300 particle buffer, and two scaled
  `drawImage` calls per frame (surface and sand). Performance on low-end
  hardware is `unverified`.
- Sand has no collision or finite-size effects; very dense knots at some node
  crossings are a known artefact (and, conveniently, look like sand piles).

## Performance notes

- The field is rebuilt only when the frequency/position changes; the surface
  image is re-rendered at the same time.
- Particles are splatted into a 300×300 density buffer with a tone-mapped LUT
  and upscaled, instead of issuing thousands of canvas draw calls per frame.
- The physics field is 180×180, which keeps the per-frame CPU cost low while
  still resolving the patterns.

## Development and verification

There is no automated UI test suite. The physics/design harnesses are plain
Node scripts with no packages:

```bash
node debug/field-test.js     # ASCII mode shapes and settling statistics
node debug/modes-ascii.js    # equal-weight vs alternating-sign combinations
node debug/tune.js           # settling rates and gradient variants
```

Syntax-check the inline script:

```bash
awk '/<script>/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/nodal-inline.js
node --check /tmp/nodal-inline.js
```

The page also exposes a deterministic static "shot" mode used to generate the
images in `docs/`:

```text
index.html#shot&q=17&steps=1100      # pre-settle on q = 17, draw one frame
index.html#shot&p=1.5&steps=900      # half-way between q = 5 and q = 8
index.html#shot&i=5&bench=120        # 120-frame in-page timing benchmark
```

`i` is the group index (0…17); `q` selects by `m²+n²`; `p` is a fractional
group position. Without `#shot`, the page runs normally.

## Deploying

The app is one static file, so GitHub Pages needs no workflow or build step.
Enable **Settings → Pages → Deploy from a branch**, then choose `main` and
`/(root)`. The entry point is `index.html`.

## Repository layout

```text
index.html        the whole instrument (self-contained)
README.md         this file
JOURNAL.md        timestamped build log, decisions, honest status
docs/             atlas + selected screenshots (generated by index.html)
debug/            plain-Node physics/design harnesses
LICENSE           MIT
.gitignore        local/editor noise
.gitattributes    LF line endings, binary image handling
```

## Contributing

Issues and pull requests are welcome. Keep the project dependency-free: the
instrument must keep running from a single `index.html` with no build step.

## Sources and license

- No external code, assets, fonts, or data are used. All simulation,
  rendering, UI, and audio code is original, written for this project.
- The mathematics is standard plate/membrane modal analysis
  (`cos(mπx)cos(nπy)` mode shapes and `m²+n²` degeneracy ordering); no source
  text was copied.
- Code: [MIT](LICENSE), © 2026 dimassaa. The generated images in `docs/` may be
  reused freely (CC0).
