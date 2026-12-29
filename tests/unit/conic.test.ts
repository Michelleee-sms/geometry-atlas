import { describe, expect, it } from 'vitest';
import {
  classifyCentralConic,
  classifyConeSection,
  diagonalizeSymmetric2,
  hyperbolaParameterLimit,
  rotateCentralConic,
} from '../../src/lib/conic';

describe('symmetric 2×2 diagonalization', () => {
  it('matches the worked matrix with eigenvalues 4 and 2', () => {
    const result = diagonalizeSymmetric2(3, 1, 3);
    expect(result.lambda1).toBeCloseTo(4);
    expect(result.lambda2).toBeCloseTo(2);
    expect(result.theta).toBeCloseTo(Math.PI / 4);
  });

  it('eliminates the cross term and preserves trace and determinant', () => {
    const original = { a: 2, b: 0.8, c: 1 };
    const { theta, lambda1, lambda2 } = diagonalizeSymmetric2(original.a, original.b, original.c);
    const rotated = rotateCentralConic(original, theta);
    expect(rotated.b).toBeCloseTo(0);
    expect(rotated.a).toBeCloseTo(lambda1);
    expect(rotated.c).toBeCloseTo(lambda2);
    expect(rotated.a + rotated.c).toBeCloseTo(original.a + original.c);
    expect(rotated.a * rotated.c - rotated.b ** 2).toBeCloseTo(original.a * original.c - original.b ** 2);
  });

  it('also diagonalizes after a quarter-turn of the principal axes', () => {
    const original = { a: 1.4, b: -0.65, c: 0.2 };
    const { theta } = diagonalizeSymmetric2(original.a, original.b, original.c);
    expect(rotateCentralConic(original, theta + Math.PI / 2).b).toBeCloseTo(0);
  });
});

describe('central conic classification', () => {
  it.each([
    [4, 2, 'ellipse'],
    [2, -1, 'hyperbola'],
    [0, 3, 'parallel-lines'],
    [2, 0, 'parallel-lines'],
    [-1, -2, 'empty'],
    [0, -2, 'empty'],
    [0, 0, 'empty'],
  ] as const)('classifies λ₁=%s and λ₂=%s as %s', (lambda1, lambda2, kind) => {
    expect(classifyCentralConic(lambda1, lambda2)).toBe(kind);
  });
});

describe('cone sections', () => {
  it.each([
    [0, 'Ellipse'],
    [0.995, 'Ellipse'],
    [-0.995, 'Ellipse'],
    [1, 'Parabola'],
    [-1, 'Parabola'],
    [1.005, 'Hyperbola'],
    [-2.5, 'Hyperbola'],
  ] as const)('classifies slope m=%s as %s', (m, type) => {
    expect(classifyConeSection(m)).toBe(type);
  });
});

describe('hyperbola sampling', () => {
  it.each([[3, -2], [0.05, -2], [3, -0.05], [1, -1]])('reaches past the visible extent for λ=(%s, %s)', (l1, l2) => {
    const t = hyperbolaParameterLimit(l1, l2, 8);
    const reach = Math.hypot(Math.cosh(t) / Math.sqrt(Math.abs(l1)), Math.sinh(t) / Math.sqrt(Math.abs(l2)));
    expect(reach).toBeGreaterThanOrEqual(8);
  });
});
