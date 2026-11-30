import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export type Track = { id: string; index: string; name: string; blurb: string };
export type LessonDef = {
  id: string;
  track: string;
  title: string;
  blurb: string;
  engine: string;
  Component: LazyExoticComponent<ComponentType>;
};

export const tracks: Track[] = [
  { id: 'analytic', index: '01', name: 'Analytic geometry', blurb: 'Conics, quadrics and the algebra of coordinates.' },
  { id: 'affine', index: '02', name: 'Affine geometry', blurb: "What survives when angles and lengths don't matter." },
  { id: 'projective', index: '03', name: 'Projective geometry', blurb: 'Points at infinity, and the invariant that ties them together.' },
  { id: 'hyperbolic', index: '04', name: 'Hyperbolic geometry', blurb: 'A world where parallels multiply and triangles shrink.' },
  { id: 'knots', index: '05', name: 'Knot theory', blurb: 'Closed curves in space, up to continuous deformation.' },
  { id: 'topology', index: '06', name: 'Topology', blurb: "Orientability, genus and the numbers that can't change." },
  { id: 'algebraic', index: '07', name: 'Algebraic geometry', blurb: 'Polynomial equations as geometric objects.' },
];

export const lessons: LessonDef[] = [
  {
    id: 'quadrics',
    track: 'analytic',
    title: 'Quadric surfaces',
    blurb: 'Six families of second-order surfaces, with live cross-sections.',
    engine: 'GeoGebra 3D',
    Component: lazy(() => import('../lessons/Quadrics')),
  },
  {
    id: 'conics-cone',
    track: 'analytic',
    title: 'Conics from a cone',
    blurb: 'Tilt a plane through a double cone: ellipse, parabola, hyperbola.',
    engine: 'GeoGebra 3D',
    Component: lazy(() => import('../lessons/ConicsCone')),
  },
  {
    id: 'affine',
    track: 'affine',
    title: 'Affine maps & barycentric coordinates',
    blurb: 'Ratios, centroids and coordinates that linear maps respect.',
    engine: 'GeoGebra 2D',
    Component: lazy(() => import('../lessons/Affine')),
  },
  {
    id: 'cross-ratio',
    track: 'projective',
    title: 'The cross-ratio',
    blurb: 'Four points, one number — invariant under projection.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/CrossRatio')),
  },
  {
    id: 'projective-plane',
    track: 'projective',
    title: 'The projective plane',
    blurb: "RP² can't embed in ℝ³ — but Boy's surface immerses it.",
    engine: 'WebGL',
    Component: lazy(() => import('../lessons/ProjectivePlane')),
  },
  {
    id: 'poincare',
    track: 'hyperbolic',
    title: 'The Poincaré disk',
    blurb: 'Geodesics, angle defect and the failure of the parallel postulate.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/Poincare')),
  },
  {
    id: 'knots',
    track: 'knots',
    title: 'A knot playground',
    blurb: 'Torus knots T(p,q), the figure-eight, and crossing numbers.',
    engine: 'GeoGebra 3D',
    Component: lazy(() => import('../lessons/Knots')),
  },
  {
    id: 'orientability',
    track: 'topology',
    title: 'One-sided surfaces',
    blurb: 'Möbius strip and Klein bottle: geometry without an inside.',
    engine: 'GeoGebra 3D',
    Component: lazy(() => import('../lessons/Orientability')),
  },
  {
    id: 'euler',
    track: 'topology',
    title: 'Euler characteristic',
    blurb: 'V − E + F on the Platonic solids, and why the torus is different.',
    engine: 'WebGL',
    Component: lazy(() => import('../lessons/Euler')),
  },
  {
    id: 'elliptic',
    track: 'algebraic',
    title: 'Elliptic curves & the group law',
    blurb: 'y² = x³ + ax + b: singularities, and addition by straight lines.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/Elliptic')),
  },
];
