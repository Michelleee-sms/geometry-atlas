# Geometry Atlas

Geometry Atlas is an interactive, English-language learning site for college mathematics majors studying analytic, projective and hyperbolic geometry. It turns equations and coordinate transformations into manipulable pictures rather than asking students to infer a shape only from symbols.

- **Live demo:** https://michelleee-sms.github.io/geometry-atlas/ (deployed three-track release)
- **Source:** https://github.com/Michelleee-sms/geometry-atlas
- **Original submission version:** `v1.0.0` (seven lessons; later expansions do not rewrite this tag)
- **Current verification date:** 2026-12-29

## 1. Background, users and goals

Abstract geometry courses introduce quadrics, homogeneous coordinates and projective transformations before students have reliable visual intuition for them. Static figures show only one parameter choice, while a general-purpose CAS does not always explain which mathematical quantity a control changes.

Geometry Atlas addresses that gap with small, focused scenes. The intended user is a student who has seen vectors, matrices and basic conics and wants to check or build intuition. Every lesson states the mathematical idea, provides a complete input-to-output interaction, and ends with two multiple-choice exercises that give the answer and explain the reasoning.

### Implemented lessons

| Track | Lesson | Interaction and verified output |
| --- | --- | --- |
| Analytic geometry | Quadric surfaces | Select six standard families, change semi-axes, show horizontal sections, and display both ruling families on the one-sheet hyperboloid and hyperbolic paraboloid in GeoGebra 3D. |
| Analytic geometry | Conics from a cone | Change a slicing plane and observe ellipse/parabola/hyperbola transitions. |
| Analytic geometry | Diagonalize a conic | Change `a, b, c`, rotate axes, and eliminate the cross term using the eigenvector angle. |
| Projective geometry | 1. Homogeneous coordinates | Drag a point, rescale its representative, and move the common infinite point of parallel lines. |
| Projective geometry | 2. The projective plane | Build RP² through interactive sphere, disk and Möbius-band models, then orbit a normalized WebGL rendering of Boy's surface and inspect its self-intersection. |
| Projective geometry | 3. The cross-ratio | Drag four points and a projection center; compare cross-ratios before and after projection. |
| Projective geometry | 4. One conic, three affine views | Choose the line at infinity and obtain an ellipse, tangent parabola, or two-branched hyperbola from one projective conic. |
| Hyperbolic geometry | 1. Three models | Drag one point among the Poincaré disk, Klein disk and upper half-plane while explicit conversion formulas update every coordinate readout and geodesic. |
| Hyperbolic geometry | 2. Distance, midpoints, and circles | Compare logarithmic distance with Euclidean distance, construct a geometric-mean midpoint, and separate a hyperbolic circle's two centers. |
| Hyperbolic geometry | 3. Elliptic, parabolic, hyperbolic | Classify standard Möbius isometries by fixed points and follow repeated forward and inverse orbits. |

A GeoGebra 3D sandbox also supports free equations, a saddle preset and a cone preset. Eight lessons include a self-hosted **2–3 minute MP4** with English narration, a default Simplified Chinese WebVTT subtitle track, a poster and an expandable bilingual transcript: all four projective lessons and all four hyperbolic routes.

## 2. Course knowledge and core design

### Data structures

- A central conic is stored as three coefficients `{ a, b, c }`, representing `ax² + 2bxy + cy² = 1`. This is equivalent to the symmetric matrix `[[a,b],[b,c]]` and avoids duplicated off-diagonal state.
- Homogeneous points and lines use immutable three-tuples `[X,Y,Z]`. The same representation supports affine points, infinite points and line coefficients.
- Hyperbolic points use `{x,y}` complex-plane coordinates. Geodesics are tagged diameter/arc records, and shared pure functions handle model conversion, distance, circle centers and Möbius classification.
- Lesson definitions are a typed registry in `src/data/tracks.ts`; React Router resolves a lesson ID and lazily loads its component.
- Exercise content is a typed registry in `src/data/exercises.ts`, keyed by lesson ID. The shared `ExerciseSet` component stores selected option indices and derives feedback from each exercise's recorded answer and explanation.
- Pure mathematical functions live in `src/lib`, separate from React and Canvas rendering. This makes the calculations directly testable.

### Algorithms

**Orthogonal diagonalization.** For `A = [[a,b],[b,c]]`, the two eigenvalues are

