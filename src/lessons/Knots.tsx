import { useRef, useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Segmented, Slider, Stat, VizPanel } from '../components/controls';
import type { GGBApi } from '../lib/ggb';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export default function Knots() {
  const apiRef = useRef<GGBApi | null>(null);
  const [kind, setKind] = useState<'torus' | 'figure8'>('torus');
  const [pq, setPq] = useState({ p: 2, q: 3 });
  const pqRef = useRef(pq);
  pqRef.current = pq;

  const applyVisibility = (api: GGBApi, k: 'torus' | 'figure8') => {
    api.setVisible('tk', k === 'torus');
    api.setVisible('fe', k === 'figure8');
  };

  const setup = (api: GGBApi) => {
    api.evalCommand('p = 2');
    api.evalCommand('q = 3');
    api.evalCommand('tk: Curve((2 + cos(q*t)) cos(p*t), (2 + cos(q*t)) sin(p*t), sin(q*t), t, 0, 2*pi)');
    api.setColor('tk', 59, 78, 216);
    api.setLineThickness('tk', 9);
    api.evalCommand('fe: Curve((2 + cos(2t)) cos(3t), (2 + cos(2t)) sin(3t), sin(4t), t, 0, 2*pi)');
    api.setColor('fe', 196, 98, 45);
    api.setLineThickness('fe', 9);
    applyVisibility(api, 'torus');
  };

  const d = gcd(pq.p, pq.q);
  const isKnot = d === 1;
  const crossing = isKnot ? Math.min((pq.p - 1) * pq.q, (pq.q - 1) * pq.p) : null;
  const genus = isKnot ? ((pq.p - 1) * (pq.q - 1)) / 2 : null;

  return (
    <LessonLayout
      trackId="knots"
      title="A knot playground"
      tagline="Torus knots wind p times around a torus's axis and q times through its hole. Change p and q to build trefoils, cinquefoils and whole families — and read off the invariants that distinguish them."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'torus', label: 'Torus knot T(p,q)' },
                  { value: 'figure8', label: 'Figure-eight 4₁' },
                ]}
                value={kind}
                onChange={(k) => {
                  setKind(k);
                  if (apiRef.current) applyVisibility(apiRef.current, k);
                }}
              />
              {kind === 'torus' ? (
                <>
                  <div className="flex flex-wrap gap-4">
                    <Slider
                      label="p (around axis)"
                      value={pq.p}
                      min={1}
                      max={8}
                      step={1}
                      onChange={(v) => {
                        setPq((s) => ({ ...s, p: v }));
                        apiRef.current?.setValue('p', v);
                      }}
                    />
                    <Slider
                      label="q (through hole)"
                      value={pq.q}
                      min={1}
                      max={8}
                      step={1}
                      onChange={(v) => {
                        setPq((s) => ({ ...s, q: v }));
                        apiRef.current?.setValue('q', v);
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    <Stat label="Type" value={isKnot ? `T(${pq.p},${pq.q})` : `Link, ${d} parts`} tone={isKnot ? 'ink' : 'rust'} />
                    <Stat label="gcd(p,q)" value={d} />
                    <Stat label="Crossing no." value={crossing ?? '—'} tone="accent" />
                    <Stat label="Genus" value={genus ?? '—'} tone="accent" />
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  <Stat label="Type" value="Knot 4₁" />
                  <Stat label="Crossing no." value={4} tone="accent" />
                  <Stat label="Genus" value={1} tone="accent" />
                  <Stat label="Torus knot?" value="No" tone="rust" />
                </div>
              )}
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
            A <strong>knot</strong> is a smooth embedding of the circle in{' '}
            <TeX>{'\\mathbb{R}^3'}</TeX>, considered up to continuous deformation without cutting
            (ambient isotopy). The torus family{' '}
            <TeX block>{'\\mathbf{r}(t) = \\big((2+\\cos qt)\\cos pt,\\ (2+\\cos qt)\\sin pt,\\ \\sin qt\\big),\\quad t \\in [0, 2\\pi]'}</TeX>
            lies on a standard torus and gives a knot exactly when{' '}
            <TeX>{'\\gcd(p,q) = 1'}</TeX> — otherwise the curve closes into gcd(p,q) separate
            components: a <strong>link</strong>.
          </p>
          <h3>Invariants on display</h3>
          <p>
            The <strong>crossing number</strong> is the minimum number of crossings in any diagram;
            for torus knots it is <TeX>{'\\min((p-1)q,\\ (q-1)p)'}</TeX>. The{' '}
            <strong>genus</strong> <TeX>{'(p-1)(q-1)/2'}</TeX> measures the simplest surface the
            knot bounds. Both are invariants: deform the curve all you want, they never change.
          </p>
          <h3>Beyond the torus</h3>
          <p>
            The <strong>figure-eight knot</strong> <TeX>{'4_1'}</TeX> has four crossings and is not
            a torus knot at all — no (p,q) produces it. Proving such statements is where knot
            invariants earn their keep: different values of an invariant rule out any deformation
            between two knots, however similar they look.
          </p>
        </>
      }
      prompts={[
        'T(2,3) is the trefoil. Now try T(3,2): same knot, different parametrization — the crossing number formula min((p−1)q, (q−1)p) is symmetric.',
        'Set p = 2, q = 4. The curve splits into two linked components: a torus link. Watch gcd(p,q) predict it before you rotate.',
        'Climb to T(3,4) and T(2,7): compare genus 3 versus 3 with crossing numbers 8 versus 7. Different invariants see different things.',
        'Switch to the figure-eight and compare with T(2,5): both genus 1, but crossing numbers 4 and 5 — no deformation can identify them.',
      ]}
    />
  );
}
