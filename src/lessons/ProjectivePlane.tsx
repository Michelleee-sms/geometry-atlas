import { useState } from 'react';
import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import LessonLayout from '../components/LessonLayout';
import ThreeScene from '../components/ThreeScene';
import TeX from '../components/TeX';
import { Segmented, Stat, VizPanel } from '../components/controls';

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

  const build = (scene: THREE.Scene) => {
    const geometry = new ParametricGeometry(boy, 160, 160);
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
      title="The projective plane"
      tagline="RP² — the plane with a line at infinity — is a closed, non-orientable surface. It cannot be embedded in 3-space without self-intersection. Boy's surface is the next best thing: an immersion you can rotate, with one famous triple point."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'solid', label: 'Solid surface' },
                  { value: 'wireframe', label: 'Wireframe' },
                ]}
                value={style}
                onChange={setStyle}
              />
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Surface" value="RP² · Boy 1901" />
                <Stat label="Orientable" value="No" tone="rust" />
                <Stat label="Euler char. χ" value="1" tone="accent" />
              </div>
              <p className="font-mono text-[11px] leading-5 text-soft">
                Drag to orbit · scroll to zoom. Apéry's parametrization of Boy's surface.
              </p>
            </div>
          }
        >
          <ThreeScene key={style} build={build} height={480} cameraPosition={[3.2, 1.8, 4.2]} />
        </VizPanel>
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
        'Rotate slowly until three sheets appear to meet at one point — the unique triple point. It cannot be removed by any small deformation.',
        'Switch to wireframe and look "through" the surface. The three-fold symmetry is the symmetry of the projective plane itself, not an accident of the picture.',
        'Compare with the Klein bottle in the topology track: both are non-orientable and self-intersect in ℝ³, but χ = 1 here versus χ = 0 there.',
        'The sphere identifies antipodal pairs to give RP². Where in this picture can you see a Möbius band hiding?',
      ]}
    />
  );
}
