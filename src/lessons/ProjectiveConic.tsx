import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import VideoGuide from '../components/VideoGuide';
import TeX from '../components/TeX';
import { VIDEO_GUIDES } from '../data/videoGuides';
import { Segmented, Stat, VizPanel } from '../components/controls';
import { affineTypeFromIntersections } from '../lib/projective';

type View = 'ellipse' | 'parabola' | 'hyperbola';

const VIEWS = {
  ellipse: {
    line: 'X + Y + Z = 0',
    affineLine: 'x + y + 1 = 0',
    intersections: 0,
    equation: 'u^2 + uv + v^2 = u',
  },
  parabola: {
    line: 'X = 0',
    affineLine: 'x = 0 (tangent)',
    intersections: 1,
    equation: 'u = v^2',
  },
  hyperbola: {
    line: 'X - Z = 0',
    affineLine: 'x = 1',
    intersections: 2,
    equation: 'u^2 - v^2 = u',
  },
} as const;

export default function ProjectiveConic() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<View>('ellipse');
  const current = VIEWS[view];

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
      const half = cw / 2;

      const panel = (left: number, width: number, title: string, subtitle: string) => {
        ctx.fillStyle = '#1b2430';
        ctx.font = '12px "IBM Plex Mono", monospace';
        ctx.fillText(title, left + 18, 25);
        ctx.fillStyle = '#8a93a3';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.fillText(subtitle, left + 18, 43);
        ctx.strokeStyle = '#e3e5e9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left + width - 10, 12);
        ctx.lineTo(left + width - 10, ch - 12);
        ctx.stroke();
      };
      panel(0, half, 'Original chart Z = 1', 'Fixed projective conic: Y² = XZ');
      panel(half, half, 'New chart w = 1', 'The selected line has moved to infinity');

      const leftOx = 52;
      const leftOy = ch * 0.55;
      const leftScale = Math.min((half - 80) / 4.8, (ch - 110) / 4.8);
      const leftPx = (x: number, y: number) => ({ x: leftOx + x * leftScale, y: leftOy - y * leftScale });
      const drawLeftLine = (points: { x: number; y: number }[], color: string, width: number, dash: number[] = []) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        points.forEach((point, index) => {
          const p = leftPx(point.x, point.y);
          if (index === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      };
      drawLeftLine([{ x: -0.5, y: 0 }, { x: 4.3, y: 0 }], '#c7ccd4', 1.1);
      drawLeftLine([{ x: 0, y: -2.4 }, { x: 0, y: 2.4 }], '#c7ccd4', 1.1);
      const parabola = Array.from({ length: 301 }, (_, i) => {
        const y = -2.3 + i / 300 * 4.6;
        return { x: y * y, y };
      });
      drawLeftLine(parabola, '#1b2430', 2.3);

      if (view === 'ellipse') {
        drawLeftLine([{ x: -0.8, y: -0.2 }, { x: 3.5, y: -4.5 }], '#c4622d', 1.8, [7, 5]);
      } else {
        const x = view === 'parabola' ? 0 : 1;
        drawLeftLine([{ x, y: -2.5 }, { x, y: 2.5 }], '#c4622d', 1.8, [7, 5]);
      }
      const intersections = view === 'hyperbola' ? [{ x: 1, y: 1 }, { x: 1, y: -1 }] : view === 'parabola' ? [{ x: 0, y: 0 }] : [];
      intersections.forEach((point) => {
        const p = leftPx(point.x, point.y);
        ctx.fillStyle = '#c4622d';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#c4622d';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(current.affineLine, 24, ch - 20);

      const rightOx = half + half * 0.48;
      const rightOy = ch * 0.52;
      const rightScale = Math.min(half / 4.6, (ch - 110) / 4.6);
      const rightPx = (u: number, v: number) => ({ x: rightOx + u * rightScale, y: rightOy - v * rightScale });
      const drawRightLine = (points: { u: number; v: number }[], color = '#3b4ed8', width = 2.3) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        points.forEach((point, index) => {
          const p = rightPx(point.u, point.v);
          if (index === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      };
      drawRightLine([{ u: -2.2, v: 0 }, { u: 2.2, v: 0 }], '#c7ccd4', 1.1);
      drawRightLine([{ u: 0, v: -2.2 }, { u: 0, v: 2.2 }], '#c7ccd4', 1.1);

      if (view === 'ellipse') {
        const points = Array.from({ length: 321 }, (_, i) => {
          const t = i / 320 * Math.PI * 2;
          const p = Math.SQRT2 / 3 * Math.cos(t);
          const q = Math.sqrt(2 / 3) * Math.sin(t);
          return { u: 2 / 3 + (p - q) / Math.SQRT2, v: -1 / 3 + (p + q) / Math.SQRT2 };
        });
        drawRightLine(points);
      } else if (view === 'parabola') {
        const points = Array.from({ length: 241 }, (_, i) => {
          const v = -2 + i / 240 * 4;
          return { u: v * v, v };
        });
        drawRightLine(points);
      } else {
        for (const sign of [-1, 1]) {
          const points = Array.from({ length: 181 }, (_, i) => {
            const t = -1.2 + i / 180 * 2.4;
            return { u: 0.5 + sign * 0.5 * Math.cosh(t), v: 0.5 * Math.sinh(t) };
          });
          drawRightLine(points);
        }
      }
      ctx.fillStyle = '#8a93a3';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(`${current.intersections} real intersection${current.intersections === 1 ? ' (double)' : 's'} with infinity`, half + 18, ch - 20);
    };

    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    draw();
    return () => ro.disconnect();
  }, [current, view]);

  return (
    <LessonLayout
      trackId="projective"
      lessonId="projective-conic"
      title="One conic, three affine views"
      tagline="Ellipse, parabola and hyperbola are not three different projective conics. Keep Y² = XZ fixed, choose which line will be called infinity, and watch its affine appearance change."
      viz={
        <>
          <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'ellipse', label: 'No intersection → ellipse' },
                  { value: 'parabola', label: 'Tangent → parabola' },
                  { value: 'hyperbola', label: 'Two intersections → hyperbola' },
                ]}
                value={view}
                onChange={setView}
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Line sent to infinity" value={current.line} tone="rust" />
                <Stat label="Real intersection count" value={`${current.intersections}${current.intersections === 1 ? ' (double)' : ''}`} />
                <Stat testId="affine-type" label="Affine type" value={affineTypeFromIntersections(current.intersections)} tone="accent" />
              </div>
              <div className="border-t border-line pt-3 text-sm">
                <TeX>{current.equation}</TeX>
              </div>
            </div>
          }
        >
            <canvas ref={canvasRef} className="block h-[430px] w-full bg-white" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['projective-conic']} />
        </>
      }
      theory={
        <>
          <p>
            A projective conic is <TeX>{'X^TAX=0'}</TeX> for a symmetric matrix A, with coordinates and
            matrices defined up to nonzero scale. Among real projective conics with real points, there is only one non-degenerate
            projective class: projective changes of coordinates can turn a circle into the fixed
            conic <TeX>{'Y^2=XZ'}</TeX> used here.
          </p>
          <h3>Affine type is a choice</h3>
          <p>
            An affine chart begins by choosing a line L to remove and call infinity. The remaining
            conic is an <strong>ellipse</strong> when L has no real intersection with it, a{' '}
            <strong>parabola</strong> when L is tangent, and a <strong>hyperbola</strong> when L meets
            it in two real points. Those intersection points become directions at infinity.
          </p>
          <h3>The three coordinate changes</h3>
          <p>
            For the ellipse view, take <TeX>{'u=X,\ v=Y,\ w=X+Y+Z'}</TeX>; for the parabola view,
            <TeX>{'u=Z,\ v=Y,\ w=X'}</TeX>; for the hyperbola view, <TeX>{'u=X,\ v=Y,\ w=X-Z'}</TeX>.
            In each case <TeX>{'w=0'}</TeX> is the chosen L and <TeX>{'w=1'}</TeX> is the new affine chart.
            Substitution into <TeX>{'Y^2=XZ'}</TeX> gives the displayed equation.
          </p>
          <p>
            The tangent case is a <strong>double intersection</strong>, so the total complex intersection
            count is always two, as Bézout's theorem predicts.
          </p>
        </>
      }
      prompts={[
        'Switch from ellipse to hyperbola. The left conic never changes; only the rust line and the chart change.',
        'In the tangent view, locate the marked point. It is one geometric point but counts twice algebraically.',
        'In the hyperbola view, connect the two left intersections to the two asymptotic directions on the right.',
        'For the ellipse view, solve y² = x together with x + y + 1 = 0 and verify that its discriminant is negative.',
      ]}
    />
  );
}