```text
λ₁,₂ = ((a+c) ± hypot(a-c, 2b)) / 2
θ = atan2(2b, a-c) / 2
```

`hypot` computes the discriminant's square root without an unnecessary intermediate overflow. Rotation gives `QᵀAQ = diag(λ₁,λ₂)`. The code independently computes the rotated cross-term coefficient

```text
B(θ) = (c-a) sin(2θ) + 2b cos(2θ)
```

so the UI exposes *why* the angle works instead of displaying only a final answer. Eigenvalue signs classify ellipse, hyperbola, parallel lines and empty real solution sets.

**Homogeneous line intersection.** Two distinct projective lines with coefficient triples `l,m` meet at `cross(l,m)`, normalized only for display. Parallel affine lines therefore need no special-case slope equation: their intersection has third coordinate zero. Direction vectors use cosine and sine, so vertical lines are supported without division by zero.

**Changing the line at infinity.** The fixed projective conic is `Y² = XZ`. Three explicit invertible coordinate changes send `X+Y+Z=0`, `X=0`, or `X-Z=0` to `w=0`. Substitution into the same conic yields respectively `u²+uv+v²=u`, `u=v²`, and `u²-v²=u`. The visual comparison is therefore algebraic, not three unrelated drawings.

**Cross-ratio and projection.** The existing Canvas lesson computes line intersections and directed parameters on the target line. It compares

```text
(A,B;C,D) = AC · BD / (BC · AD)
```

before and after central or parallel projection.

**Ruled quadrics.** The one-sheet hyperboloid uses `r±(t,θ) = (a(cosθ ∓ t sinθ), b(sinθ ± t cosθ), ct)`. Direct substitution gives `x²/a² + y²/b² - z²/c² = 1+t²-t² = 1`. For the saddle, `z = (x/a-y/b)(x/a+y/b)` gives two linear equations whenever either factor is fixed. GeoGebra draws finite segments of both families, with visibility synchronized to the selected surface and its current parameters.

**Constructing the projective plane.** The interactive model follows `RP² = S²/(x∼−x)`. Choosing the upper hemisphere leaves only antipodal identifications on its equator; vertical projection produces a disk whose glued boundary is the line at infinity. Exterior affine points `[λcosθ:λsinθ:1]`, with `t=1/λ`, give a rectangle whose edge identification `(0,t)∼(π,−t)` is a Möbius band. Gluing a disk to its boundary produces the crosscap model of RP².

**Hyperbolic models and distance.** Poincaré geodesics are diameters or circles satisfying `|z₀|² = 1 + R²`. The maps `P(z)=2z/(1+|z|²)` and `C(z)=(z-i)/(z+i)` convert the same point and geodesic to the Klein disk and from the upper half-plane to the Poincaré disk. Distances use `cosh d(z,w) = 1 + |z-w|²/(2 Im(z)Im(w))` in the upper half-plane. Consequently `d(ia,ib)=|ln(b/a)|`, the vertical midpoint has height `√(ab)`, and a hyperbolic circle centered at `a+ib` with radius `R` has Euclidean center `a+ib cosh R` and Euclidean radius `b sinh R`.

**Hyperbolic isometries.** Orientation-preserving isometries are represented by real Möbius maps up to matrix sign, `PSL(2,R)`. The lesson implements the standard elliptic rotation about `i`, parabolic translation `z↦z+b`, and hyperbolic dilation `z↦λz`; their fixed-point signatures and translation length `|ln λ|` are derived and independently tested.

### Complexity and trade-offs

- Diagonalization, coefficient rotation, homogeneous normalization and 3D cross products use **O(1) time and O(1) extra space** per parameter update.
- Canvas curves are sampled polyline approximations. With `N` samples per curve, rendering costs **O(N) time and O(N) temporary point storage**; `N` is fixed by the component, not by user input.
- GeoGebra and Three.js perform their own tessellation and rendering. Geometry Atlas supplies parameters and disposes WebGL geometries/materials on unmount.
- Exact floating-point algebra is not attempted. Tests use numerical tolerances where different operation orders can differ by one machine epsilon; UI values are rounded only for display.
- A custom Canvas implementation was chosen for the new 2D lessons because the formulas are small and testable, the scenes work offline, and no external engine delay obscures the concept. GeoGebra remains where free 3D orbiting and general equation input are most useful.

## 3. Installation and running

### Requirements

- Node.js 24.x is recommended (verified with Node.js 24.22.x).
- npm 11 or later.
- A modern browser with WebGL for the Three.js scene. GeoGebra lessons additionally require access to `geogebra.org`.

