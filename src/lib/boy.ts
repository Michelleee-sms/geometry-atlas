/**
 * Apéry's parametrization of Boy's surface, the immersion of RP² in ℝ³.
 * (U, V) and (−U, V + π) give the same point, so U, V ∈ [0, π] covers the surface once.
 */
export function boySurfacePoint(U: number, V: number): [number, number, number] {
  const K = Math.cos(U) / (Math.SQRT2 - Math.sin(2 * U) * Math.sin(3 * V));
  return [
    K * (Math.cos(U) * Math.cos(2 * V) + Math.SQRT2 * Math.sin(U) * Math.cos(V)),
    K * (Math.cos(U) * Math.sin(2 * V) - Math.SQRT2 * Math.sin(U) * Math.sin(V)),
    3 * K * Math.cos(U),
  ];
}
