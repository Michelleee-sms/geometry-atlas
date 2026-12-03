import { useEffect, useRef } from 'react';

export type ConstructionStep = 'sphere' | 'disk' | 'mobius';

const ink = '#1b2430';
const soft = '#8a93a3';
const blue = '#3b4ed8';
const rust = '#c4622d';

export default function ProjectivePlaneModel({
  step,
  angle,
  t,
}: {
  step: ConstructionStep;
  angle: number;
  t: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const title = (text: string) => {
        ctx.fillStyle = ink;
        ctx.font = '13px "IBM Plex Mono", monospace';
        ctx.fillText(text, 24, 30);
      };
      const caption = (text: string) => {
        ctx.fillStyle = soft;
        ctx.font = '12px "IBM Plex Mono", monospace';
        const lines: string[] = [];
        let line = '';
        for (const word of text.split(' ')) {
          const candidate = line ? `${line} ${word}` : word;
          if (line && ctx.measureText(candidate).width > cw - 48) {
            lines.push(line);
            line = word;
          } else {
            line = candidate;
          }
        }
        lines.push(line);
        lines.forEach((textLine, index) => {
          ctx.fillText(textLine, 24, ch - 16 - (lines.length - 1 - index) * 16);
        });
      };
      const point = (x: number, y: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      };
      const label = (text: string, x: number, y: number, color = ink) => {
        ctx.fillStyle = color;
        ctx.font = '13px "IBM Plex Mono", monospace';
        ctx.fillText(text, x, y);
      };
      const dashed = (a: [number, number], b: [number, number], color = soft) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      const cx = cw / 2;
      const cy = ch / 2 + 4;
      const radius = Math.min(cw * 0.27, ch * 0.31);
      const theta = angle * Math.PI / 180;

      if (step === 'sphere') {
        title('1 · Sphere: x and −x become one point');
        ctx.fillStyle = '#f8f7f3';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = soft;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        label('equator', cx + radius * 0.58, cy + radius * 0.34, soft);

        const x = cx + radius * Math.cos(theta);
        const y = cy - radius * Math.sin(theta) * 0.82;
        const oppositeX = 2 * cx - x;
        const oppositeY = 2 * cy - y;
        dashed([x, y], [oppositeX, oppositeY]);
        point(cx, cy, soft);
        point(x, y, rust);
        point(oppositeX, oppositeY, rust);
        label('x', x + 11, y - 10, rust);
        label('−x', oppositeX - 28, oppositeY + 22, rust);
        label('origin', cx + 9, cy + 18, soft);
        label('one line through 0', cx - 72, cy - radius - 18, blue);
        caption('RP² = S² / (x ∼ −x)  ·  each antipodal pair is one projective point');
      } else if (step === 'disk') {
        title('2 · Disk: glue opposite boundary points');
        ctx.fillStyle = '#f8f7f3';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const x = cx + radius * Math.cos(theta);
        const y = cy - radius * Math.sin(theta);
        const oppositeX = 2 * cx - x;
        const oppositeY = 2 * cy - y;
        dashed([x, y], [oppositeX, oppositeY]);
        point(x, y, rust);
        point(oppositeX, oppositeY, rust);
        label('u', x + 11, y - 10, rust);
        label('−u', oppositeX - 28, oppositeY + 22, rust);
        label('same boundary point', cx + 10, cy + radius * 0.42, rust);

        const px = cx - radius * 0.32;
        const py = cy - radius * 0.18;
        point(px, py, blue);
        label('[x:y:1]', px + 11, py - 10, blue);
        label('affine interior', px - 22, py + 28, soft);
        label('∂D² = ℓ∞', cx + radius * 0.45, cy - radius - 16, rust);
        caption('Choose the upper hemisphere: its interior is unique; its equator is still glued.');
      } else {
        title('3 · Rectangle: glue vertical edges in reverse');
        const left = cw * 0.19;
        const right = cw * 0.81;
        const top = ch * 0.18;
        const bottom = ch * 0.77;
        const width = right - left;
        const height = bottom - top;
        const middle = (top + bottom) / 2;

        ctx.fillStyle = '#f8f7f3';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.7;
        ctx.fillRect(left, top, width, height);
        ctx.strokeRect(left, top, width, height);
        dashed([left, middle], [right, middle], rust);
        label('t = 0  ·  ℓ∞', cx - 50, middle - 11, rust);
        label('t = 1', left + 8, top - 10, soft);
        label('t = −1', left + 8, bottom + 22, soft);
        label('0', left - 4, bottom + 40, soft);
        label('π', right - 4, bottom + 40, soft);

        const leftY = middle - t * height / 2;
        const rightY = middle + t * height / 2;
        dashed([left, leftY], [right, rightY], blue);
        point(left, leftY, blue);
        point(right, rightY, blue);
        label('(0,t)', left - 60, leftY + 5, blue);
        label('(π,−t)', right + 12, rightY + 5, blue);

        const arrow = (x: number, y: number, direction: number) => {
          const end = y + direction * 30;
          ctx.strokeStyle = rust;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, end);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, end);
          ctx.lineTo(x - 5, end - direction * 8);
          ctx.moveTo(x, end);
          ctx.lineTo(x + 5, end - direction * 8);
          ctx.stroke();
        };
        arrow(left, middle - 48, 1);
        arrow(right, middle + 48, -1);
        label('reversed arrows = half-twist', cx - 102, top - 30, rust);
        caption('Möbius band + disk D² glued along the unit circle = RP² (a crosscap).');
      }
    };

    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    draw();
    return () => ro.disconnect();
  }, [step, angle, t]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-[480px] w-full bg-white"
      role="img"
      aria-label={step === 'sphere'
        ? 'A sphere with antipodal points x and minus x identified'
        : step === 'disk'
          ? 'A disk with opposite boundary points identified as the line at infinity'
          : 'A rectangle with vertical edges glued in reverse to make a Möbius band'}
    />
  );
}
