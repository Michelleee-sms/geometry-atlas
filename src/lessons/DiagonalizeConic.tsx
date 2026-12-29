import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Slider, Stat, VizPanel } from '../components/controls';
import { classifyCentralConic, diagonalizeSymmetric2, hyperbolaParameterLimit, rotateCentralConic } from '../lib/conic';

const KIND_LABELS = {
  ellipse: 'Ellipse',
  hyperbola: 'Hyperbola',
  'parallel-lines': 'Two parallel lines',
  empty: 'No real points',
};

function fixed(value: number) {
  const rounded = Math.abs(value) < 0.0005 ? 0 : value;
  return rounded.toFixed(3);
}

export default function DiagonalizeConic() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [conic, setConic] = useState({ a: 2, b: 0.8, c: 1 });
  const [theta, setTheta] = useState(0);
  const eigen = diagonalizeSymmetric2(conic.a, conic.b, conic.c);
  const rotated = rotateCentralConic(conic, theta);
  const kind = classifyCentralConic(eigen.lambda1, eigen.lambda2);
  const diagonalized = Math.abs(rotated.b) < 0.002;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const scale = Math.min(cw / 8.4, ch / 8.4);
      const ox = cw / 2;
      const oy = ch / 2;
      const toPx = (x: number, y: number) => ({ x: ox + x * scale, y: oy - y * scale });
      const segment = (x1: number, y1: number, x2: number, y2: number, color: string, width = 1) => {
        const p = toPx(x1, y1);
        const q = toPx(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      };

      for (let i = -4; i <= 4; i++) {
        segment(i, -4.2, i, 4.2, 'rgba(27,36,48,0.055)');
        segment(-4.2, i, 4.2, i, 'rgba(27,36,48,0.055)');
      }
      segment(-4.2, 0, 4.2, 0, '#c7ccd4', 1.2);
      segment(0, -4.2, 0, 4.2, '#c7ccd4', 1.2);

      const e1 = { x: Math.cos(eigen.theta), y: Math.sin(eigen.theta) };
      const e2 = { x: -Math.sin(eigen.theta), y: Math.cos(eigen.theta) };
      const fromPrincipal = (u: number, v: number) => ({
        x: u * e1.x + v * e2.x,
        y: u * e1.y + v * e2.y,
      });
      const strokePath = (points: { x: number; y: number }[], color = '#1b2430') => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        points.forEach((p, index) => {
          const q = toPx(p.x, p.y);
          if (index === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        });
        ctx.stroke();
      };

      if (kind === 'ellipse') {
        const a = 1 / Math.sqrt(eigen.lambda1);
        const b = 1 / Math.sqrt(eigen.lambda2);
        const points = Array.from({ length: 321 }, (_, i) => {
          const t = (i / 320) * Math.PI * 2;
          return fromPrincipal(a * Math.cos(t), b * Math.sin(t));
        });
        strokePath(points);
      } else if (kind === 'hyperbola') {
        const limit = hyperbolaParameterLimit(eigen.lambda1, eigen.lambda2, Math.hypot(cw, ch) / (2 * scale));
        for (const sign of [-1, 1]) {
          const points = Array.from({ length: 181 }, (_, i) => {
            const t = -limit + (i / 180) * 2 * limit;
            if (eigen.lambda1 > 0) {
              return fromPrincipal(
                sign * Math.cosh(t) / Math.sqrt(eigen.lambda1),
                Math.sinh(t) / Math.sqrt(-eigen.lambda2),
              );
            }
            return fromPrincipal(
              Math.sinh(t) / Math.sqrt(-eigen.lambda1),
              sign * Math.cosh(t) / Math.sqrt(eigen.lambda2),
            );
          });
          strokePath(points);
        }
      } else if (kind === 'parallel-lines') {
        for (const sign of [-1, 1]) {
          const points = Array.from({ length: 2 }, (_, i) => {
            const t = i === 0 ? -5 : 5;
            if (Math.abs(eigen.lambda1) < 1e-7) {
              return fromPrincipal(t, sign / Math.sqrt(eigen.lambda2));
            }
            return fromPrincipal(sign / Math.sqrt(eigen.lambda1), t);
          });
          strokePath(points);
        }
      } else {
        ctx.fillStyle = '#8a93a3';
        ctx.font = '13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('No real points: at least one eigenvalue must be positive', cw / 2, ch / 2 - 12);
        ctx.textAlign = 'start';
      }

      const axis1 = { x: Math.cos(theta), y: Math.sin(theta) };
      const axis2 = { x: -Math.sin(theta), y: Math.cos(theta) };
      segment(-4.1 * axis1.x, -4.1 * axis1.y, 4.1 * axis1.x, 4.1 * axis1.y, '#3b4ed8', 1.8);
      segment(-4.1 * axis2.x, -4.1 * axis2.y, 4.1 * axis2.x, 4.1 * axis2.y, '#c4622d', 1.8);
      const xLabel = toPx(3.75 * axis1.x, 3.75 * axis1.y);
      const yLabel = toPx(3.75 * axis2.x, 3.75 * axis2.y);
      ctx.font = '13px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#3b4ed8';
      ctx.fillText("x′", xLabel.x + 7, xLabel.y - 7);
      ctx.fillStyle = '#c4622d';
      ctx.fillText("y′", yLabel.x + 7, yLabel.y + 15);
      ctx.fillStyle = '#8a93a3';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('Black: fixed conic · blue/rust: rotating coordinate axes', 12, ch - 13);
    };

    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    draw();
    return () => ro.disconnect();
  }, [conic, eigen.theta, eigen.lambda1, eigen.lambda2, kind, theta]);

  const update = (key: 'a' | 'b' | 'c', value: number) => {
    setConic((current) => ({ ...current, [key]: value }));
  };

  const semiAxes = kind === 'ellipse'
    ? `${(1 / Math.sqrt(eigen.lambda1)).toFixed(3)}, ${(1 / Math.sqrt(eigen.lambda2)).toFixed(3)}`
    : '—';

  return (
    <LessonLayout
      trackId="analytic"
      lessonId="diagonalize-conic"
      title="Diagonalize a conic"
      tagline="A cross term is a coordinate problem, not a new curve. Rotate the axes of ax² + 2bxy + cy² = 1 until the xy term disappears, then read the conic directly from two eigenvalues."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Slider label="a · x²" value={conic.a} min={-2} max={3} step={0.05} onChange={(v) => update('a', v)} format={(v) => v.toFixed(2)} />
                <Slider label="2b · xy" value={2 * conic.b} min={-3} max={3} step={0.05} onChange={(v) => update('b', v / 2)} format={(v) => v.toFixed(2)} />
                <Slider label="c · y²" value={conic.c} min={-2} max={3} step={0.05} onChange={(v) => update('c', v)} format={(v) => v.toFixed(2)} />
              </div>
              <div className="flex flex-wrap items-end gap-4">
                <Slider label="Axes rotation θ" value={theta * 180 / Math.PI} min={-90} max={90} step={0.1} onChange={(v) => setTheta(v * Math.PI / 180)} format={(v) => `${v.toFixed(1)}°`} />
                <div className="flex gap-2 pb-1">
                  <button onClick={() => setTheta(eigen.theta)} className="rounded-lg bg-accent px-3 py-1.5 font-mono text-xs text-white transition hover:bg-accent/90">Diagonalize</button>
                  <button onClick={() => setTheta(0)} className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-soft transition hover:text-ink">Original axes</button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Stat testId="rotated-xy" label="xy coefficient after rotation" value={fixed(2 * rotated.b)} tone={diagonalized ? 'accent' : 'rust'} />
                <Stat label="Eigenvalues λ₁, λ₂" value={`${fixed(eigen.lambda1)}, ${fixed(eigen.lambda2)}`} />
                <Stat label="Real conic" value={KIND_LABELS[kind]} tone="accent" />
              </div>
              <div className="border-t border-line pt-3 text-sm">
                <TeX>{`${fixed(rotated.a)}x'^2 ${rotated.b >= 0 ? '+' : '-'} ${fixed(Math.abs(2 * rotated.b))}x'y' ${rotated.c >= 0 ? '+' : '-'} ${fixed(Math.abs(rotated.c))}y'^2 = 1`}</TeX>
                <p className="mt-2 font-mono text-[11px] text-soft">Semi-axes for an ellipse: {semiAxes}</p>
              </div>
            </div>
          }
        >
          <canvas ref={canvasRef} className="block h-[440px] w-full bg-white" />
        </VizPanel>
      }
      theory={
        <>
          <p>
            Write the quadratic part as <TeX>{'q(x,y) = \\begin{pmatrix}x&y\\end{pmatrix} A \\begin{pmatrix}x\\\\y\\end{pmatrix}'}</TeX>,{' '}
            where <TeX>{'A = \\begin{pmatrix}a&b\\\\b&c\\end{pmatrix}'}</TeX>. An orthogonal change of
            coordinates <TeX>{'\\mathbf{x}=Q\\mathbf{y}'}</TeX> gives <TeX>{'Q^TAQ'}</TeX>. Choosing the
            columns of Q as normalized eigenvectors makes this matrix diagonal.
          </p>
          <h3>The exact angle</h3>
          <p>
            After rotation by θ, the coefficient of <TeX>{'x\'y\''}</TeX> is{' '}
            <TeX block>{'B(\\theta)=(c-a)\\sin 2\\theta+2b\\cos 2\\theta'}</TeX>
            It vanishes at <TeX>{'\\theta=\\frac12\\operatorname{atan2}(2b,a-c)'}</TeX>. This is the
            button's calculation; it does not rescale or otherwise deform the curve.
          </p>
          <h3>Read the eigenvalues</h3>
          <p>
            In principal coordinates the equation is <TeX>{'\\lambda_1u^2+\\lambda_2v^2=1'}</TeX>.
            Two positive eigenvalues give an ellipse with semi-axes <TeX>{'1/\\sqrt{\\lambda_i}'}</TeX>;
            opposite signs give a hyperbola. A zero eigenvalue produces parallel lines or an empty set.
            The trace and determinant are unchanged by rotation.
          </p>
        </>
      }
      prompts={[
        'Start with 2x² + 1.6xy + y² = 1. Rotate by eye, then press Diagonalize and compare the xy coefficient.',
        'Keep a = c and change b. Why are the principal axes always at ±45°?',
        'Move c through zero with a > 0. Identify the ellipse, parallel-line and hyperbola regimes from the eigenvalue signs.',
        'Compare θ and θ + 90°. The axes swap, but which two quantities stay fixed?',
      ]}
    />
  );
}