### Local setup

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally **http://localhost:5173**. The app uses hash routing, so it also works from static hosting without server rewrite rules.

### Production build

```bash
npm run build
npm run preview
```

The static site is written to `dist/`. The live deployment uses the repository's `gh-pages` branch.

### Minimal demonstration

1. Open **Diagonalize a conic** and press **Diagonalize**. The initial equation `2x² + 1.6xy + y² = 1` becomes diagonal and the `xy` readout is `0.000`.
2. Open **Homogeneous coordinates**, rotate the pair to `90°`, and verify the common infinite point `[0 : 1 : 0]`. Change only line separation; the point remains fixed.
3. Open **One conic, three affine views** and select all three buttons. The left conic stays fixed while the right chart and affine type change.
4. In **Quadric surfaces**, select **Hyperboloid I** and **Show both ruling families**. Blue and rust straight segments lie on the curved surface; repeat on **Hyperbolic paraboloid**.
5. In **The projective plane**, select **Build RP²** and step through **Sphere**, **Disk**, and **Möbius band**. Change the sliders to follow antipodal pairs and reversed edge identifications.
6. In **A world without the parallel postulate**, compare the 0°, 60° and 90° presets. The relation changes from intersecting to asymptotic to ultraparallel.
7. In **Three models, one hyperbolic plane**, drag P and switch models; in **Distance, midpoints, and circles**, verify `d(0.5i,2i)=ln 4` and midpoint height `1`; in **Elliptic, parabolic, hyperbolic**, compare all three fixed-point signatures.
8. Play any of the eight projective or hyperbolic videos with **中文** subtitles enabled, or open its bilingual transcript. Each video is 2–3 minutes long, and the MP4 and VTT files are served locally from `public/videos/`.
9. At the end of any lesson, select an exercise option. The interface immediately reports whether it is correct and reveals the correct answer with a short explanation.

## 4. Tests and verified results

### Unit tests

```bash
npm test
```

**Actual result:** 4 test files, **49 tests passed**. Coverage includes the worked eigenvalue example `[[3,1],[1,3]]`, cross-term elimination, trace/determinant preservation, all central-conic sign regimes, cone-section classification and hyperbola sampling extents, homogeneous scaling, ordinary and infinite line intersections, vertical parallels, all three affine conic types, Boy-surface antipodal identification, seam continuity and threefold symmetry, GeoGebra-safe number formatting, orthogonal hyperbolic geodesics, origin and rounded limiting-angle edge cases, model-conversion round trips, distance invariance, geometric-mean midpoints, circle centers, Möbius classification and fixed points.

### Browser tests

```bash
npx playwright install chromium   # first test run only
npm run test:e2e
```

**Actual result:** **26 browser tests passed**. They fresh-load all eleven registered lessons and verify that each contains two exercises, check the numbered ten-lesson core menu and absence of an optional-foundation link, navigate all routes, exercise diagonalization, drag points, test vertical parallels, switch affine conic views, verify the harmonic cross-ratio preset, check both incorrect and correct exercise feedback, enable both ruling families on two quadrics, and step through all three projective-plane construction models. Hyperbolic tests cover all line relations, model conversion, distance/midpoint/circle readouts, isometry fixed points and translation length. Video tests verify all eight MP4 and VTT responses, default Chinese tracks, actual playback, 120–180 second durations and active subtitle cues. A 390-pixel mobile test checks all eight video lessons for horizontal overflow, Canvas/video sizing, transcripts and exercise feedback. Tests also fail on uncaught browser exceptions.

### Screenshots

```bash
npm run screenshots
```

This runs the same app in Chromium and regenerates the ten images in `docs/screenshots/`: the home page, all four projective lessons, Diagonalize a conic, and all four hyperbolic lessons.

### Canvas submission PDF

```bash
npm run submission
```

This renders `docs/submission.md` and its actual screenshots to `docs/Geometry-Atlas-Submission.pdf` with Chromium. Replace the name and department fields in the Markdown source before submission.

| Check | Result |
| --- | --- |
| TypeScript and Vite production build | Passed |
| Unit tests | 49/49 passed in four files |
| Chromium interaction/navigation/mobile/video tests | 26/26 functional tests passed |
| Documentation screenshot generation | 1/1 Playwright screenshot test passed; ten images regenerated |
| Screenshot review | Ten desktop pages and eight 390-pixel video pages checked; corrected menu truncation, readout stacking, poster overlap and video-control clearance |
| Video and Chinese subtitle playback | Passed for all eight MP4s: 129–143 seconds, actual playback and active `zh-Hans` cues |
| Uncaught exceptions in fresh-load route tests | None |

