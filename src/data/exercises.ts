export type Exercise = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const EXERCISES: Record<string, Exercise[]> = {
  quadrics: [
    {
      id: 'horizontal-section',
      question: 'A horizontal plane z = h cuts the one-sheet hyperboloid x²/a² + y²/b² − z²/c² = 1. What is the section?',
      options: ['An ellipse', 'A parabola', 'Two intersecting lines'],
      answer: 0,
      explanation: 'Moving z to the right gives x²/a² + y²/b² = 1 + h²/c², a positive constant for every real h.',
    },
    {
      id: 'ruled-surface',
      question: 'Which surface contains two families of straight lines?',
      options: ['Ellipsoid', 'Hyperboloid of two sheets', 'Hyperbolic paraboloid'],
      answer: 2,
      explanation: 'For z = x²/a² − y²/b², factoring the right side produces two linear ruling families. The one-sheet hyperboloid is also doubly ruled.',
    },
  ],
  'conics-cone': [
    {
      id: 'parabola-transition',
      question: 'Which slicing-plane position produces a parabola?',
      options: ['Parallel to exactly one cone generator', 'Perpendicular to the cone axis', 'Passing through the apex at a steep angle'],
      answer: 0,
      explanation: 'The parabola is the transition between an ellipse and a hyperbola: the plane is parallel to one generator and meets only one nappe.',
    },
    {
      id: 'degenerate-conic',
      question: 'What can happen when the slicing plane passes through the cone’s apex?',
      options: ['The conic must be a circle', 'The conic can degenerate to a point, a line, or two intersecting lines', 'The conic must have two separate branches'],
      answer: 1,
      explanation: 'At the apex the nondegenerate ellipse, parabola, and hyperbola collapse respectively to a point, a repeated line, and two intersecting lines.',
    },
  ],
  'diagonalize-conic': [
    {
      id: 'eigenvalues',
      question: 'What are the eigenvalues of the matrix [[3, 1], [1, 3]]?',
      options: ['2 and 4', '3 and 3', '−2 and 4'],
      answer: 0,
      explanation: 'The trace is 6 and the determinant is 8, so the eigenvalues are the two roots of λ² − 6λ + 8 = 0: 2 and 4.',
    },
    {
      id: 'rotation-invariants',
      question: 'Which pair is unchanged when a conic’s axes are rotated?',
      options: ['The coefficients b and c', 'The trace and determinant of its matrix', 'The individual semi-axis coordinates'],
      answer: 1,
      explanation: 'Orthogonal diagonalization is a similarity transformation QᵀAQ, so both the trace and determinant are preserved.',
    },
  ],
  'homogeneous-coordinates': [
    {
      id: 'affine-representative',
      question: 'Which affine point is represented by [2 : 3 : 2]?',
      options: ['(2, 3)', '(1, 1.5)', '(0, 1.5)'],
      answer: 1,
      explanation: 'Divide by the nonzero third coordinate: [2 : 3 : 2] = [1 : 1.5 : 1], so the affine point is (1, 1.5).',
    },
    {
      id: 'parallel-intersection',
      question: 'Two distinct parallel affine lines meet at a homogeneous point with which property?',
      options: ['Its first coordinate is always 1', 'Its second coordinate is always 0', 'Its third coordinate is 0'],
      answer: 2,
      explanation: 'Points at infinity have Z = 0. The shared direction of the parallel lines determines their common point [X : Y : 0].',
    },
  ],
  'cross-ratio': [
    {
      id: 'projection-invariant',
      question: 'What happens to (A,B;C,D) when four collinear points are centrally projected onto another line?',
      options: ['It stays the same', 'It always becomes 1', 'It doubles'],
      answer: 0,
      explanation: 'The cross-ratio is a projective invariant. Distances and ratios of distances generally change, but this combined ratio does not.',
    },
    {
      id: 'harmonic-value',
      question: 'Four collinear points form a harmonic configuration. What is their cross-ratio in the standard ordering?',
      options: ['0', '−1', '∞'],
      answer: 1,
      explanation: 'A harmonic four-point configuration has cross-ratio −1. Reordering the points gives the related values 2 and 1/2.',
    },
  ],
  'projective-conic': [
    {
      id: 'tangent-infinity',
      question: 'The chosen line at infinity is tangent to a projective conic. What is the conic in the remaining affine chart?',
      options: ['An ellipse', 'A parabola', 'A hyperbola'],
      answer: 1,
      explanation: 'A tangent line gives one double intersection at infinity, which is precisely the affine parabola case.',
    },
    {
      id: 'hyperbola-infinity',
      question: 'The line at infinity meets a projective conic in two distinct real points. What affine type results?',
      options: ['A hyperbola', 'An ellipse', 'A circle only'],
      answer: 0,
      explanation: 'The two intersection points become two asymptotic directions, producing the two-branched affine hyperbola.',
    },
  ],
  'projective-plane': [
    {
      id: 'sphere-quotient',
      question: 'Which identification constructs RP² from the sphere S²?',
      options: ['Identify every point with the north pole', 'Identify antipodal points x and −x', 'Identify only points on the equator with the origin'],
      answer: 1,
      explanation: 'A projective point is a line through the origin, and each such line meets the sphere in exactly the antipodal pair {x, −x}.',
    },
    {
      id: 'mobius-gluing',
      question: 'Why do the reversed arrows in the rectangle model matter?',
      options: ['They identify opposite edges with a half-twist, producing a Möbius band', 'They make the rectangle metrically flat', 'They remove the line at infinity'],
      answer: 0,
      explanation: 'The rule (0,t) ∼ (π,−t) reverses the edge direction. This half-twist creates the Möbius band and explains why RP² is non-orientable.',
    },
  ],
};
