import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import VideoGuide from '../components/VideoGuide';
import { Segmented, Stat, VizPanel } from '../components/controls';
import { VIDEO_GUIDES } from '../data/videoGuides';
import {
  diskToHalfPlane,
  halfPlaneToDisk,
  kleinToPoincare,
  point,
  poincareGeodesic,
  poincareToKlein,
  sampleGeodesic,
  sampleSegment,
  type Point,
} from '../lib/hyperbolic';

type Model = 'poincare' | 'klein' | 'half-plane';
const FIXED_Q = point(-0.55, -0.2);
const formatPoint = (p: Point) => `(${p.x.toFixed(3)}, ${p.y.toFixed(3)})`;

export default function HyperbolicModels() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointRef = useRef(point(0.25, 0.35));
  const modelRef = useRef<Model>('poincare');
  const [model, setModel] = useState<Model>('poincare');
  const [coordinates, setCoordinates] = useState({
    poincare: formatPoint(pointRef.current),
    klein: formatPoint(poincareToKlein(pointRef.current)),
    halfPlane: formatPoint(diskToHalfPlane(pointRef.current)),
  });

  const updateModel = (value: Model) => {
    modelRef.current = value;
    setModel(value);
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let width = 0;
    let height = 0;
    let scale = 0;
    let dragging = false;
    // Visible half-width and height of the upper half-plane, in half-plane units.
    let viewX = 3.3;
    let viewY = 3.2;

    const activePoint = () => {
      if (modelRef.current === 'klein') return poincareToKlein(pointRef.current);
      if (modelRef.current === 'half-plane') return diskToHalfPlane(pointRef.current);
      return pointRef.current;
    };
    const toPx = (p: Point) => {
      if (modelRef.current === 'half-plane') {
        return { x: width / 2 + p.x * scale, y: height - 54 - p.y * scale };
      }
      return { x: width / 2 + p.x * scale, y: height / 2 - 8 - p.y * scale };
    };
    const fromPx = (p: Point) => {
      if (modelRef.current === 'half-plane') {
        return point((p.x - width / 2) / scale, (height - 54 - p.y) / scale);
      }
      return point((p.x - width / 2) / scale, (height / 2 - 8 - p.y) / scale);
    };
    const polyline = (points: Point[], color: string, lineWidth = 2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      points.forEach((p, index) => {
        const q = toPx(p);
        if (index === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      });
      ctx.stroke();
    };
    const drawPoint = (p: Point, color: string, label: string) => {
      const q = toPx(p);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.fillText(label, q.x + 10, q.y - 10);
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
      if (modelRef.current === 'half-plane' && !dragging) {
        // Points near the ideal point 1 of the disk are far away here: zoom out to keep P reachable.
        const p = diskToHalfPlane(pointRef.current);
        viewX = Math.max(3.3, Math.abs(p.x) * 1.1);
        viewY = Math.max(3.2, p.y * 1.1);
      }
      scale = modelRef.current === 'half-plane'
        ? Math.min(width / (2 * viewX), (height - 90) / viewY)
        : Math.min(width * 0.4, height * 0.4);

      const p = pointRef.current;
      const qForLine = Math.hypot(p.x - FIXED_Q.x, p.y - FIXED_Q.y) < 0.02
        ? point(FIXED_Q.x, FIXED_Q.y + 0.05)
        : FIXED_Q;
      const geodesic = poincareGeodesic(p, qForLine);
      // The Cayley map spreads samples near 1 far apart, so the half-plane needs a finer polyline.
      const steps = modelRef.current === 'half-plane' ? 2000 : 80;
      const full = sampleGeodesic(geodesic, steps);
      const segment = sampleSegment(geodesic, p, qForLine, steps);
      const map = (value: Point) => {
        if (modelRef.current === 'klein') return poincareToKlein(value);
        if (modelRef.current === 'half-plane') return diskToHalfPlane(value);
        return value;
      };

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.clip();
      if (modelRef.current === 'half-plane') {
        ctx.fillStyle = '#faf8f4';
        ctx.fillRect(0, 0, width, height - 54);
        ctx.strokeStyle = '#1b2430';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, height - 54);
        ctx.lineTo(width, height - 54);
        ctx.stroke();
        ctx.strokeStyle = '#e5e1d8';
        ctx.lineWidth = 1;
        for (const x of [-2, -1, 1, 2]) {
          const a = toPx(point(x, 0));
          const b = toPx(point(x, 3.4));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      } else {
        const center = toPx(point(0, 0));
        ctx.fillStyle = '#faf8f4';
        ctx.strokeStyle = '#1b2430';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(center.x, center.y, scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#e5e1d8';
        ctx.lineWidth = 1;
        for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
          const edge = toPx(point(Math.cos(angle), Math.sin(angle)));
          ctx.beginPath();
          ctx.moveTo(center.x, center.y);
          ctx.lineTo(edge.x, edge.y);
          ctx.stroke();
        }
      }
      polyline(full.map(map), '#c4622d', 2.7);
      polyline(segment.map(map), '#3b4ed8', 5);
      drawPoint(map(p), '#3b4ed8', 'P — drag me');
      drawPoint(map(qForLine), '#c4622d', 'Q');
      ctx.restore();

      const halfPlane = diskToHalfPlane(p);
      setCoordinates({
        poincare: formatPoint(p),
        klein: formatPoint(poincareToKlein(p)),
        halfPlane: formatPoint(halfPlane),
      });
      ctx.fillStyle = '#1b2430';
      ctx.font = '13px "IBM Plex Mono", monospace';
      const title = modelRef.current === 'poincare'
        ? 'POINCARÉ DISK'
        : modelRef.current === 'klein'
          ? 'KLEIN DISK'
          : 'UPPER HALF-PLANE';
      ctx.fillText(title, 16, 25);
      ctx.fillStyle = '#5c6672';
      ctx.font = '11px "IBM Plex Mono", monospace';
      const caption = modelRef.current === 'poincare'
        ? 'Conformal: angles equal Euclidean angles'
        : modelRef.current === 'klein'
          ? 'Geodesics are straight chords; angles are distorted'
          : 'Boundary: y = 0 together with ∞';
      ctx.fillText(caption, 16, height - 18);
    };

    const pointerPosition = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return point(event.clientX - rect.left, event.clientY - rect.top);
    };
    const onDown = (event: PointerEvent) => {
      const position = pointerPosition(event);
      const handle = toPx(activePoint());
      if (Math.hypot(position.x - handle.x, position.y - handle.y) > 24) return;
      dragging = true;
      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const raw = fromPx(pointerPosition(event));
      if (modelRef.current === 'half-plane') {
        const p = point(Math.max(-viewX / 1.1, Math.min(viewX / 1.1, raw.x)), Math.max(0.18, Math.min(viewY, raw.y)));
        pointRef.current = halfPlaneToDisk(p);
      } else {
        const length = Math.hypot(raw.x, raw.y);
        const limit = 0.92;
        const constrained = length > limit ? point((raw.x / length) * limit, (raw.y / length) * limit) : raw;
        pointRef.current = modelRef.current === 'klein' ? kleinToPoincare(constrained) : constrained;
      }
      draw();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      draw();
    };
    const redraw = () => draw();

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('scene-redraw', redraw);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('scene-redraw', redraw);
      observer.disconnect();
    };
  }, []);

  return (
    <LessonLayout
      trackId="hyperbolic"
      lessonId="hyperbolic-models"
      title="Three models, one hyperbolic plane"
      tagline="Drag P in any model. The other two coordinate readouts follow by explicit maps, while the same geodesic appears as an arc, a chord, or a semicircle."
      viz={
        <>
          <VizPanel
            controls={
              <div className="space-y-4">
                <Segmented
                  options={[
                    { value: 'poincare', label: 'Poincaré disk' },
                    { value: 'klein', label: 'Klein disk' },
                    { value: 'half-plane', label: 'Upper half-plane' },
                  ]}
                  value={model}
                  onChange={updateModel}
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat label="Poincaré P" value={coordinates.poincare} tone={model === 'poincare' ? 'accent' : 'ink'} testId="poincare-point" />
                  <Stat label="Klein P" value={coordinates.klein} tone={model === 'klein' ? 'accent' : 'ink'} testId="klein-point" />
                  <Stat label="Half-plane P" value={coordinates.halfPlane} tone={model === 'half-plane' ? 'accent' : 'ink'} testId="half-plane-point" />
                </div>
              </div>
            }
          >
            <canvas ref={canvasRef} className="block h-[440px] w-full touch-none bg-white" aria-label="Convert a draggable point and geodesic among three hyperbolic models" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['hyperbolic-models']} />
        </>
      }
      theory={
        <>
          <p>
            A <strong>model</strong> supplies coordinates for the same abstract geometry. The three
            models here have different pictures and different conveniences, but their distances,
            angles, and geodesics agree after the correct conversion.
          </p>
          <h3>Poincaré ↔ Klein</h3>
          <p>
            The radial map and its inverse are
            <TeX block>{'P(z)=\\frac{2z}{1+|z|^2}, \\qquad P^{-1}(w)=\\frac{w}{1+\\sqrt{1-|w|^2}}'}</TeX>
            Ideal boundary points stay fixed. Klein geodesics are straight chords, which makes
            incidence easy; Poincaré geometry is conformal, which makes angles easy.
          </p>
          <h3>Half-plane ↔ Poincaré disk</h3>
          <p>
            The Cayley transform and its inverse are
            <TeX block>{'C(z)=\\frac{z-i}{z+i}, \\qquad C^{-1}(w)=i\\frac{1+w}{1-w}'}</TeX>
            Here <TeX>{'C'}</TeX> sends the upper half-plane to the disk. Its boundary
            <TeX>{'\\mathbb R \\cup \\{\\infty\\}'}</TeX> maps to the unit circle; in particular,
            <TeX>{'C(0)=-1'}</TeX> and <TeX>{'C(\\infty)=1'}</TeX>.
          </p>
        </>
      }
      prompts={[
        'Drag P near the ideal boundary in the Poincaré model, then switch to the half-plane. Why do its coordinates grow?',
        'Watch the rust geodesic in all three models. Only the Klein version must look perfectly straight.',
        'Compare the blue segment with the full rust line: the segment joins P and Q, while the line continues to ideal endpoints.',
        'Drag P onto a diameter in either disk and use the coordinate readouts to verify the radial conversion numerically.',
      ]}
    />
  );
}