## 5. Project structure

```text
src/
├── components/       Shared lesson layout, exercises, controls and rendering wrappers
├── data/             Typed lesson and exercise registries
├── lessons/          Eleven interactive lesson components
├── lib/              Pure conic, projective and hyperbolic calculations
└── pages/            Home, lesson resolver and sandbox
public/
└── videos/           Eight MP4s, posters and Simplified Chinese WebVTT tracks
tests/
├── unit/             Vitest mathematical checks
└── browser/          Playwright routes, interactions, mobile/video checks and screenshots
docs/
├── screenshots/      Ten actual Chromium captures
└── submission.md     Canvas main-document source
```

## 6. Limitations and future work

- GeoGebra 3D lessons need an external service; the custom Canvas and WebGL scenes are self-contained. A future offline 3D renderer could remove that dependency.
- Curves are sampled for display, so extreme parameters can be clipped by the finite viewport. The symbolic readout remains valid even when a branch leaves the view.
- The schematic line-at-infinity panel represents directions and identifies its opposite ends; it is not a metric embedding of projective space.
- Boy's surface is an immersion of `RP²`, not an embedding; self-intersection is intentional.
- Keyboard and screen-reader alternatives to every drag interaction are incomplete. Sliders and buttons are native controls, but direct Canvas dragging should receive an accessible numeric-input alternative.
- No claim of a formal proof assistant is made. Unit tests independently check representative algebra and edge cases, while the written theory supplies the general reasoning.

## 7. Sources and AI use declaration

### Course and external resources

- Ye Fan, *Geometry I* lecture notes supplied by the project author: **Surfaces and Equations, Lectures 5–9**; **Coordinate Transformations, Lectures 10–13**; **Projective Geometry, Lectures 18–21**; and **Hyperbolic Geometry, Lectures 22–25**. The notes reference Chengye You's *Analytic Geometry*. They informed the mathematical presentation and examples across all three tracks. The PDFs are not redistributed in this repository.
- GeoGebra (`deployggb.js`) provides external 3D applets; its non-commercial terms apply.
- Three.js provides WebGL rendering and OrbitControls; Boy's surface uses Apéry's parametrization.
- GMyhf authored pull requests #1–#3, with Claude Code assistance declared in the PR descriptions. The reviewed and merged contributions corrected Boy's surface and GeoGebra ruling serialization, hyperbolic geodesic/orbit edge cases and explanations, cone-slider synchronization, conic classification and hyperbola extents, and the inline fallback when WebGL is unavailable.
- KaTeX renders mathematical notation. React, React Router, Vite and Tailwind CSS provide the application framework and styling.
- The eight video guides use locally generated Canvas animation, Microsoft Zira Desktop English narration through System.Speech, H.264/AAC encoding and original Simplified Chinese WebVTT captions. Each is 2–3 minutes long; no third-party video embed or network caption dependency is required.
- No account credentials, API keys or private configuration are included.

### AI collaboration

- **Tool used:** QoderCN coding agent.
- **AI participation:** requirement decomposition, initial and expanded React/TypeScript implementation, mathematical scene code, debugging, unit/browser test scaffolding, screenshot automation, documentation and deployment assistance.
- **Project author's decisions and responsibilities:** selecting the educational need and three-track scope, supplying the four course PDFs, requiring English instruction and English videos with Chinese subtitles, reviewing intermediate behavior, and taking responsibility for the final explanation and submission.
- **Verification:** the generated math was checked against the supplied lecture notes; pure functions were tested independently; all routes and principal interactions were exercised in Chromium; desktop/mobile screenshots were reviewed; and the production build and current public deployment were checked.
- **Representative collaboration cases:** (1) a navigation crash was traced to an effect implicitly returning `window.scrollTo`, then corrected and regression-tested; (2) a cropped Boy's surface was fixed by bounding-box centering and scaling rather than arbitrary camera changes; (3) a unit test initially used exact equality for equivalent cross products and was corrected to a documented floating-point tolerance after the failure was inspected.

The project author should be able to explain the formulas, design trade-offs, test results and limitations above rather than treating AI output as unexamined original work.
