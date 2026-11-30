import { useEffect, useRef } from 'react';

export default function KnotHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    const N = 720;
    const base: [number, number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2;
      const r = 2 + 0.8 * Math.cos(3 * t);
      base.push([r * Math.cos(2 * t), r * Math.sin(2 * t), 0.8 * Math.sin(3 * t)]);
    }
    const render = (time: number) => {
      const size = canvas.clientWidth;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      const angle = time / 9000;
      const tilt = 0.55;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const projected = base.map(([x, y, z]) => {
        const x1 = x * ca - y * sa;
        const y1 = x * sa + y * ca;
        const y2 = y1 * ct - z * st;
        const z2 = y1 * st + z * ct;
        return { x: x1, y: y2, z: z2 };
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const scale = size / 6.6;
      const cx = size / 2;
      const cy = size / 2;
      for (let i = 0; i < N; i++) {
        const p = projected[i];
        const q = projected[i + 1];
        const depth = (p.z + 2.8) / 5.6;
        ctx.strokeStyle = `rgba(59, 78, 216, ${0.12 + 0.75 * depth})`;
        ctx.lineWidth = 0.8 + 1.7 * depth;
        ctx.beginPath();
        ctx.moveTo(cx + p.x * scale, cy + p.y * scale);
        ctx.lineTo(cx + q.x * scale, cy + q.y * scale);
        ctx.stroke();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="mx-auto aspect-square w-full max-w-[420px]" aria-hidden />;
}
