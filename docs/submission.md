# Geometry Atlas — Course Project Submission

**Name:** [Add your name]  
**Department:** [Add your department]  
**Project:** Geometry Atlas — Interactive Analytic and Projective Geometry  
**Repository:** https://github.com/Michelleee-sms/geometry-atlas  
**Live demo:** https://michelleee-sms.github.io/geometry-atlas/  
**Review version:** Git tag `v1.0.0` on `main`  
**Verification date:** 2026-12-01

> Before Canvas submission, replace the two personal-information fields above. This Markdown file is the original document for the accompanying PDF.

## 1. Background and completed functionality

Geometry Atlas is designed for college mathematics majors who can manipulate matrices and equations but have not yet developed visual intuition for quadrics and projective coordinates. Static textbook diagrams cannot show continuous parameter changes, and a general-purpose CAS often hides the mathematical meaning of a transformation.

The completed site contains seven lessons across two tracks:

- **Analytic geometry:** six standard quadrics with live plane sections; conics obtained by slicing a double cone; and a rotating-axes laboratory that diagonalizes a central conic.
- **Projective geometry:** homogeneous coordinates and parallel lines meeting at infinity; an interactive cross-ratio perspectivity; one projective conic viewed as ellipse, parabola or hyperbola; and Boy's surface as an immersion of the projective plane.
- A GeoGebra 3D sandbox supports free equations and presets.

Each lesson provides an input-to-output workflow, mathematical explanation and guided experiments. The site is publicly accessible and also runs locally.

![Geometry Atlas home and seven-lesson registry](screenshots/home.png)

## 2. Course knowledge and key implementation

### 2.1 Orthogonal diagonalization

The lesson stores `ax² + 2bxy + cy² = 1` as `{a,b,c}`, equivalent to a symmetric matrix `A`. It computes

```text
λ₁,₂ = ((a+c) ± hypot(a-c, 2b)) / 2
θ = atan2(2b, a-c) / 2
```

An orthogonal coordinate change gives `QᵀAQ = diag(λ₁,λ₂)`. The cross-term coefficient is displayed independently as `B(θ) = (c-a)sin(2θ) + 2b cos(2θ)`, allowing the user to verify why the selected angle works. Eigenvalue signs classify ellipses, hyperbolas, parallel lines and empty real sets; positive eigenvalues also give ellipse semi-axes `1/√λᵢ`.

![Rotating axes and diagonalizing a conic](screenshots/diagonalize-conic.png)

### 2.2 Homogeneous coordinates and projective lines

Points and lines are represented by three-tuples defined up to nonzero scale. The intersection of two distinct projective lines is the cross product of their coefficient vectors. Consequently, parallel affine lines intersect in a point with third coordinate zero rather than requiring a separate Euclidean rule. Direction is stored with sine and cosine, so vertical parallels are handled without slope division.

![Homogeneous coordinates and the line at infinity](screenshots/homogeneous-coordinates.png)

### 2.3 One conic with three affine views

The fixed projective conic is `Y² = XZ`. Explicit coordinate changes send one of `X+Y+Z=0`, `X=0`, or `X-Z=0` to infinity. In the new charts, substitution yields respectively:

```text
u² + uv + v² = u     ellipse (no real intersection with infinity)
u = v²               parabola (one double, tangent intersection)
u² - v² = u          hyperbola (two real intersections)
```

The left panel remains unchanged while the right panel shows the new affine equation. This demonstrates that affine conic type depends on the choice of infinity.

![One projective conic and its affine ellipse view](screenshots/projective-conic.png)

### 2.4 Data structures, complexity and engineering trade-offs

The mathematical core is separated from the interface in `src/lib`. Three coefficients represent a symmetric 2×2 conic matrix, and immutable three-tuples represent homogeneous objects. Lesson definitions form a typed, lazily loaded registry.

