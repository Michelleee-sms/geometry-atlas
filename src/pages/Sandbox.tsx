import { useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import { Segmented, VizPanel } from '../components/controls';
import type { GGBApi } from '../lib/ggb';

type Scene = 'blank' | 'knot' | 'mobius' | 'saddle';

const SCENES: { id: Scene; label: string }[] = [
  { id: 'blank', label: 'Blank 3D' },
  { id: 'knot', label: 'Trefoil knot' },
  { id: 'mobius', label: 'Möbius strip' },
  { id: 'saddle', label: 'Saddle' },
];

const SETUPS: Record<Scene, (api: GGBApi) => void> = {
  blank: () => {},
  knot: (api) => {
    api.evalCommand('k: Curve((2 + cos(3t)) cos(2t), (2 + cos(3t)) sin(2t), sin(3t), t, 0, 2*pi)');
    api.setColor('k', 59, 78, 216);
    api.setLineThickness('k', 9);
  },
  mobius: (api) => {
    api.evalCommand(
      'm: Surface((3 + v cos(u/2)) cos(u), (3 + v cos(u/2)) sin(u), v sin(u/2), u, 0, 2*pi, v, -0.9, 0.9)',
    );
    api.setColor('m', 96, 126, 210);
  },
  saddle: (api) => {
    api.evalCommand('s: z = x^2 - y^2');
    api.setColor('s', 96, 126, 210);
  },
};

export default function Sandbox() {
  const [scene, setScene] = useState<Scene>('blank');
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-rust">Free exploration</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">The 3D sandbox</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-7 text-soft">
        A full GeoGebra 3D calculator. Type commands in the input bar — try{' '}
        <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs text-accent">
          Curve(cos(t), sin(t), t/3, t, -6, 6)
        </code>{' '}
        for a helix — drag to rotate, scroll to zoom, or load a preset scene and modify it.
      </p>
      <div className="mt-8">
        <VizPanel
          controls={
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-soft">Load scene:</span>
              <Segmented options={SCENES.map((s) => ({ value: s.id, label: s.label }))} value={scene} onChange={setScene} />
            </div>
          }
        >
          <GeoGebraApplet
            key={scene}
            appName="3d"
            height={560}
            showToolBar
            showAlgebraInput
            setup={SETUPS[scene]}
          />
        </VizPanel>
      </div>
    </div>
  );
}
