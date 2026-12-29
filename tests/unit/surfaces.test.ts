import { describe, expect, it } from 'vitest';
import { boySurfacePoint } from '../../src/lib/boy';
import { ggbNumber } from '../../src/lib/ggb';

type Vec3 = [number, number, number];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unitNormal = (U: number, V: number): Vec3 => {
  const h = 1e-5;
  const diff = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const n = cross(
    diff(boySurfacePoint(U + h, V), boySurfacePoint(U - h, V)),
    diff(boySurfacePoint(U, V + h), boySurfacePoint(U, V - h)),
  );
  const length = Math.hypot(...n);
  return [n[0] / length, n[1] / length, n[2] / length];
};
const samples = [0.2, 0.7, 1.1, 1.9, 2.6].flatMap((U) => [0, 0.4, 1.3, 2.5].map((V) => [U, V] as const));

describe('Boy surface', () => {
  it('identifies (U, V) with (−U, V + π), as a parametrization of RP² must', () => {
    for (const [U, V] of samples) {
      const p = boySurfacePoint(U, V);
      const q = boySurfacePoint(-U, V + Math.PI);
      p.forEach((value, i) => expect(q[i]).toBeCloseTo(value, 9));
    }
  });

  it('has no crease along the seam where V = 0 meets V = π', () => {
    for (const U of [0.2, 0.7, 1.1, 1.9, 2.6]) {
      const n = unitNormal(U, Math.PI);
      const m = unitNormal(-U, 0);
      expect(Math.abs(n[0] * m[0] + n[1] * m[1] + n[2] * m[2])).toBeCloseTo(1, 6);
    }
  });

  it('has three-fold rotational symmetry about the vertical axis', () => {
    const cos = Math.cos((2 * Math.PI) / 3);
    const sin = Math.sin((2 * Math.PI) / 3);
    for (const [U, V] of samples) {
      const [x, y, z] = boySurfacePoint(U, V);
      const rotated = boySurfacePoint(U, V - (2 * Math.PI) / 3);
      expect(rotated[0]).toBeCloseTo(cos * x - sin * y, 9);
      expect(rotated[1]).toBeCloseTo(sin * x + cos * y, 9);
      expect(rotated[2]).toBeCloseTo(z, 9);
    }
  });
});

describe('GeoGebra number formatting', () => {
  it('never emits scientific notation', () => {
    expect(ggbNumber(Math.cos(Math.PI / 2))).toBe('0');
    expect(ggbNumber(-Math.sin(Math.PI))).toBe('0');
    expect(ggbNumber(1e-7)).toBe('0.0000001');
    expect(ggbNumber(-1)).toBe('-1');
    expect(ggbNumber(10)).toBe('10');
    expect(Number(ggbNumber(Math.SQRT1_2))).toBeCloseTo(Math.SQRT1_2, 11);
  });
});
