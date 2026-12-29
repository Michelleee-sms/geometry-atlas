import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import VideoGuide from '../components/VideoGuide';
import { Segmented, Slider, Stat, VizPanel } from '../components/controls';
import { VIDEO_GUIDES } from '../data/videoGuides';
import { applyStandardIsometry, halfPlaneDistance, hyperbolicCircle, point, type IsometryType, type Point } from '../lib/hyperbolic';

type Parameters = Record<IsometryType, number>;
const INITIAL: Parameters = { elliptic: Math.PI / 2, parabolic: 1, hyperbolic: 2 };
const BASE = point(0.8, 1.1);
const FIXED_I = point(0, 1);
// Every elliptic orbit of BASE lies on this hyperbolic circle, whatever the angle.
const ORBIT_CIRCLE = hyperbolicCircle(FIXED_I, halfPlaneDistance(FIXED_I, BASE));

function orbit(type: IsometryType, parameter: number): Point[] {
  const points: Point[] = [];
  for (const n of [-3, -2, -1, 0, 1, 2, 3]) {
    let p = BASE;
    const inverse = type === 'elliptic' ? -parameter : type === 'parabolic' ? -parameter : 1 / parameter;
    for (let i = 0; i < Math.abs(n); i++) p = applyStandardIsometry(type, n > 0 ? parameter : inverse, p);
    points.push(p);
  }
  return points;
}

