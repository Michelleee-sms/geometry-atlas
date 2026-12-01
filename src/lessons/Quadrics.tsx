import { useRef, useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Segmented, Slider, Toggle, VizPanel } from '../components/controls';
import type { GGBApi } from '../lib/ggb';

type Family = 'ellipsoid' | 'hyper1' | 'hyper2' | 'paraboloid' | 'saddle' | 'cone';

const FAMILIES: { id: Family; label: string; equation: string; tex: (a: number, b: number, c: number) => string }[] = [
  {
    id: 'ellipsoid',
    label: 'Ellipsoid',
    equation: 'x^2/a^2 + y^2/b^2 + z^2/c^2 = 1',
    tex: (a, b, c) => `\\frac{x^2}{${sq(a)}} + \\frac{y^2}{${sq(b)}} + \\frac{z^2}{${sq(c)}} = 1`,
  },
  {
    id: 'hyper1',
    label: 'Hyperboloid I',
    equation: 'x^2/a^2 + y^2/b^2 - z^2/c^2 = 1',
    tex: (a, b, c) => `\\frac{x^2}{${sq(a)}} + \\frac{y^2}{${sq(b)}} - \\frac{z^2}{${sq(c)}} = 1`,
  },
  {
    id: 'hyper2',
    label: 'Hyperboloid II',
    equation: 'x^2/a^2 + y^2/b^2 - z^2/c^2 = -1',
    tex: (a, b, c) => `\\frac{x^2}{${sq(a)}} + \\frac{y^2}{${sq(b)}} - \\frac{z^2}{${sq(c)}} = -1`,
  },
  {
    id: 'paraboloid',
    label: 'Elliptic paraboloid',
    equation: 'z = x^2/a^2 + y^2/b^2',
    tex: (a, b) => `z = \\frac{x^2}{${sq(a)}} + \\frac{y^2}{${sq(b)}}`,
  },
  {
    id: 'saddle',
    label: 'Hyperbolic paraboloid',
    equation: 'z = x^2/a^2 - y^2/b^2',
    tex: (a, b) => `z = \\frac{x^2}{${sq(a)}} - \\frac{y^2}{${sq(b)}}`,
  },
  {
    id: 'cone',
    label: 'Cone',
    equation: 'x^2/a^2 + y^2/b^2 - z^2/c^2 = 0',
    tex: (a, b, c) => `\\frac{x^2}{${sq(a)}} + \\frac{y^2}{${sq(b)}} - \\frac{z^2}{${sq(c)}} = 0`,
  },
];

function sq(n: number) {
  return (n * n).toFixed(2);
}

const FAMILY_INDEX: Record<Family, number> = {
  ellipsoid: 1,
  hyper1: 2,
  hyper2: 3,
  paraboloid: 4,
  saddle: 5,
  cone: 6,
};

