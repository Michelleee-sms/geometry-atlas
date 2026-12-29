export type Point = { x: number; y: number };

export type Geodesic =
  | { kind: 'diameter'; angle: number }
  | { kind: 'arc'; center: Point; radius: number };

export type LineRelation = 'intersecting' | 'asymptotic' | 'ultraparallel';
export type IsometryType = 'elliptic' | 'parabolic' | 'hyperbolic';

export const point = (x: number, y: number): Point => ({ x, y });

const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
const norm = (a: Point) => Math.hypot(a.x, a.y);
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const normalizeAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function poincareGeodesic(p: Point, q: Point): Geodesic {
  const cross = p.x * q.y - p.y * q.x;
  if (Math.abs(cross) < 1e-9) {
    // Either point may be the origin, which has no direction of its own.
    const direction = norm(p) > norm(q) ? p : q;
    return { kind: 'diameter', angle: Math.atan2(direction.y, direction.x) };
  }
  const r1 = (1 + dot(p, p)) / 2;
  const r2 = (1 + dot(q, q)) / 2;
  const center = point((r1 * q.y - r2 * p.y) / cross, (p.x * r2 - q.x * r1) / cross);
  return { kind: 'arc', center, radius: Math.sqrt(Math.max(0, dot(center, center) - 1)) };
}

export function geodesicBoundaryPoints(geodesic: Geodesic): [Point, Point] {
  if (geodesic.kind === 'diameter') {
    const u = point(Math.cos(geodesic.angle), Math.sin(geodesic.angle));
    return [u, point(-u.x, -u.y)];
  }
  const { center: c } = geodesic;
  const d = norm(c);
  const h = Math.sqrt(Math.max(0, 1 - 1 / (d * d)));
  const base = point(c.x / (d * d), c.y / (d * d));
  const offset = point((-c.y / d) * h, (c.x / d) * h);
  return [point(base.x + offset.x, base.y + offset.y), point(base.x - offset.x, base.y - offset.y)];
}

export function sampleGeodesic(geodesic: Geodesic, steps = 80): Point[] {
  if (geodesic.kind === 'diameter') {
    const [a, b] = geodesicBoundaryPoints(geodesic);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    });
  }
  const [a, b] = geodesicBoundaryPoints(geodesic);
  return sampleArc(geodesic, a, b, steps);
}

export function sampleSegment(geodesic: Geodesic, p: Point, q: Point, steps = 40): Point[] {
  if (geodesic.kind === 'diameter') {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return point(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t);
    });
  }
  return sampleArc(geodesic, p, q, steps);
}

function sampleArc(geodesic: Extract<Geodesic, { kind: 'arc' }>, p: Point, q: Point, steps: number) {
  const { center: c, radius: r } = geodesic;
  const start = Math.atan2(p.y - c.y, p.x - c.x);
  const end = Math.atan2(q.y - c.y, q.x - c.x);
  const delta = normalizeAngle(end - start);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = start + delta * (i / steps);
    return point(c.x + r * Math.cos(angle), c.y + r * Math.sin(angle));
  });
}

// Tangency is a double root. Rounding noise of 1e-14 in the discriminant would otherwise grow
// to 1e-7 under the square root and push the ideal intersection point off the boundary.
const rootOrZero = (value: number) => (value < 1e-9 ? 0 : Math.sqrt(value));

function intersections(geodesic1: Geodesic, geodesic2: Geodesic): Point[] {
  if (geodesic1.kind === 'diameter' && geodesic2.kind === 'diameter') {
    const cross = Math.sin(geodesic2.angle - geodesic1.angle);
    return Math.abs(cross) < 1e-9 ? [] : [point(0, 0)];
  }
  if (geodesic1.kind === 'diameter' || geodesic2.kind === 'diameter') {
    const diameter = (geodesic1.kind === 'diameter' ? geodesic1 : geodesic2) as Extract<Geodesic, { kind: 'diameter' }>;
    const arc = (geodesic1.kind === 'arc' ? geodesic1 : geodesic2) as Extract<Geodesic, { kind: 'arc' }>;
    const u = point(Math.cos(diameter.angle), Math.sin(diameter.angle));
    const projection = dot(u, arc.center);
    const discriminant = projection * projection - 1;
    if (discriminant < -1e-9) return [];
    const root = rootOrZero(discriminant);
    return [projection + root, projection - root].map((t) => point(t * u.x, t * u.y));
  }
  const c1 = geodesic1.center;
  const c2 = geodesic2.center;
  const d = distance(c1, c2);
  if (d < 1e-9) return [];
  const a = (geodesic1.radius ** 2 - geodesic2.radius ** 2 + d * d) / (2 * d);
  const h2 = geodesic1.radius ** 2 - a * a;
  if (h2 < -1e-9) return [];
  const h = rootOrZero(h2);
  const ux = (c2.x - c1.x) / d;
  const uy = (c2.y - c1.y) / d;
  const base = point(c1.x + a * ux, c1.y + a * uy);
  return [point(base.x - h * uy, base.y + h * ux), point(base.x + h * uy, base.y - h * ux)];
}

