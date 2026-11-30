import { useRef, useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Segmented, Stat, VizPanel } from '../components/controls';
import type { GGBApi } from '../lib/ggb';

type Surface = 'mobius' | 'klein';

export default function Orientability() {
  const apiRef = useRef<GGBApi | null>(null);
  const [surface, setSurface] = useState<Surface>('mobius');

  const applyVisibility = (api: GGBApi, s: Surface) => {
    api.setVisible('mob', s === 'mobius');
    api.setVisible('edge', s === 'mobius');
    api.setVisible('kb', s === 'klein');
  };

  const setup = (api: GGBApi) => {
    api.evalCommand(
      'mob: Surface((3 + v*cos(u/2))*cos(u), (3 + v*cos(u/2))*sin(u), v*sin(u/2), u, 0, 2*pi, v, -0.9, 0.9)',
    );
    api.setColor('mob', 96, 126, 210);
    api.evalCommand(
      'edge: Curve((3 + 0.9*cos(u/2))*cos(u), (3 + 0.9*cos(u/2))*sin(u), 0.9*sin(u/2), u, 0, 4*pi)',
    );
    api.setColor('edge', 196, 98, 45);
    api.setLineThickness('edge', 6);
    api.evalCommand(
      'kb: Surface((2 + cos(v/2)*sin(u) - sin(v/2)*sin(2*u))*cos(v), (2 + cos(v/2)*sin(u) - sin(v/2)*sin(2*u))*sin(v), sin(v/2)*sin(u) + cos(v/2)*sin(2*u), u, 0, 2*pi, v, 0, 2*pi)',
    );
    api.setColor('kb', 96, 126, 210);
    applyVisibility(api, 'mobius');
  };

  return (
    <LessonLayout
      trackId="topology"
      title="One-sided surfaces"
      tagline="Carry a normal vector once around a Möbius strip and it comes back flipped: there is no consistent 'outside'. The Klein bottle pushes the same idea into a closed surface with no boundary at all."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'mobius', label: 'Möbius strip' },
                  { value: 'klein', label: 'Klein bottle' },
                ]}
                value={surface}
                onChange={(s) => {
                  setSurface(s);
                  if (apiRef.current) applyVisibility(apiRef.current, s);
                }}
              />
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Orientable" value="No" tone="rust" />
                <Stat label="Boundary" value={surface === 'mobius' ? '1 circle' : 'None'} />
                <Stat label="Euler char. χ" value={0} tone="accent" />
              </div>
              <p className="font-mono text-[11px] leading-5 text-soft">
                {surface === 'mobius'
                  ? 'The orange curve is the entire boundary: one closed loop, traced over 4π.'
                  : 'Figure-8 immersion. The self-intersection circle is forced — no embedding exists in ℝ³.'}
              </p>
            </div>
          }
        >
          <GeoGebraApplet
            appName="3d"
            height={500}
            setup={setup}
            onApi={(api) => {
              apiRef.current = api;
            }}
          />
        </VizPanel>
      }
      theory={
        <>
          <p>
            A surface is <strong>orientable</strong> if a consistent choice of normal direction
            ("outward") exists everywhere. On the Möbius strip{' '}
            <TeX block>{'\\mathbf{r}(u,v) = \\big((3+v\\cos\\tfrac{u}{2})\\cos u,\\ (3+v\\cos\\tfrac{u}{2})\\sin u,\\ v\\sin\\tfrac{u}{2}\\big)'}</TeX>
            the half-angle <TeX>{'u/2'}</TeX> is the whole trick: after one trip{' '}
            <TeX>{'u \\to u + 2\\pi'}</TeX> the cross-section has rotated 180°, so the normal comes
            back negated. There is only <strong>one side</strong> and, remarkably, only{' '}
            <strong>one boundary circle</strong> — the orange edge closes only after 4π.
          </p>
          <h3>The Klein bottle</h3>
          <p>
            Glue two Möbius strips along their boundaries and you get a <strong>Klein
            bottle</strong>: closed, non-orientable, <TeX>{'\\chi = 0'}</TeX>. Like{' '}
            <TeX>{'\\mathbb{RP}^2'}</TeX> it cannot embed in <TeX>{'\\mathbb{R}^3'}</TeX>, so the
            picture passes through itself along a circle. It does embed in{' '}
            <TeX>{'\\mathbb{R}^4'}</TeX> — the self-intersection is an artifact of our
            three-dimensional viewing room, not of the surface.
          </p>
          <h3>χ is not the whole story</h3>
          <p>
            The torus and the Klein bottle both have <TeX>{'\\chi = 0'}</TeX>, yet only one is
            orientable. The full classification of closed surfaces needs both invariants: genus (or
            cross-cap number) <em>and</em> orientability.
          </p>
        </>
      }
      prompts={[
        'Trace the orange boundary with your eyes: you must go around the strip twice before returning to the start. One edge, not two.',
        'Imagine an ant walking on the surface, always on the "same side". After one loop it stands where the back of the sheet used to be.',
        'On the Klein bottle, rotate until you see the tube pass through the wall: that circle of self-intersection is the price of living in ℝ³.',
        'Both surfaces have χ = 0. What additional observation distinguishes the Klein bottle from a torus?',
      ]}
    />
  );
}
