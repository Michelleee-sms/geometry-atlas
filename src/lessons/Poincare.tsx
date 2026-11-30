import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Segmented, Stat, VizPanel } from '../components/controls';

type Vec = { x: number; y: number };
type Geo =
  | { kind: 'arc'; c: Vec; r: number }
  | { kind: 'diameter'; u: Vec };

const v = (x: number, y: number): Vec => ({ x, y });
const norm = (p: Vec) => Math.hypot(p.x, p.y);
const sub = (a: Vec, b: Vec) => v(a.x - b.x, a.y - b.y);
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;

function geodesic(p: Vec, q: Vec): Geo | null {
  const det = p.x * q.y - p.y * q.x;
  if (Math.abs(det) < 1e-7) {
    const n = norm(p) > 1e-6 ? p : q;
    if (norm(n) < 1e-9) return null;
    const l = norm(n);
    return { kind: 'diameter', u: v(n.x / l, n.y / l) };
  }
  const r1 = (1 + dot(p, p)) / 2;
  const r2 = (1 + dot(q, q)) / 2;
  const c = v((r1 * q.y - r2 * p.y) / det, (p.x * r2 - q.x * r1) / det);
  return { kind: 'arc', c, r: norm(sub(p, c)) };
}

function boundaryPoints(g: Geo): [Vec, Vec] | null {
  if (g.kind === 'diameter') return [v(-g.u.x, -g.u.y), g.u];
  const d = norm(g.c);
  if (d < 1e-9) return null;
  const a = (1 - g.r * g.r + d * d) / (2 * d);
  const h2 = 1 - a * a;
  if (h2 < 0) return null;
  const h = Math.sqrt(h2);
  const base = v((g.c.x * a) / d, (g.c.y * a) / d);
  const perp = v(-g.c.y / d, g.c.x / d);
  return [v(base.x + h * perp.x, base.y + h * perp.y), v(base.x - h * perp.x, base.y - h * perp.y)];
}

function sampleSegment(g: Geo, p: Vec, q: Vec, steps = 40): Vec[] {
  if (g.kind === 'diameter') {
    return Array.from({ length: steps + 1 }, (_, i) => v(p.x + ((q.x - p.x) * i) / steps, p.y + ((q.y - p.y) * i) / steps));
  }
  const a1 = Math.atan2(p.y - g.c.y, p.x - g.c.x);
  const a2 = Math.atan2(q.y - g.c.y, q.x - g.c.x);
  const TAU = Math.PI * 2;
  let delta = ((a2 - a1) % TAU + TAU) % TAU;
  const mid = a1 + delta / 2;
  const midpoint = v(g.c.x + g.r * Math.cos(mid), g.c.y + g.r * Math.sin(mid));
  if (norm(midpoint) > 1) delta -= TAU;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = a1 + (delta * i) / steps;
    return v(g.c.x + g.r * Math.cos(a), g.c.y + g.r * Math.sin(a));
  });
}

function fullGeodesic(g: Geo): Vec[] {
  const ends = boundaryPoints(g);
  if (!ends) return [];
  return sampleSegment(g, ends[0], ends[1], 90);
}

function hyperbolicDistance(p: Vec, q: Vec): number {
  const num = 2 * (p.x - q.x) ** 2 + 2 * (p.y - q.y) ** 2;
  const den = (1 - dot(p, p)) * (1 - dot(q, q));
  return Math.acosh(1 + num / den);
}

function geodesicsMeet(g1: Geo, g2: Geo): boolean {
  const inside = (p: Vec) => norm(p) < 0.995;
  if (g1.kind === 'diameter' && g2.kind === 'diameter') return true;
  if (g1.kind === 'diameter' || g2.kind === 'diameter') {
    const d = g1.kind === 'diameter' ? g1 : (g2 as Geo & { kind: 'diameter' });
    const a = g1.kind === 'arc' ? g1 : (g2 as Geo & { kind: 'arc' });
    const proj = dot(d.u, a.c);
    const disc = proj * proj - 1;
    if (disc < 0) return false;
    const s = Math.sqrt(disc);
    return inside(v(d.u.x * (proj + s), d.u.y * (proj + s))) || inside(v(d.u.x * (proj - s), d.u.y * (proj - s)));
  }
  const c1 = g1.c;
  const c2 = g2.c;
  const dvec = sub(c2, c1);
  const d = norm(dvec);
  if (d < 1e-9 || d > g1.r + g2.r || d < Math.abs(g1.r - g2.r)) return false;
  const a = (g1.r ** 2 - g2.r ** 2 + d * d) / (2 * d);
  const h2 = g1.r ** 2 - a * a;
  if (h2 < 0) return false;
  const h = Math.sqrt(h2);
  const ux = dvec.x / d;
  const uy = dvec.y / d;
  const p1 = v(c1.x + a * ux + h * -uy, c1.y + a * uy + h * ux);
  const p2 = v(c1.x + a * ux - h * -uy, c1.y + a * uy - h * ux);
  return inside(p1) || inside(p2);
}

