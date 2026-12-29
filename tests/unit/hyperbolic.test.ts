import { describe, expect, it } from 'vitest';
import {
  applyStandardIsometry,
  classifyGeodesics,
  classifyRealMobius,
  diskDistance,
  diskToHalfPlane,
  geodesicBoundaryPoints,
  halfPlaneDistance,
  halfPlaneToDisk,
  hyperbolicCircle,
  kleinToPoincare,
  point,
  poincareGeodesic,
  poincareToKlein,
  realMobiusFixedPoints,
  sampleGeodesic,
  verticalMidpoint,
} from '../../src/lib/hyperbolic';

const expectPointClose = (actual: { x: number; y: number }, expected: { x: number; y: number }) => {
  expect(actual.x).toBeCloseTo(expected.x, 9);
  expect(actual.y).toBeCloseTo(expected.y, 9);
};

describe('Poincaré disk geodesics', () => {
  it('constructs a circle orthogonal to the ideal boundary', () => {
    const geodesic = poincareGeodesic(point(0.2, 0.1), point(-0.4, 0.3));
    expect(geodesic.kind).toBe('arc');
    if (geodesic.kind !== 'arc') return;
    expect(geodesic.center.x ** 2 + geodesic.center.y ** 2).toBeCloseTo(1 + geodesic.radius ** 2, 9);
    const endpoints = geodesicBoundaryPoints(geodesic);
    for (const endpoint of endpoints) expect(Math.hypot(endpoint.x, endpoint.y)).toBeCloseTo(1, 9);
    for (const sample of sampleGeodesic(geodesic)) expect(Math.hypot(sample.x, sample.y)).toBeLessThanOrEqual(1 + 1e-9);
  });

  it('recognizes diameters as hyperbolic lines', () => {
    expect(poincareGeodesic(point(-0.4, -0.2), point(0.6, 0.3))).toMatchObject({ kind: 'diameter' });
  });

  it('passes through both points when either one is the origin', () => {
    const q = point(-0.55, -0.2);
    for (const geodesic of [poincareGeodesic(point(0, 0), q), poincareGeodesic(q, point(0, 0))]) {
      expect(geodesic.kind).toBe('diameter');
      if (geodesic.kind !== 'diameter') return;
      expect(Math.cos(geodesic.angle) * q.y - Math.sin(geodesic.angle) * q.x).toBeCloseTo(0, 12);
    }
  });

  it('keeps limiting angles asymptotic after the range input rounds them', () => {
    const arc = { kind: 'arc', center: point(2, 0), radius: Math.sqrt(3) } as const;
    // Value reported by the browser for the 120° slider stop.
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: 2.0943951023932 })).toBe('asymptotic');
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: (59.99 * Math.PI) / 180 })).toBe('intersecting');
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: (60.01 * Math.PI) / 180 })).toBe('ultraparallel');
  });

  it('reproduces the handout’s limiting angles of 60 and 120 degrees', () => {
    const arc = { kind: 'arc', center: point(2, 0), radius: Math.sqrt(3) } as const;
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: 0 })).toBe('intersecting');
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: Math.PI / 3 })).toBe('asymptotic');
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: Math.PI / 2 })).toBe('ultraparallel');
    expect(classifyGeodesics(arc, { kind: 'diameter', angle: (2 * Math.PI) / 3 })).toBe('asymptotic');
  });
});

describe('model conversions and distance', () => {
  it('round-trips an interior point between Poincaré and Klein disks', () => {
    const original = point(0.32, -0.41);
    expectPointClose(kleinToPoincare(poincareToKlein(original)), original);
  });

  it('round-trips an interior point between the disk and upper half-plane', () => {
    const original = point(-0.25, 0.36);
    expectPointClose(halfPlaneToDisk(diskToHalfPlane(original)), original);
  });

  it('fixes ideal endpoints under the Poincaré-to-Klein map', () => {
    const endpoint = point(0.5, Math.sqrt(3) / 2);
    expectPointClose(poincareToKlein(endpoint), endpoint);
  });

  it('gives the logarithmic distance on a vertical half-plane geodesic', () => {
    expect(halfPlaneDistance(point(0, 0.5), point(0, 2))).toBeCloseTo(Math.log(4), 10);
    expect(verticalMidpoint(0.5, 2)).toBeCloseTo(1, 10);
  });

  it('preserves distance under the Cayley transform', () => {
    const p = point(-0.3, 0.2);
    const q = point(0.45, -0.1);
    expect(halfPlaneDistance(diskToHalfPlane(p), diskToHalfPlane(q))).toBeCloseTo(diskDistance(p, q), 8);
  });

  it('distinguishes hyperbolic and Euclidean circle centers', () => {
    const circle = hyperbolicCircle(point(0.4, 0.8), 0.9);
    expectPointClose(circle.euclideanCenter, point(0.4, 0.8 * Math.cosh(0.9)));
    expect(circle.euclideanRadius).toBeCloseTo(0.8 * Math.sinh(0.9), 10);
    expect(circle.euclideanCenter.y).not.toBeCloseTo(0.8);
  });
});

describe('orientation-preserving isometries', () => {
  it('classifies Möbius maps from the normalized trace', () => {
    const angle = Math.PI / 3;
    expect(classifyRealMobius(Math.cos(angle / 2), Math.sin(angle / 2), -Math.sin(angle / 2), Math.cos(angle / 2))).toBe('elliptic');
    expect(classifyRealMobius(1, 2, 0, 1)).toBe('parabolic');
    expect(classifyRealMobius(3, 1, 1, 3)).toBe('hyperbolic');
  });

  it('finds the two real fixed points in the handout example', () => {
    const fixed = realMobiusFixedPoints(3, 1, 1, 3);
    expect(fixed[0]).toBeCloseTo(1, 10);
    expect(fixed[1]).toBeCloseTo(-1, 10);
  });

  it('fixes i for an elliptic standard-form rotation', () => {
    expectPointClose(applyStandardIsometry('elliptic', Math.PI / 2, point(0, 1)), point(0, 1));
  });

  it('uses translation and dilation in the other standard forms', () => {
    expectPointClose(applyStandardIsometry('parabolic', 1.5, point(0.4, 1.2)), point(1.9, 1.2));
    expectPointClose(applyStandardIsometry('hyperbolic', 2, point(0.4, 1.2)), point(0.8, 2.4));
  });
});
