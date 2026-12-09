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
  { id: 'projective', index: '02', name: 'Projective geometry', blurb: 'Points at infinity, and the invariant that ties them together.' },
  { id: 'hyperbolic', index: '03', name: 'Hyperbolic geometry', blurb: 'Beyond the parallel postulate: models, distance, circles and isometries.' },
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
    id: 'diagonalize-conic',
    track: 'analytic',
    title: 'Diagonalize a conic',
    blurb: 'Rotate axes, eliminate xy, and read the shape from eigenvalues.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/DiagonalizeConic')),
  },
  {
    id: 'homogeneous-coordinates',
    track: 'projective',
    title: 'Homogeneous coordinates',
    blurb: 'One coordinate system for ordinary points and points at infinity.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/HomogeneousCoordinates')),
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
    id: 'projective-conic',
    track: 'projective',
    title: 'One conic, three affine views',
    blurb: 'Choose infinity: one projective conic becomes three affine types.',
    engine: 'Canvas',
    Component: lazy(() => import('../lessons/ProjectiveConic')),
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
    id: 'hyperbolic-lines',
    track: 'hyperbolic',
    title: 'A world without the parallel postulate',
    blurb: 'Rotate lines in the Poincaré disk: intersecting, asymptotic, ultraparallel.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HyperbolicLines')),
  },
  {
    id: 'hyperbolic-models',
    track: 'hyperbolic',
    title: 'Three models, one hyperbolic plane',
    blurb: 'Move one point among the Poincaré disk, Klein disk and upper half-plane.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HyperbolicModels')),
  },
  {
    id: 'hyperbolic-distance',
    track: 'hyperbolic',
    title: 'Distance, midpoints, and circles',
    blurb: 'Logarithmic distance, geometric-mean midpoints and circles with two centers.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HyperbolicDistance')),
  },
  {
    id: 'hyperbolic-isometries',
    track: 'hyperbolic',
    title: 'Elliptic, parabolic, hyperbolic',
    blurb: 'Classify Möbius isometries by fixed points and follow their orbits.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HyperbolicIsometries')),
  },
];
