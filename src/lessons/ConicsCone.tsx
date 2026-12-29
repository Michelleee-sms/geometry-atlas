import { useRef, useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Slider, Stat, VizPanel } from '../components/controls';
import { classifyConeSection } from '../lib/conic';
import type { GGBApi } from '../lib/ggb';

export default function ConicsCone() {
  const apiRef = useRef<GGBApi | null>(null);
  const [m, setM] = useState(0.5);
  const [d, setD] = useState(1.5);

  // GeoGebra loads asynchronously; the sliders may already have moved by the time setup runs.
  const paramsRef = useRef({ m, d });
  paramsRef.current = { m, d };

  const setup = (api: GGBApi) => {
    api.evalCommand(`m = ${paramsRef.current.m}`);
    api.evalCommand(`d = ${paramsRef.current.d}`);
    api.evalCommand('cone: x^2 + y^2 = z^2');
    api.setColor('cone', 150, 160, 180);
    api.evalCommand('cut: z = m*x + d');
    api.setColor('cut', 96, 126, 210);
    api.evalCommand('conic = Intersect(cone, cut)');
    api.setColor('conic', 196, 98, 45);
    api.setLineThickness('conic', 8);
  };

  const absM = Math.abs(m);
  const type = classifyConeSection(m);
  const tone = type === 'Parabola' ? 'rust' : 'accent';

  return (
    <LessonLayout
      trackId="analytic"
      lessonId="conics-cone"
      title="Conics from a cone"
      tagline="One picture unifies the conic sections: slice a double cone x² + y² = z² with the plane z = mx + d. The slope m alone decides which conic you get — and equals its eccentricity."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Slider
                  label="m (plane slope)"
                  value={m}
                  min={-2.5}
                  max={2.5}
                  step={0.005}
                  onChange={(v) => {
                    setM(v);
                    apiRef.current?.setValue('m', v);
                  }}
                  format={(v) => v.toFixed(3)}
                />
                <Slider
                  label="d (plane offset)"
                  value={d}
                  min={0.2}
                  max={3}
                  step={0.05}
                  onChange={(v) => {
                    setD(v);
                    apiRef.current?.setValue('d', v);
                  }}
                  format={(v) => v.toFixed(2)}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Conic type" value={type} tone={tone} />
                <Stat label="Eccentricity e = |m|" value={absM.toFixed(3)} />
                <Stat label="Plane" value={`z = ${m.toFixed(2)}x + ${d.toFixed(2)}`} />
              </div>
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
            Substituting the plane into the cone gives the projected curve{' '}
            <TeX block>{'(1 - m^2)\\,x^2 - 2md\\,x + y^2 = d^2'}</TeX>
            The coefficient <TeX>{'1 - m^2'}</TeX> changes sign at <TeX>{'|m| = 1'}</TeX>: positive
            means <strong>ellipse</strong>, zero means <strong>parabola</strong>, negative means{' '}
            <strong>hyperbola</strong> — with both branches, one per nappe of the cone.
          </p>
          <h3>Eccentricity for free</h3>
          <p>
            Completing the square for <TeX>{'|m| < 1'}</TeX> gives semi-axes{' '}
            <TeX>{'\\frac{d}{1-m^2}'}</TeX> and <TeX>{'\\frac{d}{\\sqrt{1-m^2}}'}</TeX>, so{' '}
            <TeX block>{'e^2 = 1 - \\frac{b^2}{a^2} = m^2 \\quad\\Rightarrow\\quad e = |m|'}</TeX>
            A 45° cone turns the plane's slope into the conic's eccentricity: circles at{' '}
            <TeX>{'m = 0'}</TeX>, increasingly stretched ellipses as <TeX>{'|m| \\to 1'}</TeX>, and
            hyperbolas with <TeX>{'e > 1'}</TeX> beyond.
          </p>
          <h3>Degeneration</h3>
          <p>
            As <TeX>{'d \\to 0'}</TeX> the plane approaches the apex. The ellipse shrinks to a
            point, the parabola's arms close onto a line, and the hyperbola collapses into two
            intersecting lines: the <strong>degenerate conics</strong>.
          </p>
        </>
      }
      prompts={[
        'Set m = 0: a perfect circle. Increase m slowly and watch it stretch until, at m = 1, one end escapes to infinity — the parabola.',
        'Push m past 1. The curve reappears on the other nappe as a second branch: one hyperbola, two sheets of the cone.',
        'Set m = 1.4 and slide d down toward 0.2. The branches sharpen toward their asymptotes — the degenerate hyperbola is a pair of lines.',
        'Compare m = 0.8 and m = −0.8. Why is the eccentricity unchanged? Which conic features do depend on the sign of m?',
      ]}
    />
  );
}
