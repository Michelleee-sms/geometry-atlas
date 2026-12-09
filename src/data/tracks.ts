import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export type Track = { id: string; index: string; name: string; blurb: string };
export type LessonDef = {
  id: string;
  track: string;
  title: string;
  blurb: string;
  engine: string;
  showInMenu?: boolean;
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
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HomogeneousCoordinates')),
  },
  {
    id: 'projective-plane',
    track: 'projective',
    title: 'The projective plane',
    blurb: 'Glue antipodal points, discover the line at infinity, and explore Boy’s surface.',
    engine: 'Canvas + WebGL + video',
    Component: lazy(() => import('../lessons/ProjectivePlane')),
  },
  {
    id: 'cross-ratio',
    track: 'projective',
    title: 'The cross-ratio',
    blurb: 'Project four collinear points and watch one directed ratio stay unchanged.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/CrossRatio')),
  },
  {
    id: 'projective-conic',
    track: 'projective',
    title: 'One conic, three affine views',
    blurb: 'Choose the line at infinity to obtain an ellipse, parabola, or hyperbola.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/ProjectiveConic')),
  },
  {
    id: 'hyperbolic-models',
    track: 'hyperbolic',
    title: 'Three models',
    blurb: 'Connect the Poincaré disk, Klein disk, and upper half-plane with explicit maps.',
    engine: 'Canvas + video',
    Component: lazy(() => import('../lessons/HyperbolicModels')),
  },
  {
    id: 'hyperbolic-distance',
    track: 'hyperbolic',
    title: 'Distance, midpoints, and circles',
    blurb: 'Measure logarithmic distance, find midpoints, and compare two circle centers.',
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
  {
    id: 'hyperbolic-lines',
    track: 'hyperbolic',
    title: 'A world without the parallel postulate',
    blurb: 'Rotate lines in the Poincaré disk: intersecting, asymptotic, ultraparallel.',
    engine: 'Canvas + video',
    showInMenu: false,
    Component: lazy(() => import('../lessons/HyperbolicLines')),
  },
];