export default function HyperbolicIsometries() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const typeRef = useRef<IsometryType>('elliptic');
  const parametersRef = useRef<Parameters>({ ...INITIAL });
  const [type, setType] = useState<IsometryType>('elliptic');
  const [parameters, setParameters] = useState<Parameters>({ ...INITIAL });

  const redraw = () => canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  const updateType = (value: IsometryType) => {
    typeRef.current = value;
    setType(value);
    redraw();
  };
  const updateParameter = (value: number) => {
    parametersRef.current = { ...parametersRef.current, [typeRef.current]: value };
    setParameters(parametersRef.current);
    redraw();
  };

  const parameter = parameters[type];
  const translationLength = type === 'hyperbolic' ? Math.abs(Math.log(parameter)) : 0;
  const fixedPoints = type === 'elliptic' ? 'i only' : type === 'parabolic' ? '∞ only' : '0 and ∞';
  const standardForm = type === 'elliptic' ? 'rotation about i' : type === 'parabolic' ? 'z ↦ z + b' : 'z ↦ λz';

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let width = 0;
    let height = 0;
    let scale = 100;
    let centerX = 0;

    const toPx = (p: Point) => ({ x: width / 2 + (p.x - centerX) * scale, y: height - 58 - p.y * scale });
    const drawPoint = (p: Point, color: string, radius = 5, hollow = false) => {
      const q = toPx(p);
      ctx.beginPath();
      ctx.arc(q.x, q.y, radius, 0, Math.PI * 2);
      if (hollow) {
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
      }
    };
    const label = (text: string, p: Point, color = '#1b2430') => {
      const q = toPx(p);
      ctx.fillStyle = color;
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.fillText(text, q.x + 10, q.y - 10);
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
      const currentType = typeRef.current;
      const currentParameter = parametersRef.current[currentType];
      const points = orbit(currentType, currentParameter);
      const allPoints = currentType === 'elliptic'
        ? [-1, 1].map((sign) => point(
            ORBIT_CIRCLE.euclideanCenter.x + sign * ORBIT_CIRCLE.euclideanRadius,
            ORBIT_CIRCLE.euclideanCenter.y + ORBIT_CIRCLE.euclideanRadius,
          ))
        : [...points, point(0, 0.1)];
      const minX = Math.min(...allPoints.map((p) => p.x));
      const maxX = Math.max(...allPoints.map((p) => p.x));
      const maxY = Math.max(...allPoints.map((p) => p.y));
      centerX = (minX + maxX) / 2;
      scale = Math.min((width - 100) / Math.max(3, maxX - minX + 0.8), (height - 115) / (maxY + 0.5));

      ctx.fillStyle = '#faf8f4';
      ctx.fillRect(0, 0, width, height - 58);
      ctx.strokeStyle = '#1b2430';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, height - 58);
      ctx.lineTo(width, height - 58);
      ctx.stroke();
      ctx.fillStyle = '#5c6672';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('ideal boundary  ℝ ∪ {∞}', 14, height - 38);

      if (currentType === 'hyperbolic') {
        const bottom = toPx(point(0, 0));
        const top = toPx(point(0, maxY + 0.3));
        ctx.strokeStyle = '#c4622d';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(bottom.x, bottom.y);
        ctx.lineTo(top.x, top.y);
        ctx.stroke();
        ctx.setLineDash([]);
        drawPoint(point(0, 0), '#c4622d', 5);
        label('fixed 0', point(0, 0), '#c4622d');
        ctx.fillStyle = '#c4622d';
        ctx.fillText('fixed ∞', top.x + 9, Math.max(18, top.y + 8));
      }

      ctx.strokeStyle = '#3b4ed8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (currentType === 'elliptic') {
        const center = toPx(ORBIT_CIRCLE.euclideanCenter);
        ctx.arc(center.x, center.y, ORBIT_CIRCLE.euclideanRadius * scale, 0, Math.PI * 2);
      } else {
        points.forEach((p, index) => {
          const q = toPx(p);
          if (index === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        });
      }
      ctx.stroke();
      points.forEach((p, index) => drawPoint(p, index === 3 ? '#3b4ed8' : '#7b88e8', index === 3 ? 7 : 4.5, index === 3));
      label('P', BASE, '#3b4ed8');
      label('f(P)', points[4], '#3b4ed8');
      label('f³(P)', points[6], '#3b4ed8');

      if (currentType === 'elliptic') {
        drawPoint(point(0, 1), '#c4622d', 6);
        label('fixed i', point(0, 1), '#c4622d');
      }
      if (currentType === 'parabolic') {
        ctx.fillStyle = '#c4622d';
        ctx.font = '12px "IBM Plex Mono", monospace';
        ctx.fillText('All points flow horizontally; the only fixed point is ∞', 16, 26);
      } else {
        ctx.fillStyle = '#5c6672';
        ctx.font = '11px "IBM Plex Mono", monospace';
        const caption = currentType === 'elliptic'
          ? 'Orbit: a hyperbolic circle around the fixed point i'
          : 'Dashed: invariant geodesic (axis) · blue: orbit at constant distance from it';
        ctx.fillText(caption, 16, 26);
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
      lessonId="hyperbolic-isometries"
      title="Elliptic, parabolic, hyperbolic"
      tagline="Classify an orientation-preserving isometry by its fixed points, then follow an orbit through repeated applications of its standard form."
      viz={
        <>
          <VizPanel
            controls={
              <div className="space-y-4">
                <Segmented
                  options={[
                    { value: 'elliptic', label: 'Elliptic · rotate' },
                    { value: 'parabolic', label: 'Parabolic · translate' },
                    { value: 'hyperbolic', label: 'Hyperbolic · dilate' },
                  ]}
                  value={type}
                  onChange={updateType}
                />
                {type === 'elliptic' && (
                  <Slider label="Rotation angle θ" value={parameter} min={Math.PI / 9} max={(8 * Math.PI) / 9} step={Math.PI / 180} onChange={updateParameter} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
                )}
                {type === 'parabolic' && (
                  <Slider label="Translation b" value={parameter} min={0.2} max={2} step={0.1} onChange={updateParameter} format={(v) => v.toFixed(1)} />
                )}
                {type === 'hyperbolic' && (
                  <Slider label="Dilation λ" value={parameter} min={1.2} max={2.5} step={0.1} onChange={updateParameter} format={(v) => v.toFixed(1)} />
                )}
                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat label="Standard form" value={standardForm} tone="accent" />
                  <Stat label="Fixed points" value={fixedPoints} tone="rust" testId="isometry-fixed" />
                  <Stat label="Translation length" value={translationLength.toFixed(4)} testId="translation-length" />
                </div>
              </div>
            }
          >
            <canvas ref={canvasRef} className="block h-[440px] w-full bg-white" aria-label="Orbits of elliptic, parabolic, and hyperbolic isometries in the upper half-plane" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['hyperbolic-isometries']} />
        </>
      }
      theory={
        <>
          <p>
            Every orientation-preserving isometry of the upper half-plane has the form
            <TeX block>{'f(z)=\\frac{az+b}{cz+d}, \\qquad a,b,c,d\\in\\mathbb R,\\quad ad-bc>0'}</TeX>
            The matrix is determined only up to sign, so <TeX>{'\\operatorname{Isom}^+(H^2) \\cong \\operatorname{PSL}(2,\\mathbb R)'}</TeX>.
          </p>
          <h3>Fixed-point classification</h3>
          <p>
            An <strong>elliptic</strong> map has one fixed point inside H² and is conjugate to a disk
            rotation. A <strong>parabolic</strong> map has one ideal fixed point and is conjugate to
            <TeX>{'z\\mapsto z+b'}</TeX>. A <strong>hyperbolic</strong> map has two ideal fixed points
            and is conjugate to <TeX>{'z\\mapsto\\lambda z'}</TeX>, with translation length
            <TeX>{'|\\ln\\lambda|'}</TeX>.
          </p>
          <h3>The handout’s hyperbolic example</h3>
          <p>
            For <TeX>{'f(z)=(3z+1)/(z+3)'}</TeX>, solving f(z)=z gives fixed points ±1. The unit
            semicircle joining them is invariant. With <TeX>{'h(z)=(z+1)/(1-z)'}</TeX>, conjugation
            gives <TeX>{'h\\circ f\\circ h^{-1}(w)=2w'}</TeX>, so the translation length is ln 2.
          </p>
        </>
      }
      prompts={[
        'In elliptic mode, change θ. The fixed point i stays still while the other orbit points move around it.',
        'In parabolic mode, follow P, f(P), and f³(P). Their Euclidean height never changes.',
        'In hyperbolic mode, compare λ = 2 with λ = 2.5 and watch |ln λ| control the spacing.',
        'Relate the three orbit shapes to the fixed-point count: circle around an interior point, horizontal horocycle, and a curve equidistant from the axis. Only points on the dashed axis itself move along a geodesic.',
      ]}
    />
  );
}