export function classifyGeodesics(geodesic1: Geodesic, geodesic2: Geodesic): LineRelation {
  const candidates = intersections(geodesic1, geodesic2);
  if (candidates.some((p) => norm(p) < 1 - 1e-7)) return 'intersecting';
  if (candidates.some((p) => Math.abs(norm(p) - 1) <= 1e-7)) return 'asymptotic';
  return 'ultraparallel';
}

export function poincareToKlein(p: Point): Point {
  const scale = 2 / (1 + dot(p, p));
  return point(scale * p.x, scale * p.y);
}

export function kleinToPoincare(p: Point): Point {
  const scale = 1 / (1 + Math.sqrt(Math.max(0, 1 - dot(p, p))));
  return point(scale * p.x, scale * p.y);
}

export function halfPlaneToDisk(p: Point): Point {
  const denominator = p.x * p.x + (p.y + 1) ** 2;
  return point((p.x * p.x + p.y * p.y - 1) / denominator, (-2 * p.x) / denominator);
}

export function diskToHalfPlane(p: Point): Point {
  const denominator = (1 - p.x) ** 2 + p.y * p.y;
  return point((-2 * p.y) / denominator, (1 - p.x * p.x - p.y * p.y) / denominator);
}

export function diskDistance(p: Point, q: Point): number {
  const numerator = 2 * distance(p, q) ** 2;
  const denominator = (1 - dot(p, p)) * (1 - dot(q, q));
  return Math.acosh(Math.max(1, 1 + numerator / denominator));
}

export function halfPlaneDistance(p: Point, q: Point): number {
  const value = 1 + distance(p, q) ** 2 / (2 * p.y * q.y);
  return Math.acosh(Math.max(1, value));
}

export function verticalMidpoint(a: number, b: number): number {
  return Math.sqrt(a * b);
}

export function hyperbolicCircle(center: Point, radius: number) {
  return {
    euclideanCenter: point(center.x, center.y * Math.cosh(radius)),
    euclideanRadius: center.y * Math.sinh(radius),
  };
}

export function classifyRealMobius(a: number, b: number, c: number, d: number): IsometryType {
  const trace = Math.abs(a + d) / Math.sqrt(a * d - b * c);
  if (trace < 2 - 1e-9) return 'elliptic';
  if (trace <= 2 + 1e-9) return 'parabolic';
  return 'hyperbolic';
}

export function realMobiusFixedPoints(a: number, b: number, c: number, d: number): number[] {
  if (Math.abs(c) < 1e-10) {
    if (Math.abs(a - d) < 1e-10) return [Infinity];
    return [b / (d - a), Infinity];
  }
  const discriminant = (d - a) ** 2 + 4 * b * c;
  if (discriminant < -1e-9) return [];
  if (Math.abs(discriminant) <= 1e-9) return [(a - d) / (2 * c)];
  const root = Math.sqrt(discriminant);
  return [(a - d + root) / (2 * c), (a - d - root) / (2 * c)];
}

export function applyStandardIsometry(type: IsometryType, parameter: number, p: Point): Point {
  if (type === 'parabolic') return point(p.x + parameter, p.y);
  if (type === 'hyperbolic') return point(parameter * p.x, parameter * p.y);
  const half = parameter / 2;
  const a = Math.cos(half);
  const b = Math.sin(half);
  const denominator = (-b * p.x + a) ** 2 + (b * p.y) ** 2;
  const realNumerator = a * p.x + b;
  const imagNumerator = a * p.y;
  return point(
    (realNumerator * (-b * p.x + a) - imagNumerator * b * p.y) / denominator,
    (imagNumerator * (-b * p.x + a) + realNumerator * b * p.y) / denominator,
  );
}
