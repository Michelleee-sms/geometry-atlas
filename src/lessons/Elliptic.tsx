import { useEffect, useRef, useState } from 'react';
import LessonLayout from '../components/LessonLayout';
import TeX from '../components/TeX';
import { Segmented, Slider, Stat, VizPanel } from '../components/controls';

type CurvePoint = { x: number; sign: 1 | -1 };
type Mode = 'sum' | 'double';

const PRESETS = [
  { id: 'smooth', label: 'Smooth', a: -1, b: 1 },
  { id: 'node', label: 'Node', a: -3, b: 2 },
  { id: 'cusp', label: 'Cusp', a: 0, b: 0 },
  { id: 'two', label: 'Two parts', a: -4, b: 0 },
] as const;

export default function Elliptic() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    a: -1,
    b: 1,
    mode: 'sum' as Mode,
    P: { x: -1.2, sign: 1 } as CurvePoint,
    Q: { x: 0.8, sign: 1 } as CurvePoint,
  });
  const [params, setParams] = useState({ a: -1, b: 1 });
  const [mode, setMode] = useState<Mode>('sum');
  const [readout, setReadout] = useState({ disc: 0, singular: false, sumText: '', coords: '' });

  const redraw = () => canvasRef.current?.dispatchEvent(new Event('scene-redraw'));
  const updateMode = (m: Mode) => {
    setMode(m);
    stateRef.current.mode = m;
    redraw();
  };
  const updateParam = (key: 'a' | 'b', value: number) => {
    setParams((p) => ({ ...p, [key]: value }));
    stateRef.current[key] = value;
    redraw();
  };
  const applyPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id)!;
    setParams({ a: preset.a, b: preset.b });
    stateRef.current.a = preset.a;
    stateRef.current.b = preset.b;
    redraw();
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let cw = 0;
    let ch = 0;
    let scale = 50;
    let dragging: 'P' | 'Q' | null = null;

    const f = (x: number) => {
      const s = stateRef.current;
      return x * x * x + s.a * x + s.b;
    };
    const yOf = (p: CurvePoint): number | null => {
      const val = f(p.x);
      return val < 0 ? null : p.sign * Math.sqrt(val);
    };
    const toPx = (x: number, y: number) => ({ x: cw / 2 + x * scale, y: ch / 2 - y * scale });
    const toMath = (px: number, py: number) => ({ x: (px - cw / 2) / scale, y: (ch / 2 - py) / scale });

    const nearestValidX = (x: number): number => {
      if (f(x) >= 0) return x;
      for (let step = 1; step <= 200; step++) {
        if (f(x + step * 0.01) >= 0) return x + step * 0.01;
        if (f(x - step * 0.01) >= 0) return x - step * 0.01;
      }
      return x;
    };

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      scale = cw / 9;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const s = stateRef.current;

      const xMin = -cw / 2 / scale;
      const xMax = cw / 2 / scale;
      const yMax = ch / 2 / scale;

      ctx.strokeStyle = 'rgba(27,36,48,0.06)';
      ctx.lineWidth = 1;
      for (let gx = Math.ceil(xMin); gx <= xMax; gx++) {
        const p = toPx(gx, 0);
        ctx.beginPath();
        ctx.moveTo(p.x, 0);
        ctx.lineTo(p.x, ch);
        ctx.stroke();
      }
      for (let gy = Math.ceil(-yMax); gy <= yMax; gy++) {
        const p = toPx(0, gy);
        ctx.beginPath();
        ctx.moveTo(0, p.y);
        ctx.lineTo(cw, p.y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(27,36,48,0.35)';
      const origin = toPx(0, 0);
      ctx.beginPath();
      ctx.moveTo(0, origin.y);
      ctx.lineTo(cw, origin.y);
      ctx.moveTo(origin.x, 0);
      ctx.lineTo(origin.x, ch);
      ctx.stroke();

      const drawBranch = (sign: 1 | -1) => {
        ctx.strokeStyle = '#1b2430';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        let pen = false;
        for (let px = 0; px <= cw; px++) {
          const x = xMin + (px / cw) * (xMax - xMin);
          const val = f(x);
          if (val < 0) {
            pen = false;
            continue;
          }
          const p = toPx(x, sign * Math.sqrt(val));
          if (!pen) {
            ctx.moveTo(p.x, p.y);
            pen = true;
          } else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      };
      drawBranch(1);
      drawBranch(-1);

      const P = s.P;
      const Q = s.Q;
      const yP = yOf(P);
      const yQ = yOf(Q);
      const disc = 4 * s.a ** 3 + 27 * s.b ** 2;
      const singular = Math.abs(disc) < 1e-9;
      let sumText = '';
      let coords = '';

      if (yP !== null && (s.mode === 'double' || yQ !== null)) {
        const doubling = s.mode === 'double';
        const xP = P.x;
        const xQ = doubling ? P.x : Q.x;
        const yQv = doubling ? yP : (yQ as number);
        let m: number | null = null;
        let vertical = false;
        if (doubling || (Math.abs(xP - xQ) < 1e-9 && Math.abs(yP - yQv) < 1e-9)) {
          if (Math.abs(yP) < 1e-9) vertical = true;
          else m = (3 * xP * xP + s.a) / (2 * yP);
        } else if (Math.abs(xP - xQ) < 1e-9) {
          vertical = true;
        } else {
          m = (yQv - yP) / (xQ - xP);
        }

        const linePx = (x1: number, y1: number, x2: number, y2: number, color: string, dash: number[] = []) => {
          const p1 = toPx(x1, y1);
          const p2 = toPx(x2, y2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.setLineDash(dash);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        };
        const dot = (x: number, y: number, color: string, r = 6, hollow = false) => {
          const p = toPx(x, y);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          if (hollow) {
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.2;
            ctx.stroke();
          } else {
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        };
        const tag = (text: string, x: number, y: number, color: string) => {
          const p = toPx(x, y);
          ctx.fillStyle = color;
          ctx.font = '13px "IBM Plex Mono", monospace';
          ctx.fillText(text, p.x + 10, p.y - 10);
        };

        if (vertical) {
          linePx(xP, -yMax, xP, yMax, '#c4622d', [5, 4]);
          sumText = doubling ? '2P = O' : 'P + Q = O';
          coords = 'Point at infinity (vertical line)';
        } else if (m !== null) {
          const yAt = (x: number) => yP + m * (x - xP);
          linePx(xMin, yAt(xMin), xMax, yAt(xMax), 'rgba(196,98,45,0.55)');
          const xR = m * m - xP - xQ;
          const yR = yAt(xR);
          if (Math.abs(xR) < 100) {
            linePx(xR, yR, xR, -yR, '#c4622d', [5, 4]);
            dot(xR, yR, '#c4622d', 5, true);
            tag('R', xR, yR, '#c4622d');
            dot(xR, -yR, '#3b4ed8', 7);
            tag(doubling ? '2P' : 'P+Q', xR, -yR, '#3b4ed8');
            sumText = `${doubling ? '2P' : 'P + Q'} = (${xR.toFixed(3)}, ${(-yR).toFixed(3)})`;
            coords = `Chord slope m = ${m.toFixed(3)} · x_R = m² − x_P − x_Q`;
          }
        }
        dot(xP, yP, '#1b2430');
        tag('P', xP, yP, '#1b2430');
        if (!doubling && yQ !== null) {
          dot(Q.x, yQ, '#1b2430');
          tag('Q', Q.x, yQ, '#1b2430');
        }
      }

      setReadout({ disc, singular, sumText, coords });
      ctx.fillStyle = '#8a93a3';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(
        s.mode === 'double'
          ? 'Drag P along the curve (up/down across the axis flips branch) · tangent construction'
          : 'Drag P and Q along the curve · chord through P, Q meets R; reflect for P+Q',
        12,
        ch - 12,
      );
    };

    const pointerPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onDown = (e: PointerEvent) => {
      const pos = pointerPos(e);
      const s = stateRef.current;
      const names: ('P' | 'Q')[] = s.mode === 'double' ? ['P'] : ['P', 'Q'];
      for (const name of names) {
        const y = yOf(s[name]);
        if (y === null) continue;
        const pp = toPx(s[name].x, y);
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
      const m = toMath(pos.x, pos.y);
      const s = stateRef.current;
      const x = nearestValidX(m.x);
      s[dragging] = { x, sign: m.y >= 0 ? 1 : -1 };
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
      trackId="algebraic"
      title="Elliptic curves & the group law"
      tagline="The cubic y² = x³ + ax + b is where algebra becomes geometry: secant lines through two points define their sum, tangents define doubling, and a single discriminant controls nodes, cusps and smoothness."
      viz={
        <VizPanel
          controls={
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Slider label="a" value={params.a} min={-5} max={3} step={0.05} onChange={(v) => updateParam('a', v)} format={(v) => v.toFixed(2)} />
                <Slider label="b" value={params.b} min={-4} max={4} step={0.05} onChange={(v) => updateParam('b', v)} format={(v) => v.toFixed(2)} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  options={PRESETS.map((p) => ({ value: p.id as string, label: p.label }))}
                  value=""
                  onChange={applyPreset}
                />
                <Segmented
                  options={[
                    { value: 'sum', label: 'P + Q' },
                    { value: 'double', label: 'Tangent: 2P' },
                  ]}
                  value={mode}
                  onChange={updateMode}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Δ = 4a³ + 27b²" value={readout.disc.toFixed(2)} tone={readout.singular ? 'rust' : 'ink'} />
                <Stat label="Curve" value={readout.singular ? 'Singular' : 'Nonsingular'} tone={readout.singular ? 'rust' : 'accent'} />
                <Stat label="Group law" value={readout.sumText || '—'} tone="accent" />
              </div>
              {readout.coords && <p className="font-mono text-[11px] leading-5 text-soft">{readout.coords}</p>}
            </div>
          }
        >
          <canvas ref={canvasRef} className="block h-[460px] w-full touch-none bg-white" />
        </VizPanel>
      }
      theory={
        <>
          <p>
            An <strong>elliptic curve</strong> in Weierstrass form is{' '}
            <TeX block>{'E: \\; y^2 = x^3 + ax + b'}</TeX>
            It is nonsingular exactly when the discriminant{' '}
            <TeX>{'\\Delta = 4a^3 + 27b^2 \\neq 0'}</TeX>. When{' '}
            <TeX>{'\\Delta = 0'}</TeX> the cubic acquires a <strong>node</strong> (a self-crossing,
            as at a = −3, b = 2) or a <strong>cusp</strong> (a sharp point, at a = b = 0).
          </p>
          <h3>Addition with a straightedge</h3>
          <p>
            The line through P and Q meets the cubic in a third point R — substituting the line
            gives a cubic in x whose three roots satisfy{' '}
            <TeX>{'x_P + x_Q + x_R = m^2'}</TeX>. Reflect R across the x-axis and you have defined{' '}
            <TeX block>{'P + Q = -R, \\qquad x_R = m^2 - x_P - x_Q'}</TeX>
            For 2P, take the tangent: <TeX>{'m = (3x_P^2 + a)/(2y_P)'}</TeX>. If Q = −P the chord
            is vertical and the sum is <TeX>{'\\mathcal{O}'}</TeX>, the{' '}
            <strong>point at infinity</strong> — a genuinely projective point, tying this track back
            to track 03.
          </p>
          <h3>Why mathematicians care</h3>
          <p>
            With this operation the rational points form an <strong>abelian group</strong>{' '}
            (Mordell–Weil: finitely generated). Associativity is not obvious from the picture — it
            is a theorem about cubics. The same construction powers elliptic-curve cryptography and
            sits at the heart of the proof of Fermat's Last Theorem.
          </p>
        </>
      }
      prompts={[
        'Drag Q until it is the mirror image of P: the chord turns vertical and P + Q = O. The identity element lives at infinity.',
        'Switch to the tangent mode and drag P: the tangent line is the limiting chord as Q → P. At an inflection, 3P = O.',
        'Slide a and b until Δ = 0 (or use the Node preset): the curve pinches into a self-crossing. The group law breaks down at the singular point.',
        'Use the Two parts preset: three real roots split the curve into an oval and an infinite branch. Points added on the infinite branch stay there.',
      ]}
    />
  );
}
