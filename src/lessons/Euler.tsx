import { useState } from 'react';
import * as THREE from 'three';
import LessonLayout from '../components/LessonLayout';
import ThreeScene from '../components/ThreeScene';
import TeX from '../components/TeX';
import { Segmented, Stat, VizPanel } from '../components/controls';

type SolidId = 'tetrahedron' | 'cube' | 'octahedron' | 'dodecahedron' | 'icosahedron' | 'torus';

const SOLIDS: {
  id: SolidId;
  label: string;
  geometry: () => THREE.BufferGeometry;
  V: number | null;
  E: number | null;
  F: number | null;
  genus: number;
}[] = [
  { id: 'tetrahedron', label: 'Tetrahedron', geometry: () => new THREE.TetrahedronGeometry(1.7), V: 4, E: 6, F: 4, genus: 0 },
  { id: 'cube', label: 'Cube', geometry: () => new THREE.BoxGeometry(1.9, 1.9, 1.9), V: 8, E: 12, F: 6, genus: 0 },
  { id: 'octahedron', label: 'Octahedron', geometry: () => new THREE.OctahedronGeometry(1.7), V: 6, E: 12, F: 8, genus: 0 },
  { id: 'dodecahedron', label: 'Dodecahedron', geometry: () => new THREE.DodecahedronGeometry(1.6), V: 20, E: 30, F: 12, genus: 0 },
  { id: 'icosahedron', label: 'Icosahedron', geometry: () => new THREE.IcosahedronGeometry(1.7), V: 12, E: 30, F: 20, genus: 0 },
  { id: 'torus', label: 'Torus', geometry: () => new THREE.TorusGeometry(1.5, 0.62, 40, 72), V: null, E: null, F: null, genus: 1 },
];

export default function Euler() {
  const [solid, setSolid] = useState<SolidId>('cube');
  const current = SOLIDS.find((s) => s.id === solid)!;
  const chi = 2 - 2 * current.genus;

  const build = (scene: THREE.Scene) => {
    const geometry = current.geometry();
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: 0x3b4ed8,
        roughness: 0.4,
        metalness: 0.05,
        flatShading: solid !== 'torus',
        transparent: true,
        opacity: 0.92,
      }),
    );
    scene.add(mesh);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry, solid === 'torus' ? 20 : 1),
      new THREE.LineBasicMaterial({ color: 0x1b2430, transparent: true, opacity: 0.5 }),
    );
    scene.add(edges);
  };

  return (
    <LessonLayout
      trackId="topology"
      title="Euler characteristic"
      tagline="Count vertices, edges and faces of any Platonic solid: V − E + F is always 2. Wrap the same counting around a torus and you get 0. That number is a topological invariant — the surface's fingerprint."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented options={SOLIDS.map((s) => ({ value: s.id, label: s.label }))} value={solid} onChange={setSolid} />
              <div className="grid grid-cols-4 gap-3">
                <Stat label="Vertices V" value={current.V ?? '—'} />
                <Stat label="Edges E" value={current.E ?? '—'} />
                <Stat label="Faces F" value={current.F ?? '—'} />
                <Stat label="χ = 2 − 2g" value={chi} tone="accent" />
              </div>
              <p className="font-mono text-[11px] leading-5 text-soft">
                {current.genus === 0
                  ? `Genus 0 (sphere-like) · V − E + F = ${current.V} − ${current.E} + ${current.F} = 2`
                  : 'Genus 1: one hole. A single polygon wrapped on the torus gives V − E + F = 0.'}
              </p>
            </div>
          }
        >
          <ThreeScene key={solid} build={build} height={440} />
        </VizPanel>
      }
      theory={
        <>
          <p>
            For a polyhedron, define <TeX>{'\\chi = V - E + F'}</TeX>. Euler's 1750 theorem says{' '}
            <TeX>{'\\chi = 2'}</TeX> for every convex polyhedron — but the deeper fact is
            topological: subdivide faces however you like, deform the surface continuously, and the
            number never changes. It depends only on the <strong>genus</strong> g, the number of
            handles: <TeX block>{'\\chi = 2 - 2g'}</TeX>
          </p>
          <h3>Why the torus breaks the pattern</h3>
          <p>
            Draw one rectangle on a torus by cutting along one meridian and one parallel: it has 1
            vertex, 2 edges and 1 face, so <TeX>{'\\chi = 0'}</TeX>. The hole, not the counting
            method, is responsible. Each additional handle lowers χ by 2.
          </p>
          <h3>Duality in the table</h3>
          <p>
            The cube and octahedron swap V and F — they are <strong>dual</strong>: face centers of
            one are vertices of the other. The dodecahedron and icosahedron are dual the same way;
            the tetrahedron is self-dual. Duality always preserves χ.
          </p>
        </>
      }
      prompts={[
        'Check the dual pairs: cube V=8, F=6 versus octahedron V=6, F=8. Same χ, different combinatorics.',
        'Switch between all five Platonic solids. V, E, F change wildly; χ never does. That is what "invariant" means.',
        'On the torus, imagine subdividing the wireframe: every new vertex comes with new edges and faces that cancel out in V − E + F.',
        'What χ would a two-holed torus have? And a sphere with three handles?',
      ]}
    />
  );
}
