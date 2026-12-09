import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import VideoGuide from '../components/VideoGuide';
import TeX from '../components/TeX';
import { VIDEO_GUIDES } from '../data/videoGuides';
import { Segmented, Stat, VizPanel } from '../components/controls';

type Vec = { x: number; y: number };
type Mode = 'point' | 'parallel';

const v = (x: number, y: number): Vec => ({ x, y });
const sub = (a: Vec, b: Vec) => v(a.x - b.x, a.y - b.y);
const cross2 = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;

function lineIntersect(p: Vec, r: Vec, q: Vec, s: Vec): Vec | null {
  const den = cross2(r, s);
  if (Math.abs(den) < 1e-9) return null;
  const t = cross2(sub(q, p), s) / den;
  return v(p.x + t * r.x, p.y + t * r.y);
}

function crossRatio(a: number, b: number, c: number, d: number): number {
  return ((c - a) * (d - b)) / ((c - b) * (d - a));
}

const INITIAL = {
  A: v(-4.5, 0),
  B: v(-1.5, 0),
  C: v(1, 0),
  D: v(4, 0),
  S: v(0.5, 3.6),
  U: v(-6, -2.6),
  V: v(6, -3.4),
};

export default function CrossRatio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef({ ...INITIAL });
  const modeRef = useRef<Mode>('point');
  const [mode, setMode] = useState<Mode>('point');
  const [readout, setReadout] = useState({ cr1: NaN, cr2: NaN, valid: true });

  const updateMode = (m: Mode) => {
    setMode(m);
    modeRef.current = m;
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let scale = 40;
    let cw = 0;
    let ch = 0;
    let dragging: string | null = null;

    const toPx = (p: Vec) => ({ x: cw / 2 + p.x * scale, y: ch / 2 - p.y * scale });
    const toMath = (p: Vec) => v((p.x - cw / 2) / scale, (ch / 2 - p.y) / scale);

    const project = (P: Vec): Vec | null => {
      const s = sceneRef.current;
      if (modeRef.current === 'point') {
        return lineIntersect(s.S, sub(P, s.S), s.U, sub(s.V, s.U));
      }
      return lineIntersect(P, v(0.45, 1), s.U, sub(s.V, s.U));
    };

    const compute = () => {
      const s = sceneRef.current;
      const projected = [s.A, s.B, s.C, s.D].map(project);
      const dir = sub(s.V, s.U);
      const len2 = dot(dir, dir);
      const cr1 = crossRatio(s.A.x, s.B.x, s.C.x, s.D.x);
      let cr2 = NaN;
      if (projected.every((p) => p !== null)) {
        const ts = projected.map((p) => dot(sub(p!, s.U), dir) / len2);
        cr2 = crossRatio(ts[0], ts[1], ts[2], ts[3]);
      }
      setReadout({ cr1, cr2, valid: Number.isFinite(cr1) && Number.isFinite(cr2) });
      return projected;
    };

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      scale = cw / 17;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const s = sceneRef.current;
      const projected = compute();

      ctx.strokeStyle = 'rgba(27,36,48,0.05)';
      ctx.lineWidth = 1;
      for (let gx = -8; gx <= 8; gx++) {
        const p = toPx(v(gx, 0));
        ctx.beginPath();
        ctx.moveTo(p.x, 0);
        ctx.lineTo(p.x, ch);
        ctx.stroke();
      }

      const line = (p: Vec, q: Vec, color: string, width = 1.5) => {
        const pp = toPx(p);
        const qq = toPx(q);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(pp.x, pp.y);
        ctx.lineTo(qq.x, qq.y);
        ctx.stroke();
      };
      const point = (p: Vec, color: string, r = 5, hollow = false) => {
        const pp = toPx(p);
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, r, 0, Math.PI * 2);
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
      const label = (text: string, p: Vec, dx: number, dy: number, color = '#1b2430') => {
        const pp = toPx(p);
        ctx.fillStyle = color;
        ctx.font = '12px "IBM Plex Mono", monospace';
        ctx.fillText(text, pp.x + dx, pp.y + dy);
      };

      const dir2 = sub(s.V, s.U);
      const len = Math.hypot(dir2.x, dir2.y);
      const unit = v(dir2.x / len, dir2.y / len);
      line(v(s.U.x - unit.x * 30, s.U.y - unit.y * 30), v(s.U.x + unit.x * 30, s.U.y + unit.y * 30), '#1b2430');
      line(v(-12, 0), v(12, 0), '#1b2430');

      const originals = [s.A, s.B, s.C, s.D];
      originals.forEach((P, i) => {
        const Q = projected[i];
        if (modeRef.current === 'point') {
          const dir = sub(P, s.S);
          const l = Math.hypot(dir.x, dir.y);
          const u = v(dir.x / l, dir.y / l);
          line(s.S, Q ?? v(s.S.x + u.x * 40, s.S.y + u.y * 40), 'rgba(59,78,216,0.3)', 1);
        } else {
          const u = v(0.45, 1);
          const l = Math.hypot(u.x, u.y);
          const n = v(u.x / l, u.y / l);
          line(v(P.x - n.x * 12, P.y - n.y * 12), Q ?? v(P.x + n.x * 12, P.y + n.y * 12), 'rgba(59,78,216,0.3)', 1);
        }
      });

      ['A', 'B', 'C', 'D'].forEach((name, i) => {
        point(originals[i], '#1b2430');
        label(name, originals[i], -4, 22);
        const Q = projected[i];
        if (Q && Math.hypot(Q.x, Q.y) < 40) {
          point(Q, '#3b4ed8');
          label(`${name}′`, Q, -6, -12, '#3b4ed8');
        }
      });
      if (modeRef.current === 'point') {
        point(s.S, '#c4622d', 6);
        label('S', s.S, 10, -10, '#c4622d');
      }
      point(s.U, '#8a93a3', 5, true);
      point(s.V, '#8a93a3', 5, true);

      ctx.fillStyle = '#8a93a3';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(
        modeRef.current === 'point'
          ? 'Drag A B C D along the line · drag center S · hollow points tilt line 2'
          : 'Parallel projection: the center S has gone to infinity',
        12,
        ch - 12,
      );
    };

    const pointerPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return v(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onDown = (e: PointerEvent) => {
      const pos = pointerPos(e);
      const s = sceneRef.current;
      const handles: [string, Vec][] = [
        ['A', s.A],
        ['B', s.B],
        ['C', s.C],
        ['D', s.D],
        ['U', s.U],
        ['V', s.V],
      ];
      if (modeRef.current === 'point') handles.push(['S', s.S]);
      for (const [name, p] of handles) {
        const pp = toPx(p);
        if (Math.hypot(pp.x - pos.x, pp.y - pos.y) < 16) {
          dragging = name;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
          return;
        }
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const m = toMath(pointerPos(e));
      const s = sceneRef.current as Record<string, Vec>;
      if (['A', 'B', 'C', 'D'].includes(dragging)) {
        s[dragging] = v(Math.max(-8, Math.min(8, m.x)), 0);
      } else {
        s[dragging] = v(Math.max(-8.5, Math.min(8.5, m.x)), Math.max(-5.5, Math.min(5.5, m.y)));
      }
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

  const presetHarmonic = () => {
    const s = sceneRef.current;
    s.A = v(0, 0);
    s.B = v(3, 0);
    s.C = v(1, 0);
    s.D = v(-3, 0);
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };
  const presetReset = () => {
    sceneRef.current = { ...INITIAL };
    canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  };

  return (
    <LessonLayout
      trackId="projective"
      lessonId="cross-ratio"
      title="The cross-ratio"
      tagline="Project four points from a center S onto another line. Distances change, ratios of distances change — but one combination of four points survives every projection: the cross-ratio."
      viz={
        <>
          <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  options={[
                    { value: 'point', label: 'Projection from S' },
                    { value: 'parallel', label: 'Parallel (S at ∞)' },
                  ]}
                  value={mode}
                  onChange={updateMode}
                />
                <button onClick={presetHarmonic} className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-soft transition hover:border-accent/50 hover:text-ink">
                  Harmonic preset
                </button>
                <button onClick={presetReset} className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-soft transition hover:border-accent/50 hover:text-ink">
                  Reset
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="(A,B;C,D) on line 1" value={Number.isFinite(readout.cr1) ? readout.cr1.toFixed(6) : '—'} />
                <Stat label="(A′,B′;C′,D′) on line 2" value={Number.isFinite(readout.cr2) ? readout.cr2.toFixed(6) : '—'} tone="accent" />
                <Stat label="Difference" value={readout.valid ? Math.abs(readout.cr1 - readout.cr2).toExponential(1) : '—'} tone="rust" />
              </div>
            </div>
          }
        >
            <canvas ref={canvasRef} className="block h-[440px] w-full touch-none bg-white" />
          </VizPanel>
          <VideoGuide guide={VIDEO_GUIDES['cross-ratio']} />
        </>
      }
      theory={
        <>
          <p>
            For four collinear points, the <strong>cross-ratio</strong> is the directed quantity{' '}
            <TeX block>{'(A,B;C,D) = \\frac{AC \\cdot BD}{BC \\cdot AD}'}</TeX>
            A <strong>perspectivity</strong> — projection from a point S onto another line — is the
            simplest projective map. It preserves neither lengths nor simple ratios, yet the two
            cross-ratios in the readout agree to machine precision.
          </p>
          <h3>Why it matters</h3>
          <p>
            The invariance under perspectivities extends to all <strong>projective
            transformations</strong>; in fact the projective maps of a line are exactly the
            bijections preserving cross-ratios. This makes the cross-ratio the fundamental
            numerical invariant of projective geometry — the role distance plays in Euclidean
            geometry.
          </p>
          <h3>Harmonic and affine special cases</h3>
          <p>
            When <TeX>{'(A,B;C,D) = -1'}</TeX>, the four points form a <strong>harmonic
            range</strong>: C and D divide AB internally and externally in the same ratio. Send D
            to infinity and the cross-ratio degenerates to the simple ratio{' '}
            <TeX>{'AC/BC'}</TeX> — the familiar affine invariant. Parallel projection
            is just projection from an infinitely distant S.
          </p>
        </>
      }
      prompts={[
        'Hit the harmonic preset: the cross-ratio is −1. Now drag S anywhere and tilt line 2 — the value never leaves −1.',
        'Drag D far to the right. The cross-ratio approaches AC/BC: at infinity, projective invariants become affine ones.',
        'Switch to parallel projection. The rays never meet in the picture, yet the invariant still holds — the center simply lives on the line at infinity.',
        'Try to make the readout break: put S on line 1, or make line 2 parallel to a ray. Which configurations are genuinely degenerate?',
      ]}
    />
  );
}
