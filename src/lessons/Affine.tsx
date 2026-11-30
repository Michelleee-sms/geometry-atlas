import { useCallback, useRef, useState } from 'react';
import GeoGebraApplet from '../components/GeoGebraApplet';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Slider, Stat, VizPanel } from '../components/controls';
import type { GGBApi } from '../lib/ggb';

type Matrix = { a: number; b: number; c: number; d: number };

const NAMES = ['alpha', 'beta', 'gamma', 'alpha1', 'beta1', 'gamma1'];

export default function Affine() {
  const apiRef = useRef<GGBApi | null>(null);
  const [mat, setMat] = useState<Matrix>({ a: 1, b: 0.4, c: 0.2, d: 1 });
  const [bary, setBary] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const refresh = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    try {
      setBary(NAMES.map((n) => api.getValue(n)));
    } catch {
      // objects not yet defined
    }
  }, []);

  const setup = (api: GGBApi) => {
    try {
      api.setAxesVisible(1, false, false);
      api.setGridVisible(1, false);
    } catch {
      // view cosmetics only
    }
    const commands = [
      'A = (0, 0)',
      'B = (4, 0)',
      'C = (1, 3)',
      'P = (1.4, 1)',
      'a = 1',
      'b = 0.4',
      'c = 0.2',
      'd = 1',
      'A1 = (a*x(A) + b*y(A), c*x(A) + d*y(A))',
      'B1 = (a*x(B) + b*y(B), c*x(B) + d*y(B))',
      'C1 = (a*x(C) + b*y(C), c*x(C) + d*y(C))',
      'P1 = (a*x(P) + b*y(P), c*x(P) + d*y(P))',
      'tri = Polygon(A, B, C)',
      'tri1 = Polygon(A1, B1, C1)',
      'G = (A + B + C)/3',
      'G1 = (A1 + B1 + C1)/3',
      'ma = Segment(A, (B+C)/2)',
      'mb = Segment(B, (A+C)/2)',
      'mc = Segment(C, (A+B)/2)',
      'ma1 = Segment(A1, (B1+C1)/2)',
      'mb1 = Segment(B1, (A1+C1)/2)',
      'mc1 = Segment(C1, (A1+B1)/2)',
      'den = (y(B)-y(C))*(x(A)-x(C)) + (x(C)-x(B))*(y(A)-y(C))',
      'alpha = ((y(B)-y(C))*(x(P)-x(C)) + (x(C)-x(B))*(y(P)-y(C)))/den',
      'beta = ((y(C)-y(A))*(x(P)-x(C)) + (x(A)-x(C))*(y(P)-y(C)))/den',
      'gamma = 1 - alpha - beta',
      'den1 = (y(B1)-y(C1))*(x(A1)-x(C1)) + (x(C1)-x(B1))*(y(A1)-y(C1))',
      'alpha1 = ((y(B1)-y(C1))*(x(P1)-x(C1)) + (x(C1)-x(B1))*(y(P1)-y(C1)))/den1',
      'beta1 = ((y(C1)-y(A1))*(x(P1)-x(C1)) + (x(A1)-x(C1))*(y(P1)-y(C1)))/den1',
      'gamma1 = 1 - alpha1 - beta1',
    ];
    commands.forEach((cmd) => api.evalCommand(cmd));
    api.setColor('tri', 27, 36, 48);
    api.setFilling('tri', 0.06);
    api.setColor('tri1', 59, 78, 216);
    api.setFilling('tri1', 0.12);
    api.setColor('P', 196, 98, 45);
    api.setColor('P1', 196, 98, 45);
    ['ma', 'mb', 'mc', 'ma1', 'mb1', 'mc1'].forEach((s) => {
      api.setColor(s, 170, 175, 185);
      api.setLineThickness(s, 1);
      api.setLabelVisible(s, false);
    });
    ['A1', 'B1', 'C1', 'P1', 'G', 'G1'].forEach((p) => api.setFixed(p, true, false));
    api.setPointSize('G', 4);
    api.setPointSize('G1', 4);
    const listener = () => refresh();
    ['A', 'B', 'C', 'P'].forEach((p) => api.registerObjectUpdateListener(p, listener));
    refresh();
  };

  const changeEntry = (key: keyof Matrix, value: number) => {
    setMat((prev) => ({ ...prev, [key]: value }));
    apiRef.current?.setValue(key, value);
    setTimeout(refresh, 60);
  };

  const det = mat.a * mat.d - mat.b * mat.c;
  const degenerate = Math.abs(det) < 0.02;
  const greek = ['α', 'β', 'γ'];

  return (
    <LessonLayout
      trackId="affine"
      title="Affine maps & barycentric coordinates"
      tagline="Drag A, B, C or the orange point P. The blue triangle is the image under the linear map you control. Lengths and angles distort — but medians still meet at the centroid, and P keeps its barycentric coordinates."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Slider label="a" value={mat.a} min={-2} max={2} step={0.05} onChange={(v) => changeEntry('a', v)} format={(v) => v.toFixed(2)} />
                <Slider label="b" value={mat.b} min={-2} max={2} step={0.05} onChange={(v) => changeEntry('b', v)} format={(v) => v.toFixed(2)} />
                <Slider label="c" value={mat.c} min={-2} max={2} step={0.05} onChange={(v) => changeEntry('c', v)} format={(v) => v.toFixed(2)} />
                <Slider label="d" value={mat.d} min={-2} max={2} step={0.05} onChange={(v) => changeEntry('d', v)} format={(v) => v.toFixed(2)} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Stat label="det M = area factor" value={det.toFixed(3)} tone={degenerate ? 'rust' : 'ink'} />
                <Stat label="Orientation" value={degenerate ? 'Collapsed' : det < 0 ? 'Reversed' : 'Preserved'} tone={det < 0 ? 'rust' : 'accent'} />
                <Stat label="Map type" value={degenerate ? 'Degenerate' : 'Affine isomorphism'} />
              </div>
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full font-mono text-xs">
                  <thead>
                    <tr className="border-b border-line bg-paper text-soft">
                      <th className="px-3 py-2 text-left font-medium">Barycentric</th>
                      {greek.map((g) => (
                        <th key={g} className="px-3 py-2 text-right font-medium">{g}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-line">
                      <td className="px-3 py-2 text-left text-soft">P in ABC</td>
                      {bary.slice(0, 3).map((v, i) => (
                        <td key={i} className="px-3 py-2 text-right text-ink">{v.toFixed(3)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 text-left text-soft">P′ in A′B′C′</td>
                      {bary.slice(3).map((v, i) => (
                        <td key={i} className="px-3 py-2 text-right text-accent">{v.toFixed(3)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          }
        >
          <GeoGebraApplet
            appName="geometry"
            height={440}
            setup={setup}
            onApi={(api) => {
              apiRef.current = api;
              if (api) setTimeout(refresh, 300);
            }}
          />
        </VizPanel>
      }
      theory={
        <>
          <p>
            An <strong>affine map</strong> is a linear map plus a translation:{' '}
            <TeX>{'\\mathbf{x} \\mapsto M\\mathbf{x} + \\mathbf{t}'}</TeX>. It need not preserve
            lengths, angles or areas — but it always preserves{' '}
            <strong>collinearity, parallelism, and ratios along any line</strong>. That is why the
            medians of the image triangle still concur: the centroid is an affine notion, not a
            metric one.
          </p>
          <h3>Barycentric coordinates</h3>
          <p>
            Any point in the plane writes uniquely as{' '}
            <TeX block>{'P = \\alpha A + \\beta B + \\gamma C, \\qquad \\alpha + \\beta + \\gamma = 1'}</TeX>
            Affine maps respect exactly this structure:{' '}
            <TeX>{'f(P) = \\alpha f(A) + \\beta f(B) + \\gamma f(C)'}</TeX>. The two rows of the
            table stay equal no matter how you distort the triangle — the coordinates are{' '}
            <strong>affine invariants</strong>. P lies inside the triangle precisely when all three
            are positive.
          </p>
          <h3>The determinant</h3>
          <p>
            <TeX>{'\\det M'}</TeX> is the signed area factor. Zero means the plane collapses onto a
            line (or a point); negative means orientation flips. Shears like{' '}
            <TeX>{'\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}'}</TeX> tilt everything while
            keeping areas fixed.
          </p>
        </>
      }
      prompts={[
        'Set a = 1, b = 1, c = 0, d = 1 (a shear). det = 1: areas are preserved even though the triangle looks squashed. Drag A and watch the blue triangle follow.',
        'Set a = b = c = d = 1. The determinant vanishes and the image collapses to a segment — barycentric coordinates of the image become meaningless. Why does the table break?',
        'Drag P outside the triangle. Which barycentric coordinate goes negative, and how does it relate to the side you crossed?',
        'Make det negative (e.g. swap a and d signs). The image triangle is mirrored: affine maps can reverse orientation, but never the medians.',
      ]}
    />
  );
}
