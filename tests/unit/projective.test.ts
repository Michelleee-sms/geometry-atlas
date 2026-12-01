import { describe, expect, it } from 'vitest';
import {
  affineTypeFromIntersections,
  cross3,
  intersectProjectiveLines,
  normalizeHomogeneous,
  parallelLinesAtInfinity,
} from '../../src/lib/projective';

describe('homogeneous coordinates', () => {
  it('uses one representative for all nonzero scalings', () => {
    expect(normalizeHomogeneous([2.8, 2, 2])).toEqual([1.4, 1, 1]);
    expect(normalizeHomogeneous([0, 0, 0])).toEqual([0, 0, 0]);
  });

  it('computes a three-dimensional cross product', () => {
    expect(cross3([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
  });

  it('intersects the coordinate axes at the affine origin', () => {
    expect(intersectProjectiveLines([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
  });

  it('intersects two ordinary lines without solving a 2×2 system separately', () => {
    const point = intersectProjectiveLines([1, 0, -1], [0, 1, -2]);
    expect(point[0]).toBeCloseTo(1);
    expect(point[1]).toBeCloseTo(2);
    expect(point[2]).toBe(1);
  });

  it('is unchanged when a line equation is scaled', () => {
    expect(intersectProjectiveLines([2, 0, -2], [0, 1, -2])).toEqual(
      intersectProjectiveLines([1, 0, -1], [0, 1, -2]),
    );
  });
});

describe('parallel lines and affine conic views', () => {
  it('gives parallel lines their common direction at infinity', () => {
    const angle = Math.atan(0.5);
    const point = parallelLinesAtInfinity(angle, -0.8, 1.4);
    expect(point[0]).toBeCloseTo(1);
    expect(point[1]).toBeCloseTo(0.5);
    expect(point[2]).toBe(0);
  });

  it('handles vertical parallel lines without a slope division', () => {
    expect(parallelLinesAtInfinity(Math.PI / 2, -1, 1)).toEqual([0, 1, 0]);
  });

  it('does not move the infinite point when only the offset changes', () => {
    const before = parallelLinesAtInfinity(0.3, -2, -1);
    const after = parallelLinesAtInfinity(0.3, 4, 7);
    expect(after[0]).toBeCloseTo(before[0]);
    expect(after[1]).toBeCloseTo(before[1]);
    expect(after[2]).toBe(before[2]);
  });

  it('maps intersection multiplicity to affine type', () => {
    expect(affineTypeFromIntersections(0)).toBe('ellipse');
    expect(affineTypeFromIntersections(1)).toBe('parabola');
    expect(affineTypeFromIntersections(2)).toBe('hyperbola');
  });
});
