import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import VideoGuide from '../components/VideoGuide';
import TeX from '../components/TeX';
import { VIDEO_GUIDES } from '../data/videoGuides';
import { Slider, Stat, VizPanel } from '../components/controls';
import { parallelLinesAtInfinity } from '../lib/projective';

type Vec = { x: number; y: number };

function coord(value: number) {
  return (Math.abs(value) < 0.0005 ? 0 : value).toFixed(2);
}

export default function HomogeneousCoordinates() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointRef = useRef<Vec>({ x: 1.4, y: 1 });
  const [point, setPoint] = useState(pointRef.current);
  const [angle, setAngle] = useState(28);
  const [separation, setSeparation] = useState(1.8);
  const [lambda, setLambda] = useState(1.4);
  const infinity = parallelLinesAtInfinity(angle * Math.PI / 180, -separation / 2, separation / 2);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let dragging = false;
    let cw = 0;
    let ch = 0;
    let scale = 40;
    let mainHeight = 0;
    const theta = angle * Math.PI / 180;

    const toPx = (p: Vec) => ({ x: cw / 2 + p.x * scale, y: mainHeight / 2 - p.y * scale });
    const toMath = (x: number, y: number) => ({ x: (x - cw / 2) / scale, y: (mainHeight / 2 - y) / scale });

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      mainHeight = ch - 88;
      scale = Math.min(cw / 11, mainHeight / 7);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cw, mainHeight + 18);
      ctx.clip();

      const segment = (a: Vec, b: Vec, color: string, width = 1, dash: number[] = []) => {
        const p = toPx(a);
        const q = toPx(b);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      for (let i = -5; i <= 5; i++) {
        segment({ x: i, y: -4 }, { x: i, y: 4 }, 'rgba(27,36,48,0.05)');
        segment({ x: -6, y: i }, { x: 6, y: i }, 'rgba(27,36,48,0.05)');
      }
      segment({ x: -6, y: 0 }, { x: 6, y: 0 }, '#bcc2cc', 1.2);
      segment({ x: 0, y: -4 }, { x: 0, y: 4 }, '#bcc2cc', 1.2);

      const direction = { x: Math.cos(theta), y: Math.sin(theta) };
      const normal = { x: -Math.sin(theta), y: Math.cos(theta) };
      for (const [index, offset] of [-separation / 2, separation / 2].entries()) {
        const base = { x: normal.x * offset, y: normal.y * offset };
        const a = { x: base.x - direction.x * 12, y: base.y - direction.y * 12 };
        const b = { x: base.x + direction.x * 12, y: base.y + direction.y * 12 };
        segment(a, b, '#3b4ed8', 2.3);
        const labelPoint = toPx({ x: base.x + direction.x * 2.2, y: base.y + direction.y * 2.2 });
        ctx.fillStyle = '#3b4ed8';
        ctx.font = '13px "IBM Plex Mono", monospace';
        ctx.fillText(`ℓ${index + 1}`, labelPoint.x + 8, labelPoint.y - 8);
      }

      const p = toPx(pointRef.current);
      ctx.fillStyle = '#c4622d';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.fillText('P — drag me', p.x + 11, p.y - 10);
      ctx.fillStyle = '#8a93a3';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('Affine chart X₃ = 1', 12, 20);
      ctx.restore();

      const horizonY = ch - 56;
      ctx.strokeStyle = '#c4622d';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(28, horizonY);
      ctx.lineTo(cw - 28, horizonY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c4622d';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('Line at infinity · X₃ = 0 (opposite ends are identified)', 28, horizonY - 12);
      const infinityX = cw / 2 + Math.sin(theta) * cw * 0.31;
      ctx.beginPath();
      ctx.arc(infinityX, horizonY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText('P∞', infinityX + 10, horizonY + 20);
      ctx.fillStyle = '#8a93a3';
      ctx.fillText('Both affine lines contain this same projective point.', 28, ch - 12);
    };

    const position = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onDown = (event: PointerEvent) => {
      const pos = position(event);
      const p = toPx(pointRef.current);
      if (Math.hypot(pos.x - p.x, pos.y - p.y) < 18) {
        dragging = true;
        canvas.setPointerCapture(event.pointerId);
        event.preventDefault();
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const pos = position(event);
      const next = toMath(pos.x, pos.y);
      pointRef.current = {
        x: Math.max(-5, Math.min(5, next.x)),
        y: Math.max(-3.2, Math.min(3.2, next.y)),
      };
      setPoint(pointRef.current);
      draw();
    };
    const onUp = () => { dragging = false; };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    draw();
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      ro.disconnect();
    };
  }, [angle, separation]);

  return (
    <LessonLayout
      trackId="projective"
      lessonId="homogeneous-coordinates"
      title="Homogeneous coordinates"
      tagline="Add one coordinate and stop distinguishing ordinary points from directions. Drag P, rescale its coordinates, and rotate two parallel lines to locate their common point on the line at infinity."
      viz={
        <>
          <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Slider label="Common direction" value={angle} min={-90} max={90} step={1} onChange={setAngle} format={(v) => `${v.toFixed(0)}°`} />
                <Slider label="Line separation" value={separation} min={0.8} max={3.2} step={0.1} onChange={setSeparation} format={(v) => v.toFixed(1)} />
                <Slider label="Coordinate scale λ" value={lambda} min={0.4} max={2.5} step={0.1} onChange={setLambda} format={(v) => v.toFixed(1)} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat testId="same-point" label="Same point P" value={`[${coord(point.x)} : ${coord(point.y)} : 1]`} />
                <Stat label="Rescaled representative" value={`[${coord(lambda * point.x)} : ${coord(lambda * point.y)} : ${coord(lambda)}]`} tone="accent" />
                <Stat testId="infinity-point" label="Common point at infinity" value={`[${coord(infinity[0])} : ${coord(infinity[1])} : 0]`} tone="rust" />
              </div>
            </div>
          }
        >
            <canvas ref={canvasRef} className="block h-[450px] w-full touch-none bg-white" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['homogeneous-coordinates']} />
        </>
      }
      theory={
        <>
          <p>
            A projective point is a <strong>one-dimensional subspace</strong> of ℝ³. Its homogeneous
            coordinates <TeX>{'[X_1:X_2:X_3]'}</TeX> are defined only up to a nonzero scalar:
            <TeX>{'[X_1:X_2:X_3]=[\\lambda X_1:\\lambda X_2:\\lambda X_3]'}</TeX>. The affine chart
            consists of representatives <TeX>{'[x:y:1]'}</TeX>.
          </p>
          <h3>Where parallels meet</h3>
          <p>
            The remaining points have <TeX>{'X_3=0'}</TeX> and form the <strong>line at infinity</strong>.
            Parallel affine lines have different offsets but the same direction, so they share exactly
            one such point. Changing their separation does not move P∞; changing their direction does.
          </p>
          <h3>Lines by cross products</h3>
          <p>
            A projective line also has homogeneous coefficients <TeX>{'[a:b:c]'}</TeX>, with equation{' '}
            <TeX>{'aX_1+bX_2+cX_3=0'}</TeX>. The intersection of two distinct lines is the cross product
            of their coefficient vectors. The readout computes P∞ this way, rather than inserting a
            special “parallel lines do not intersect” rule.
          </p>
        </>
      }
      prompts={[
        'Drag P, then change λ. The three numbers change, but why does the drawn point stay fixed?',
        'Change only the line separation and watch P∞. Which part of each line equation changed?',
        'Rotate the pair through vertical lines. The direction representative becomes [0:1:0].',
        'Move P far from the origin and compare [x:y:1] with a direction [x:y:0]. Why are these different projective points?',
      ]}
    />
  );
}