type Mode = 'triangle' | 'parallels';

export default function Poincare() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef({
    A: v(-0.5, -0.15),
    B: v(0.42, -0.4),
    C: v(0.15, 0.55),
    P: v(-0.55, 0.25),
    Q: v(0.3, 0.45),
    R: v(0.15, -0.5),
  });
  const modeRef = useRef<Mode>('triangle');
  const [mode, setMode] = useState<Mode>('triangle');
  const [stats, setStats] = useState({ angles: [0, 0, 0], sum: 0, lengths: [0, 0, 0], disjoint: 0, total: 0 });

  const updateMode = (m: Mode) => {
    setMode(m);
    modeRef.current = m;
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let cw = 0;
    let ch = 0;
    let scale = 200;
    let dragging: string | null = null;

    const toPx = (p: Vec) => ({ x: cw / 2 + p.x * scale, y: ch / 2 - p.y * scale });
    const toMath = (px: number, py: number) => v((px - cw / 2) / scale, (ch / 2 - py) / scale);

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      scale = Math.min(cw, ch) / 2.25;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const pts = pointsRef.current;

      const center = toPx(v(0, 0));
      ctx.beginPath();
      ctx.arc(center.x, center.y, scale, 0, Math.PI * 2);
      ctx.fillStyle = '#f4f6fc';
      ctx.fill();
      ctx.strokeStyle = '#1b2430';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const polyline = (samples: Vec[], color: string, width: number) => {
        if (samples.length < 2) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        samples.forEach((p, i) => {
          const pp = toPx(p);
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.stroke();
      };
      const drawPoint = (p: Vec, label: string, color = '#3b4ed8') => {
        const pp = toPx(p);
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '13px "IBM Plex Mono", monospace';
        ctx.fillText(label, pp.x + 10, pp.y - 10);
      };

      if (modeRef.current === 'triangle') {
        const { A, B, C } = pts;
        const edges: [Vec, Vec][] = [
          [A, B],
          [B, C],
          [C, A],
        ];
        const geos = edges.map(([p, q]) => geodesic(p, q));
        ctx.beginPath();
        let started = false;
        geos.forEach((g, i) => {
          if (!g) return;
          const samples = sampleSegment(g, edges[i][0], edges[i][1], 32);
          samples.forEach((p) => {
            const pp = toPx(p);
            if (!started) {
              ctx.moveTo(pp.x, pp.y);
              started = true;
            } else ctx.lineTo(pp.x, pp.y);
          });
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(59,78,216,0.1)';
        ctx.fill();
        geos.forEach((g) => g && polyline(fullGeodesic(g), 'rgba(59,78,216,0.22)', 1));
        geos.forEach((g, i) => g && polyline(sampleSegment(g, edges[i][0], edges[i][1]), '#3b4ed8', 2.4));

        const vertices = [A, B, C];
        const next = [B, C, A];
        const prev = [C, A, B];
        const angles = vertices.map((P, i) => {
          const g1 = geodesic(P, next[i]);
          const g2 = geodesic(P, prev[i]);
          if (!g1 || !g2) return 0;
          const t1 = sampleSegment(g1, P, next[i], 40);
          const t2 = sampleSegment(g2, P, prev[i], 40);
          const d1 = sub(t1[1], t1[0]);
          const d2 = sub(t2[1], t2[0]);
          const a1 = Math.atan2(d1.y, d1.x);
          const a2 = Math.atan2(d2.y, d2.x);
          let ang = Math.abs(a1 - a2);
          if (ang > Math.PI) ang = 2 * Math.PI - ang;
          return (ang * 180) / Math.PI;
        });
        const lengths = edges.map(([p, q]) => hyperbolicDistance(p, q));
        setStats((s) => ({ ...s, angles, sum: angles.reduce((a, b) => a + b, 0), lengths }));
        drawPoint(A, 'A');
        drawPoint(B, 'B');
        drawPoint(C, 'C');
        ctx.fillStyle = '#5c6672';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Drag the vertices — the arcs stay orthogonal to the boundary', 12, ch - 12);
      } else {
        const { P, Q, R } = pts;
        const L = geodesic(P, Q);
        if (L) {
          const ends = boundaryPoints(L);
          polyline(fullGeodesic(L), '#1b2430', 2.6);
          let disjoint = 0;
          let total = 0;
          if (ends) {
            for (let i = 0; i < 160; i++) {
              const ang = (i / 160) * Math.PI * 2;
              const B = v(Math.cos(ang), Math.sin(ang));
              const g = geodesic(R, B);
              if (!g) continue;
              total++;
              if (!geodesicsMeet(L, g)) {
                disjoint++;
                polyline(fullGeodesic(g), 'rgba(59,78,216,0.18)', 1);
              }
            }
            ends.forEach((E) => {
              const lim = geodesic(R, E);
              if (lim) polyline(fullGeodesic(lim), '#c4622d', 2);
            });
          }
          setStats((s) => ({ ...s, disjoint, total }));
        }
        drawPoint(P, 'P', '#1b2430');
        drawPoint(Q, 'Q', '#1b2430');
        drawPoint(R, 'R', '#c4622d');
        ctx.fillStyle = '#5c6672';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Blue: geodesics through R that never meet line PQ · orange: limiting parallels', 12, ch - 12);
      }
    };

    const pointerPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onDown = (e: PointerEvent) => {
      const pos = pointerPos(e);
      const names = modeRef.current === 'triangle' ? ['A', 'B', 'C'] : ['P', 'Q', 'R'];
      const pts = pointsRef.current as Record<string, Vec>;
      for (const name of names) {
        const pp = toPx(pts[name]);
        if (Math.hypot(pp.x - pos.x, pp.y - pos.y) < 18) {
          dragging = name;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
          return;
        }
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const pos = pointerPos(e);
      let m = toMath(pos.x, pos.y);
      const n = norm(m);
      if (n > 0.96) m = v((m.x / n) * 0.96, (m.y / n) * 0.96);
      (pointsRef.current as Record<string, Vec>)[dragging] = m;
      draw();
    };
    const onUp = () => {
      dragging = null;
    };
    const onRedraw = () => draw();
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('scene-redraw', onRedraw);
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    draw();
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('scene-redraw', onRedraw);
      ro.disconnect();
    };
  }, []);

  return (
    <LessonLayout
      trackId="hyperbolic"
      title="The Poincaré disk"
      tagline="The whole hyperbolic plane inside a unit circle. Straight lines become arcs orthogonal to the boundary, distances blow up near the edge — and Euclid's fifth postulate fails in the most visual way possible."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <Segmented
                options={[
                  { value: 'triangle', label: 'Triangle angle sum' },
                  { value: 'parallels', label: 'Parallel postulate' },
                ]}
                value={mode}
                onChange={updateMode}
              />
              {mode === 'triangle' ? (
                <>
                  <div className="grid grid-cols-4 gap-3">
                    <Stat label="α at A" value={`${stats.angles[0].toFixed(1)}°`} />
                    <Stat label="β at B" value={`${stats.angles[1].toFixed(1)}°`} />
                    <Stat label="γ at C" value={`${stats.angles[2].toFixed(1)}°`} />
                    <Stat label="Angle sum" value={`${stats.sum.toFixed(1)}°`} tone="accent" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Stat label="Defect 180° − Σ" value={`${(180 - stats.sum).toFixed(1)}°`} tone="rust" />
                    <Stat label="Side AB (hyperbolic)" value={stats.lengths[0].toFixed(3)} />
                    <Stat label="Side BC (hyperbolic)" value={stats.lengths[1].toFixed(3)} />
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <Stat label="Geodesics through R" value={`${stats.total} sampled`} />
                  <Stat label="Never meeting PQ" value={`${stats.disjoint}`} tone="accent" />
                  <Stat label="Euclid's 5th" value="Fails" tone="rust" />
                </div>
              )}
            </div>
          }
        >
          <canvas ref={canvasRef} className="block h-[460px] w-full touch-none bg-white" />
        </VizPanel>
      }
      theory={
        <>
          <p>
            The disk <TeX>{'\\{|z| < 1\\}'}</TeX> carries the hyperbolic metric{' '}
            <TeX block>{'ds = \\frac{2\\,|dz|}{1 - |z|^2}'}</TeX>
            Geodesics are diameters and circular arcs meeting the boundary at right angles. The
            boundary itself is <strong>at infinity</strong>: hyperbolic distance to it is infinite,
            even though the picture is finite.
          </p>
          <h3>Triangles lose their 180°</h3>
          <p>
            Hyperbolic distance between two points is{' '}
            <TeX block>{'d(p,q) = \\operatorname{arcosh}\\left(1 + \\frac{2|p-q|^2}{(1-|p|^2)(1-|q|^2)}\\right)'}</TeX>
            Angles are measured Euclidean-style between tangent arcs, and every geodesic triangle
            has angle sum <strong>strictly less than 180°</strong>. The defect equals the triangle's
            area (in curvature −1 units): small triangles look Euclidean, large ones collapse
            toward 0°.
          </p>
          <h3>Parallels multiply</h3>
          <p>
            Given a line L and a point R off it, exactly <strong>two limiting parallels</strong>
            (orange) meet L at its ideal endpoints on the boundary. Between them lies an entire fan
            of <strong>ultraparallels</strong> (blue) that never meet L at all — the parallel
            postulate is not just false, it fails with infinite room to spare.
          </p>
        </>
      }
      prompts={[
        'Shrink the triangle toward the center: the angle sum approaches 180°. Small hyperbolic triangles are nearly Euclidean.',
        'Spread A, B, C close to the boundary. The angles collapse toward 0° and the defect approaches 180° — the largest possible area is π.',
        'In parallels mode, drag R almost onto PQ: the fan of non-intersecting geodesics pinches shut. Drag it far away: the fan opens wide.',
        'Watch the side lengths as you drag a vertex toward the edge: Euclidean distances stay small while hyperbolic lengths explode.',
      ]}
    />
  );
}
