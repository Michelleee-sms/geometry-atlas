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
];
