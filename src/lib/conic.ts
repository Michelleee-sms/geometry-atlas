export type CentralConic = { a: number; b: number; c: number };
export type CentralConicKind = 'ellipse' | 'hyperbola' | 'parallel-lines' | 'empty';

export function diagonalizeSymmetric2(a: number, b: number, c: number) {
  const radius = Math.hypot(a - c, 2 * b);
  return {
    lambda1: (a + c + radius) / 2,
    lambda2: (a + c - radius) / 2,
    theta: Math.atan2(2 * b, a - c) / 2,
  };
}

export function rotateCentralConic({ a, b, c }: CentralConic, theta: number): CentralConic {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  return {
    a: a * cos * cos + 2 * b * sin * cos + c * sin * sin,
    b: ((c - a) * Math.sin(2 * theta) + 2 * b * Math.cos(2 * theta)) / 2,
    c: a * sin * sin - 2 * b * sin * cos + c * cos * cos,
  };
}

export function classifyCentralConic(lambda1: number, lambda2: number, epsilon = 1e-7): CentralConicKind {
  const zero1 = Math.abs(lambda1) < epsilon;
  const zero2 = Math.abs(lambda2) < epsilon;
  if (zero1 || zero2) {
    if (!zero1 && lambda1 > 0) return 'parallel-lines';
    if (!zero2 && lambda2 > 0) return 'parallel-lines';
    return 'empty';
  }
  if (lambda1 > 0 && lambda2 > 0) return 'ellipse';
  if (lambda1 * lambda2 < 0) return 'hyperbola';
  return 'empty';
}

export type ConeSectionType = 'Ellipse' | 'Parabola' | 'Hyperbola';

/** Section of x² + y² = z² by z = mx + d with d ≠ 0; |m| is its eccentricity. */
export function classifyConeSection(m: number, epsilon = 1e-9): ConeSectionType {
  const eccentricity = Math.abs(m);
  if (Math.abs(eccentricity - 1) < epsilon) return 'Parabola';
  return eccentricity < 1 ? 'Ellipse' : 'Hyperbola';
}

/**
 * Largest |t| needed so that a branch (cosh t/√|λ₁|, sinh t/√|λ₂|), or the same with the roles
 * swapped, runs past `extent` in at least one coordinate instead of stopping inside the picture.
 */
export function hyperbolaParameterLimit(lambda1: number, lambda2: number, extent: number): number {
  return Math.asinh(extent * Math.sqrt(Math.max(Math.abs(lambda1), Math.abs(lambda2))));
}
