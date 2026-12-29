import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import VideoGuide from '../components/VideoGuide';
import { Segmented, Slider, Stat, VizPanel } from '../components/controls';
import { VIDEO_GUIDES } from '../data/videoGuides';
import { halfPlaneDistance, hyperbolicCircle, point, verticalMidpoint } from '../lib/hyperbolic';

type Mode = 'distance' | 'circle';
type Scene = { a: number; b: number; centerX: number; centerY: number; radius: number };
const INITIAL: Scene = { a: 0.5, b: 2, centerX: 0.4, centerY: 0.8, radius: 0.9 };

export default function HyperbolicDistance() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene>({ ...INITIAL });
  const modeRef = useRef<Mode>('distance');
  const [mode, setMode] = useState<Mode>('distance');
  const [scene, setScene] = useState<Scene>({ ...INITIAL });

  const redraw = () => canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  const updateMode = (value: Mode) => {
    modeRef.current = value;
    setMode(value);
    redraw();
  };
  const update = (key: keyof Scene, value: number) => {
    sceneRef.current = { ...sceneRef.current, [key]: value };
    setScene(sceneRef.current);
    redraw();
  };

  const midpoint = verticalMidpoint(scene.a, scene.b);
  const distance = halfPlaneDistance(point(0, scene.a), point(0, scene.b));
  const circle = hyperbolicCircle(point(scene.centerX, scene.centerY), scene.radius);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let width = 0;
    let height = 0;
    let scale = 100;

    const toPx = (x: number, y: number) => ({ x: width / 2 + x * scale, y: height - 55 - y * scale });
    const drawPoint = (x: number, y: number, color: string, label: string, hollow = false) => {
      const p = toPx(x, y);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      if (hollow) {
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.fillStyle = color;
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.fillText(label, p.x + 11, p.y - 10);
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
      const s = sceneRef.current;
      const c = hyperbolicCircle(point(s.centerX, s.centerY), s.radius);
      const circleTop = c.euclideanCenter.y + c.euclideanRadius;
      scale = modeRef.current === 'circle'
        ? Math.min((width - 90) / (2 * Math.max(3, Math.abs(s.centerX) + c.euclideanRadius + 0.3)), (height - 105) / (circleTop + 0.4))
        : Math.min(width / 6.5, (height - 100) / 3.5);

      ctx.fillStyle = '#faf8f4';
      ctx.fillRect(0, 0, width, height - 55);
      ctx.strokeStyle = '#e5e1d8';
      ctx.lineWidth = 1;
      for (const y of [1, 2, 3]) {
        const left = toPx(-3.2, y);
        const right = toPx(3.2, y);
        if (left.y < 10) continue;
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }
      ctx.strokeStyle = '#1b2430';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, height - 55);
      ctx.lineTo(width, height - 55);
      ctx.stroke();
      ctx.fillStyle = '#5c6672';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('ideal boundary  y = 0', 14, height - 37);

      if (modeRef.current === 'distance') {
        const bottom = toPx(0, 0);
        const top = toPx(0, 3.5);
        ctx.strokeStyle = '#c4622d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bottom.x, bottom.y);
        ctx.lineTo(top.x, top.y);
        ctx.stroke();
        drawPoint(0, s.a, '#3b4ed8', `A = ${s.a.toFixed(2)}i`);
        drawPoint(0, s.b, '#3b4ed8', `B = ${s.b.toFixed(2)}i`);
        drawPoint(0, verticalMidpoint(s.a, s.b), '#c4622d', `M = ${verticalMidpoint(s.a, s.b).toFixed(3)}i`);
        ctx.fillStyle = '#5c6672';
        ctx.font = '12px "IBM Plex Mono", monospace';
        ctx.fillText('AM = MB in hyperbolic distance', 16, 26);
      } else {
        const center = toPx(c.euclideanCenter.x, c.euclideanCenter.y);
        ctx.strokeStyle = '#3b4ed8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(center.x, center.y, c.euclideanRadius * scale, 0, Math.PI * 2);
        ctx.stroke();
        const hyperbolicCenter = toPx(s.centerX, s.centerY);
        ctx.strokeStyle = '#c4622d';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(hyperbolicCenter.x, hyperbolicCenter.y);
        ctx.lineTo(center.x, center.y);
        ctx.stroke();
        ctx.setLineDash([]);
        drawPoint(s.centerX, s.centerY, '#3b4ed8', 'C: hyperbolic center');
        drawPoint(c.euclideanCenter.x, c.euclideanCenter.y, '#c4622d', 'E: Euclidean center', true);
        ctx.fillStyle = '#5c6672';
        ctx.font = '12px "IBM Plex Mono", monospace';
        ctx.fillText('Every point on the blue circle is distance R from C', 16, 26);
      }
    };

    const redrawScene = () => draw();
    canvas.addEventListener('scene-redraw', redrawScene);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => {
      canvas.removeEventListener('scene-redraw', redrawScene);
      observer.disconnect();
    };
  }, []);

  return (
    <LessonLayout
      trackId="hyperbolic"
      lessonId="hyperbolic-distance"
      title="Distance, midpoints, and circles"
      tagline="Use the upper half-plane to see why equal hyperbolic steps look multiplicative, why a midpoint is a geometric mean, and why a circle’s two centers separate."
      viz={
        <>
          <VizPanel
            controls={
              <div className="space-y-4">
                <Segmented
                  options={[
                    { value: 'distance', label: 'Distance & midpoint' },
                    { value: 'circle', label: 'Hyperbolic circle' },
                  ]}
                  value={mode}
                  onChange={updateMode}
                />
                {mode === 'distance' ? (
                  <>
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <Slider label="Height a of A" value={scene.a} min={0.2} max={3} step={0.01} onChange={(v) => update('a', v)} format={(v) => v.toFixed(2)} />
                      <Slider label="Height b of B" value={scene.b} min={0.2} max={3} step={0.01} onChange={(v) => update('b', v)} format={(v) => v.toFixed(2)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Stat label="d(A,B)" value={distance.toFixed(4)} tone="accent" testId="distance-value" />
                      <Stat label="Midpoint height √ab" value={midpoint.toFixed(4)} testId="midpoint-value" />
                      <Stat label="AM and MB" value={`${(distance / 2).toFixed(4)} each`} tone="rust" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <Slider label="Center real part a" value={scene.centerX} min={-1.5} max={1.5} step={0.05} onChange={(v) => update('centerX', v)} format={(v) => v.toFixed(2)} />
                      <Slider label="Center height b" value={scene.centerY} min={0.4} max={1.6} step={0.05} onChange={(v) => update('centerY', v)} format={(v) => v.toFixed(2)} />
                    </div>
                    <Slider label="Hyperbolic radius R" value={scene.radius} min={0.2} max={1.4} step={0.05} onChange={(v) => update('radius', v)} format={(v) => v.toFixed(2)} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Stat label="Euclidean center height" value={circle.euclideanCenter.y.toFixed(4)} tone="rust" testId="euclidean-center" />
                      <Stat label="Euclidean radius" value={circle.euclideanRadius.toFixed(4)} />
                      <Stat label="Center separation" value={(circle.euclideanCenter.y - scene.centerY).toFixed(4)} tone="accent" />
                    </div>
                  </>
                )}
              </div>
            }
          >
            <canvas ref={canvasRef} className="block h-[440px] w-full bg-white" aria-label="Upper half-plane distance, midpoint, and hyperbolic circle explorer" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['hyperbolic-distance']} />
        </>
      }
      theory={
        <>
          <p>
            In the upper half-plane, hyperbolic distance satisfies
            <TeX block>{'\\cosh d(z,w)=1+\\frac{|z-w|^2}{2\\operatorname{Im}(z)\\operatorname{Im}(w)}'}</TeX>
            The denominator makes motion near the real axis expensive: short Euclidean steps can
            represent large hyperbolic distances.
          </p>
          <h3>Vertical distance and midpoint</h3>
          <p>
            On a vertical geodesic, the formula simplifies to
            <TeX block>{'d(ia,ib)=|\\ln(b/a)|'}</TeX>
            Equal distances therefore correspond to equal ratios, not equal differences. The
            midpoint has height <TeX>{'\\sqrt{ab}'}</TeX>, the geometric mean of the endpoint heights.
          </p>
          <h3>A circle with two centers</h3>
          <p>
            The hyperbolic circle with center <TeX>{'a+ib'}</TeX> and radius R is the Euclidean circle
            <TeX block>{'(x_1-a)^2+(x_2-b\\cosh R)^2=b^2\\sinh^2R'}</TeX>
            Its Euclidean center is higher than its hyperbolic center. The apparent asymmetry is
            exactly what the hyperbolic metric repairs.
          </p>
        </>
      }
      prompts={[
        'Keep b fixed and multiply a by two. The distance changes by ln 2, regardless of the initial scale.',
        'Set a = 0.5 and b = 2. The midpoint height is 1, not the arithmetic mean 1.25.',
        'Switch to circles and increase R. Watch the Euclidean center move farther above the hyperbolic center.',
        'Move the hyperbolic center closer to y = 0. The circle looks increasingly eccentric relative to C, but every blue point remains at distance R.',
      ]}
    />
  );
}
