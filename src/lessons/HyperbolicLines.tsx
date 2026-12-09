import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import VideoGuide from '../components/VideoGuide';
import { Slider, Stat, VizPanel } from '../components/controls';
import { VIDEO_GUIDES } from '../data/videoGuides';
import {
  classifyGeodesics,
  geodesicBoundaryPoints,
  point,
  sampleGeodesic,
  type Geodesic,
  type LineRelation,
  type Point,
} from '../lib/hyperbolic';

const FIXED_LINE: Geodesic = { kind: 'arc', center: point(2, 0), radius: Math.sqrt(3) };

export default function HyperbolicLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const [angle, setAngle] = useState(0);
  const [relation, setRelation] = useState<LineRelation>('intersecting');

  const updateAngle = (value: number) => {
    angleRef.current = value;
    setAngle(value);
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let width = 0;
    let height = 0;
    let radius = 0;
    let cx = 0;
    let cy = 0;

    const toPx = (p: Point) => ({ x: cx + p.x * radius, y: cy - p.y * radius });
    const polyline = (points: Point[], color: string, lineWidth = 2, dash: number[] = []) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash(dash);
      ctx.beginPath();
      points.forEach((p, index) => {
        const q = toPx(p);
        if (index === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const drawPoint = (p: Point, color: string, size = 5) => {
      const q = toPx(p);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, size, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (width < 2 || height < 2) return;
      cx = width / 2;
      cy = height / 2 - 4;
      radius = Math.min(width * 0.4, height * 0.42);

      ctx.fillStyle = '#faf8f4';
      ctx.strokeStyle = '#1b2430';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
      ctx.clip();
      for (const r of [0.25, 0.5, 0.75]) {
        ctx.strokeStyle = '#e5e1d8';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius * r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      const wedgeStart = toPx(point(0, 0));
      const wedgeA = toPx(point(Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)));
      const wedgeB = toPx(point(Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3)));
      ctx.fillStyle = 'rgba(196,98,45,0.08)';
      ctx.beginPath();
      ctx.moveTo(wedgeStart.x, wedgeStart.y);
      ctx.lineTo(wedgeA.x, wedgeA.y);
      ctx.arc(cx, cy, radius, -Math.PI / 3, -((2 * Math.PI) / 3), true);
      ctx.lineTo(wedgeB.x, wedgeB.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (const limitingAngle of [Math.PI / 3, (2 * Math.PI) / 3]) {
        polyline(sampleGeodesic({ kind: 'diameter', angle: limitingAngle }), '#9a826f', 1.5, [6, 6]);
      }
      polyline(sampleGeodesic(FIXED_LINE), '#c4622d', 3.5);
      const diameter: Geodesic = { kind: 'diameter', angle: angleRef.current };
      const currentRelation = classifyGeodesics(FIXED_LINE, diameter);
      setRelation(currentRelation);
      polyline(sampleGeodesic(diameter), currentRelation === 'ultraparallel' ? '#3b4ed8' : '#1b2430', 2.6);

      for (const endpoint of geodesicBoundaryPoints(FIXED_LINE)) drawPoint(endpoint, '#c4622d', 4.5);
      drawPoint(point(0, 0), '#3b4ed8', 5.5);
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#3b4ed8';
      ctx.fillText('P = 0', cx + 10, cy + 18);
      const label = toPx(point(0.38, 0.12));
      ctx.fillStyle = '#c4622d';
      ctx.fillText('ℓ', label.x, label.y);
      ctx.fillStyle = '#5c6672';
      ctx.font = '11px "IBM Plex Mono", monospace';
      if (width < 520) {
        ctx.fillText('Shaded sector: ultraparallel diameters', 14, height - 32);
        ctx.fillText('∂D = ideal points (not in H²)', 14, height - 14);
      } else {
        ctx.fillText('Shaded sector: ultraparallel diameters', 14, height - 16);
        ctx.textAlign = 'right';
        ctx.fillText('∂D = ideal points (not in H²)', width - 14, height - 16);
        ctx.textAlign = 'left';
      }
    };

    const redraw = () => draw();
    canvas.addEventListener('scene-redraw', redraw);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => {
      canvas.removeEventListener('scene-redraw', redraw);
      observer.disconnect();
    };
  }, []);

  return (
    <LessonLayout
      trackId="hyperbolic"
      lessonId="hyperbolic-lines"
      title="A world without the parallel postulate"
      tagline="Enter the Poincaré disk. Rotate a line through P and watch the two limiting parallels enclose infinitely many lines that never meet the fixed line ℓ."
      viz={
        <>
          <VizPanel
            controls={
              <div className="space-y-4">
                <Slider
                  label="Diameter angle θ"
                  value={angle}
                  min={0}
                  max={Math.PI}
                  step={Math.PI / 180}
                  onChange={updateAngle}
                  format={(value) => `${Math.round((value * 180) / Math.PI)}°`}
                />
                <div className="flex flex-wrap gap-2">
                  {[
                    ['Intersecting · 0°', 0],
                    ['Limiting · 60°', Math.PI / 3],
                    ['Ultraparallel · 90°', Math.PI / 2],
                  ].map(([label, value]) => (
                    <button
                      key={label as string}
                      onClick={() => updateAngle(value as number)}
                      className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-soft transition hover:border-accent/50 hover:text-ink"
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat label="Relation to ℓ" value={relation} tone="accent" testId="line-relation" />
                  <Stat label="Limiting directions" value="60° and 120°" />
                  <Stat label="Non-meeting choices" value="Infinite" tone="rust" />
                </div>
              </div>
            }
          >
            <canvas ref={canvasRef} className="block h-[440px] w-full bg-white" aria-label="Poincaré disk with a fixed geodesic and a rotating diameter" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['hyperbolic-lines']} />
        </>
      }
      theory={
        <>
          <p>
            The <strong>Poincaré disk</strong> is <TeX>{'D = \\{z \\in \\mathbb C : |z| < 1\\}'}</TeX>.
            Its hyperbolic lines are diameters and circular arcs orthogonal to the boundary. The
            boundary itself consists of <strong>ideal points</strong>, not ordinary points of the plane.
          </p>
          <h3>The handout example</h3>
          <p>
            Fix <TeX>{'\\ell = \\{w : |w-2| = \\sqrt3\\}'}</TeX>. Its center and radius satisfy
            <TeX block>{'|z_0|^2 = 1+R^2'}</TeX>
            which is exactly the orthogonal-circle condition. A diameter at angle θ meets ℓ when
            <TeX block>{'t^2 - 4t\\cos\\theta + 1 = 0'}</TeX>
            has a solution inside the disk.
          </p>
          <h3>Three possible relations</h3>
          <p>
            Distinct hyperbolic lines can be <strong>intersecting</strong>, <strong>asymptotic</strong>
            (sharing one ideal endpoint), or <strong>ultraparallel</strong> (not meeting even at the
            boundary). At 60° and 120° the quadratic has a double root on ∂D. Between those angles,
            every diameter is ultraparallel to ℓ.
          </p>
        </>
      }
      prompts={[
        'Move slowly from 0° to 90°. At 60° the intersection leaves the disk and becomes an ideal endpoint.',
        'Compare 60° with 90°: both lines fail to meet ℓ inside D, but only one is asymptotic to it.',
        'Rotate through the shaded interval. Each angle gives a different line through P that misses ℓ.',
        'Check orthogonality visually: the arc ℓ meets the boundary at right angles, even though Euclidean distances are distorted.',
      ]}
    />
  );
}