Diagonalization, rotation and cross products require **O(1) time and O(1) extra space** per update. Canvas sampling takes **O(N) time and O(N) temporary storage** for `N` displayed points; `N` is fixed by each scene. GeoGebra and Three.js perform their own mesh rendering. Custom Canvas was chosen for the new 2D scenes because it is offline-capable, makes every formula inspectable and permits direct unit testing; GeoGebra remains useful for general 3D input and orbit controls.

## 3. Installation, reproduction and examples

Requirements: Node.js 24.x, npm and a modern browser. GeoGebra lessons require network access to `geogebra.org`; the new Canvas lessons are self-contained.

```bash
npm install
npm run dev                 # normally http://localhost:5173
npm run build               # production output in dist/
npx playwright install chromium
npm test                    # mathematical unit tests
npm run test:e2e            # real Chromium navigation and interactions
npm run screenshots         # regenerate documentation images
```

Minimal checks:

1. In **Diagonalize a conic**, press **Diagonalize**. The initial `xy` readout changes from `1.600` to `0.000`.
2. In **Homogeneous coordinates**, set direction to `90°`. The common infinite point is `[0 : 1 : 0]`; changing separation leaves it fixed.
3. In **One conic, three affine views**, select all three buttons and verify that only the chosen infinity and affine chart change.

## 4. Verification and actual results

| Verification | Actual result on 2026-12-01 |
| --- | --- |
| TypeScript and Vite production build | Passed |
| Vitest mathematical tests | **19/19 passed** in 2 files |
| Playwright Chromium tests | **12/12 passed** |
| Fresh loads | All seven lesson routes rendered without uncaught exceptions |
| Interactions | Diagonalization, point dragging, vertical parallels, conic-view switching and harmonic preset passed |
| Visual review | Home and three new scenes captured in Chromium and inspected |

Unit cases include the matrix `[[3,1],[1,3]]` with eigenvalues `4,2`, trace/determinant preservation, zero and negative eigenvalues, homogeneous scaling, vertical parallels and all affine conic types. Browser tests include both fresh-load and client-side navigation. The screenshots in this document are generated from the same application, not mockups.

One test initially compared algebraically equivalent cross products with exact floating-point equality. It failed at the last bit; inspection confirmed roundoff rather than a geometry error, and the assertion was changed to numerical tolerance. This case is retained as an example of independent verification.

## 5. Limitations and future improvements

- GeoGebra 3D depends on an external service; a future offline 3D implementation would improve reproducibility without network access.
- Finite Canvas viewports clip sufficiently distant branches, although symbolic results remain available.
- The line-at-infinity strip is schematic and identifies opposite ends; it does not preserve distance.
- Direct dragging needs a fuller keyboard/screen-reader alternative.
- Boy's surface intentionally has self-intersections because it is an immersion, not an embedding, of `RP²`.

## 6. Sources and AI use declaration

**Course sources.** Ye Fan, *Geometry I*: Surfaces and Equations (Lectures 5–9), Coordinate Transformations (Lectures 10–13), and Projective Geometry (Lectures 18–21), supplied by the project author. These notes informed the mathematical content and examples. They reference Chengye You's *Analytic Geometry*. The source PDFs are not redistributed.

**Libraries and resources.** React, React Router, TypeScript, Vite and Tailwind CSS provide the application structure; GeoGebra provides external 3D applets; Three.js provides WebGL rendering; KaTeX renders formulas. Boy's surface uses Apéry's parametrization. GeoGebra's non-commercial terms apply. No credentials or API keys are included.

**AI participation.** QoderCN assisted with task decomposition, implementation, debugging, tests, screenshots, documentation and deployment. The project author selected the topic and two-track scope, supplied the lecture PDFs, required English website content, reviewed intermediate behavior and remains responsible for explaining the result.

**Author verification.** Mathematical formulas were checked against the notes, pure calculations were tested independently, all seven routes and core interactions were exercised in Chromium, screenshots were inspected, and production hosting was verified. Representative AI review cases include fixing an effect-cleanup navigation crash, fitting Boy's surface through its bounding box, and correcting the floating-point test described above.

The full README in the repository contains the complete setup, design, test and source notes.
