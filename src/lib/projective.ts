export type Homogeneous = readonly [number, number, number];
export type AffineConicType = 'ellipse' | 'parabola' | 'hyperbola';

export function cross3(a: Homogeneous, b: Homogeneous): Homogeneous {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function normalizeHomogeneous(point: Homogeneous): Homogeneous {
  const epsilon = 1e-9;
  if (Math.abs(point[2]) > epsilon) return [point[0] / point[2], point[1] / point[2], 1];
  if (Math.abs(point[0]) > epsilon) return [1, point[1] / point[0], 0];
  if (Math.abs(point[1]) > epsilon) return [0, 1, 0];
  return point;
}

export function intersectProjectiveLines(a: Homogeneous, b: Homogeneous): Homogeneous {
  return normalizeHomogeneous(cross3(a, b));
}

export function parallelLinesAtInfinity(angle: number, offset1: number, offset2: number): Homogeneous {
  const normal: Homogeneous = [-Math.sin(angle), Math.cos(angle), 0];
  const line1: Homogeneous = [normal[0], normal[1], -offset1];
  const line2: Homogeneous = [normal[0], normal[1], -offset2];
  return intersectProjectiveLines(line1, line2);
}

export function affineTypeFromIntersections(count: 0 | 1 | 2): AffineConicType {
  if (count === 0) return 'ellipse';
  if (count === 1) return 'parabola';
  return 'hyperbola';
}