export default function Quadrics() {
  const apiRef = useRef<GGBApi | null>(null);
  const [family, setFamily] = useState<Family>('ellipsoid');
  const [dims, setDims] = useState({ a: 1.5, b: 1, c: 1.2 });
  const [section, setSection] = useState(false);
  const [h, setH] = useState(0.5);
  const sectionRef = useRef(false);
  sectionRef.current = section;

  const applyVisibility = (api: GGBApi, fam: Family, showSection: boolean) => {
    for (let i = 1; i <= 6; i++) {
      api.setVisible(`q${i}`, FAMILY_INDEX[fam] === i);
      api.setVisible(`sec${i}`, FAMILY_INDEX[fam] === i && showSection);
    }
    api.setVisible('plane', showSection);
  };

  const setup = (api: GGBApi) => {
    api.evalCommand('a = 1.5');
    api.evalCommand('b = 1');
    api.evalCommand('c = 1.2');
    api.evalCommand('h = 0.5');
    api.evalCommand('plane: z = h');
    api.setColor('plane', 120, 128, 140);
    FAMILIES.forEach((f, i) => {
      api.evalCommand(`q${i + 1}: ${f.equation}`);
      api.setColor(`q${i + 1}`, 96, 126, 210);
      api.evalCommand(`sec${i + 1} = Intersect(q${i + 1}, plane)`);
      api.setColor(`sec${i + 1}`, 196, 98, 45);
      api.setLineThickness(`sec${i + 1}`, 7);
    });
    applyVisibility(api, 'ellipsoid', false);
  };

  const changeFamily = (fam: Family) => {
    setFamily(fam);
    if (apiRef.current) applyVisibility(apiRef.current, fam, sectionRef.current);
  };

  const changeDim = (key: 'a' | 'b' | 'c', value: number) => {
    setDims((d) => ({ ...d, [key]: value }));
    apiRef.current?.setValue(key, value);
  };

  const changeSection = (show: boolean) => {
    setSection(show);
    if (apiRef.current) applyVisibility(apiRef.current, family, show);
  };

  const current = FAMILIES.find((f) => f.id === family)!;

  return (
    <LessonLayout
      trackId="analytic"
      title="Quadric surfaces"
      tagline="Explore six standard quadric surfaces through equations, parameters and plane sections. Change the semi-axes, slice with a horizontal plane, and watch conics appear."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={FAMILIES.map((f) => ({ value: f.id, label: f.label }))}
                value={family}
                onChange={changeFamily}
              />
              <div className="flex flex-wrap gap-4">
                <Slider label="a (x semi-axis)" value={dims.a} min={0.4} max={2.5} step={0.05} onChange={(v) => changeDim('a', v)} format={(v) => v.toFixed(2)} />
                <Slider label="b (y semi-axis)" value={dims.b} min={0.4} max={2.5} step={0.05} onChange={(v) => changeDim('b', v)} format={(v) => v.toFixed(2)} />
                <Slider label="c (z semi-axis)" value={dims.c} min={0.4} max={2.5} step={0.05} onChange={(v) => changeDim('c', v)} format={(v) => v.toFixed(2)} />
              </div>
              <div className="flex flex-wrap items-end gap-4">
                <Toggle label="Cross-section z = h" checked={section} onChange={changeSection} />
                {section && <Slider label="h" value={h} min={-2.5} max={2.5} step={0.05} onChange={(v) => { setH(v); apiRef.current?.setValue('h', v); }} format={(v) => v.toFixed(2)} />}
              </div>
              <div className="border-t border-line pt-3 text-sm">
                <TeX>{current.tex(dims.a, dims.b, dims.c)}</TeX>
              </div>
            </div>
          }
        >
          <GeoGebraApplet
            appName="3d"
            height={520}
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
            A <strong>quadric</strong> is the zero set of a quadratic polynomial in x, y, z. In
            matrix form, <TeX>{'Q(\\mathbf{x}) = \\mathbf{x}^{T}A\\mathbf{x} + \\mathbf{b}^{T}\\mathbf{x} + c = 0'}</TeX>,
            and the symmetric matrix <TeX>{'A'}</TeX> determines the shape: the signs of its
            eigenvalues tell ellipsoids from hyperboloids.
          </p>
          <h3>Reading the equations</h3>
          <p>
            Three plus signs give an <strong>ellipsoid</strong>. One minus sign gives a{' '}
            <strong>hyperboloid of one sheet</strong> (connected, ruled by straight lines). Flip the
            constant to <TeX>{'-1'}</TeX> and the surface splits into{' '}
            <strong>two sheets</strong>. Setting the right-hand side to <TeX>{'0'}</TeX> degenerates
            the hyperboloid into its <strong>asymptotic cone</strong>.
          </p>
          <p>
            Paraboloids have no constant term in z: the elliptic one is a bowl, the hyperbolic one a{' '}
            <strong>saddle</strong> — the simplest surface with negative Gaussian curvature.
          </p>
          <h3>Two descriptions, one surface</h3>
          <p>
            An <strong>implicit equation</strong> tests whether a point belongs to a surface; a{' '}
            <strong>parametrization</strong> generates points from two parameters. For example,{' '}
            <TeX>{'(a\\sin\\theta\\cos\\phi,b\\sin\\theta\\sin\\phi,c\\cos\\theta)'}</TeX> traces an
            ellipsoid, while its displayed equation describes the same solution set. Always check the
            parameter domain: restricting <TeX>{'0\\leq s<1'}</TeX> can change a full cone into one
            truncated piece.
          </p>
          <p>
            Quadratic zero sets also include cylinders, pairs of planes, lines, points and the empty
            set. These are not rendering failures; they are the <strong>degenerate quadrics</strong>,
            obtained when eigenvalues or the reduced constant change sign or vanish.
          </p>
          <h3>Why slice?</h3>
          <p>
            Every planar section of a quadric is a <strong>conic</strong>. Horizontal slices of the
            ellipsoid are ellipses that shrink to a point at <TeX>{'h = \\pm c'}</TeX>; slices of
            the saddle are hyperbolas that degenerate into two lines at <TeX>{'h = 0'}</TeX>.
          </p>
        </>
      }
      prompts={[
        'On Hyperboloid I, shrink c toward 0.4, then switch to the Cone: the surface tightens onto its asymptotic cone. Now try Hyperboloid II — where did the middle go?',
        'Show the cross-section on the ellipsoid and slide h toward c. The ellipse collapses to a point: you have found a vertex.',
        'Slice the hyperbolic paraboloid at h = 0. The section is two crossing lines — a saddle contains straight lines through every point.',
        'Make a = b on the elliptic paraboloid. Sections become circles: it is now a surface of revolution.',
      ]}
    />
  );
}
