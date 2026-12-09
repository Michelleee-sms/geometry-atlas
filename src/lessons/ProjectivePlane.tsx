import { useState } from 'react';
import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import LessonLayout from '../components/LessonLayout';
import VideoGuide from '../components/VideoGuide';
import ProjectivePlaneModel, { type ConstructionStep } from '../components/ProjectivePlaneModel';
import { VIDEO_GUIDES } from '../data/videoGuides';
import ThreeScene from '../components/ThreeScene';
import TeX from '../components/TeX';
import { Segmented, Slider, Stat, VizPanel } from '../components/controls';

function boy(u: number, v: number, target: THREE.Vector3) {
  const U = u * Math.PI;
  const V = v * Math.PI;
  const K = Math.cos(U) / (Math.SQRT2 - Math.cos(2 * U) * Math.sin(3 * V));
  const x = K * (Math.cos(U) * Math.cos(2 * V) + Math.SQRT2 * Math.sin(U) * Math.cos(V));
  const y = K * (Math.cos(U) * Math.sin(2 * V) - Math.SQRT2 * Math.sin(U) * Math.sin(V));
  const z = 3 * K * Math.cos(U);
  target.set(x, z - 1.5, y).multiplyScalar(1.1);
}

export default function ProjectivePlane() {
  const [style, setStyle] = useState<'solid' | 'wireframe'>('solid');
  const [mode, setMode] = useState<'immerse' | 'construct'>('immerse');
  const [step, setStep] = useState<ConstructionStep>('sphere');
  const [angle, setAngle] = useState(38);
  const [t, setT] = useState(0.45);

  const quotientRule = step === 'sphere' ? 'x ∼ −x' : step === 'disk' ? 'u ∼ −u on ∂D²' : '(0,t) ∼ (π,−t)';
  const infinityRule = step === 'sphere' ? 'Equator → ℓ∞' : step === 'disk' ? '∂D² → ℓ∞' : 't = 0 → ℓ∞';
  const constructionNote = step === 'sphere'
    ? 'Move x: −x stays opposite. Together they represent one line through the origin.'
    : step === 'disk'
      ? 'The interior needs no gluing. Only opposite boundary points remain to be identified.'
      : 'Move t: the marked edge points have opposite heights, so the strip is glued with a half-twist.';

  const build = (scene: THREE.Scene) => {
    const geometry = new ParametricGeometry(boy, 160, 160);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const fit = 5.2 / Math.max(size.x, size.y, size.z);
    geometry.translate(-center.x, -center.y, -center.z);
    geometry.scale(fit, fit, fit);
    if (style === 'solid') {
      const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
          color: 0x3b4ed8,
          roughness: 0.32,
          metalness: 0.08,
          side: THREE.DoubleSide,
        }),
      );
      scene.add(mesh);
    } else {
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geometry),
        new THREE.LineBasicMaterial({ color: 0x3b4ed8, transparent: true, opacity: 0.32 }),
      );
      scene.add(wire);
    }
  };

  return (
    <LessonLayout
      trackId="projective"
      lessonId="projective-plane"
      title="The projective plane"
      tagline="Build RP² from a sphere, a disk and a Möbius band, then orbit Boy's surface. The construction explains the line at infinity and non-orientability; the immersion shows why the whole surface must cross itself in 3-space."
      viz={
        <>
          <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'immerse', label: "Boy's surface" },
                  { value: 'construct', label: 'Build RP²' },
                ]}
                value={mode}
                onChange={setMode}
              />
              {mode === 'immerse' ? (
                <>
                  <Segmented
                    options={[
                      { value: 'solid', label: 'Solid surface' },
                      { value: 'wireframe', label: 'Wireframe' },
                    ]}
                    value={style}
                    onChange={setStyle}
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Stat label="Surface" value="RP² · Boy 1901" />
                    <Stat label="Orientable" value="No" tone="rust" />
                    <Stat label="Euler char. χ" value="1" tone="accent" />
                  </div>
                  <p className="font-mono text-[11px] leading-5 text-soft">
                    Drag to orbit · scroll to zoom. Apéry's parametrization of Boy's surface.
                  </p>
                </>
              ) : (
                <>
                  <Segmented
                    options={[
                      { value: 'sphere', label: '1 · Sphere' },
                      { value: 'disk', label: '2 · Disk' },
                      { value: 'mobius', label: '3 · Möbius band' },
                    ]}
                    value={step}
                    onChange={setStep}
                  />
                  <div className="flex flex-wrap gap-4">
                    {step === 'mobius' ? (
                      <Slider label="Strip coordinate t" value={t} min={-1} max={1} step={0.05} onChange={setT} format={(v) => v.toFixed(2)} />
                    ) : (
                      <Slider label="Direction θ" value={angle} min={0} max={180} step={1} onChange={setAngle} format={(v) => `${v.toFixed(0)}°`} />
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Stat testId="quotient-rule" label="Identification" value={quotientRule} tone="rust" />
                    <Stat label="Line at infinity" value={infinityRule} tone="accent" />
                  </div>
                  <p data-testid="construction-note" className="font-mono text-[11px] leading-5 text-soft">
                    {constructionNote}
                  </p>
                </>
              )}
            </div>
          }
        >
            {mode === 'immerse' ? (
              <ThreeScene key={style} build={build} height={480} cameraPosition={[4.4, 2.6, 5.6]} />
            ) : (
              <ProjectivePlaneModel step={step} angle={angle} t={t} />
            )}
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['projective-plane']} />
        </>
      }
      theory={
        <>
          <p>
            <TeX>{'\\mathbb{RP}^2'}</TeX> is the set of lines through the origin in{' '}
            <TeX>{'\\mathbb{R}^3'}</TeX> — equivalently, a sphere with antipodal points identified,
            or the Euclidean plane completed by one <strong>line at infinity</strong> whose points
            are directions. Parallel lines in the plane meet there, which is exactly what makes
            perspective drawings and the cross-ratio work.
          </p>
          <h3>From a sphere to a disk</h3>
          <p>
            Every line through the origin meets <TeX>{'S^2'}</TeX> in an antipodal pair, so{' '}
            <TeX>{'\\mathbb{RP}^2=S^2/(x\\sim-x)'}</TeX>. Choose representatives in the upper hemisphere
            <TeX>{'x_3\\geq0'}</TeX>. When <TeX>{'x_3>0'}</TeX>, the representative is unique and gives
            the affine point <TeX>{'[x_1/x_3:x_2/x_3:1]'}</TeX>. On the equator <TeX>{'x_3=0'}</TeX>, we
            must still identify <TeX>{'x'}</TeX> with <TeX>{'-x'}</TeX>. Projecting the hemisphere
            vertically gives a disk: its interior is the affine plane, and its glued boundary is ℓ∞.
          </p>
          <h3>Where the Möbius band appears</h3>
          <p>
            Remove the interior of the unit disk from the affine plane. An exterior point can be written
            <TeX>{'[\\lambda\\cos\\theta:\\lambda\\sin\\theta:1]'}</TeX> with{' '}
            <TeX>{'|\\lambda|\\geq1'}</TeX>. Put <TeX>{'t=1/\\lambda'}</TeX>. As{' '}
            <TeX>{'t\\to0'}</TeX>, both opposite rays approach the direction{' '}
            <TeX>{'[\\cos\\theta:\\sin\\theta:0]'}</TeX>. The exterior plus ℓ∞ becomes the rectangle{' '}
            <TeX>{'[0,\\pi]\\times[-1,1]'}</TeX>, with vertical edges glued by{' '}
            <TeX>{'(0,t)\\sim(\\pi,-t)'}</TeX> — a <strong>Möbius band</strong>.
          </p>
          <p>
            Its middle line <TeX>{'t=0'}</TeX> is ℓ∞, and its two horizontal edges together form the
            original unit circle. Glue the disk <TeX>{'D^2'}</TeX> back along that circle:{' '}
            <strong>Möbius band + disk = RP²</strong>. This is the <strong>crosscap</strong> construction.
          </p>
          <h3>Why the self-intersection?</h3>
          <p>
            A closed surface embedded in <TeX>{'\\mathbb{R}^3'}</TeX> must separate space into an
            inside and an outside, so it is orientable. <TeX>{'\\mathbb{RP}^2'}</TeX> contains a
            Möbius band, hence is <strong>non-orientable</strong>, hence admits no embedding. An{' '}
            <strong>immersion</strong> is the best possible: locally smooth, globally forced to pass
            through itself. Werner Boy found this one in 1901, proving his PhD advisor Hilbert
            wrong, who had conjectured no such immersion existed.
          </p>
          <h3>Reading the shape</h3>
          <p>
            The surface has three-fold symmetry and exactly <strong>one triple point</strong>, where
            three sheets cross. Cutting a Möbius band out of it leaves a disk; with Euler
            characteristic <TeX>{'\\chi = 1'}</TeX> it sits at the start of the non-orientable
            classification: <TeX>{'\\chi = 2 - k'}</TeX> for k cross-caps.
          </p>
        </>
      }
      prompts={[
        'Open Build RP² and move x on the sphere. Why do x and −x describe the same projective point? In the disk view, which points still need gluing?',
        'In the Möbius-band view, move t from positive to negative. Follow the two marked edge points and explain the reversed arrows using (0,t) ∼ (π,−t).',
        'Return to Boy’s surface and rotate slowly until three sheets appear to meet at one point — the unique triple point. It cannot be removed by any small deformation.',
        'Switch to wireframe and look through the surface. The self-intersections come from immersing a non-orientable crosscap in ℝ³, not from a rendering error.',
      ]}
    />
  );
}
