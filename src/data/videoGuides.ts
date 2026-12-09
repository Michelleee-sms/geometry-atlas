export type VideoGuideData = {
  id: 'hyperbolic-lines' | 'hyperbolic-models' | 'hyperbolic-distance' | 'hyperbolic-isometries';
  title: string;
  english: string;
  chinese: string[];
};

export const VIDEO_GUIDES: Record<VideoGuideData['id'], VideoGuideData> = {
  'hyperbolic-lines': {
    id: 'hyperbolic-lines',
    title: 'Why the parallel postulate fails',
    english:
      'In the Poincaré disk, hyperbolic lines are diameters or circular arcs that meet the boundary at right angles. Through the origin, some diameters cross the fixed arc, two meet it only at ideal endpoints, and a whole interval misses it. Euclid’s parallel postulate fails: there are infinitely many non-intersecting alternatives.',
    chinese: [
      '在庞加莱圆盘中，双曲直线是直径，或与边界正交的圆弧。',
      '过原点的一些直径与固定圆弧相交；另外两条只在理想端点相遇。',
      '介于这两条极限平行线之间的直径，都与固定圆弧不相交。',
      '因此欧几里得平行公设不成立：不相交的直线有无穷多条。',
    ],
  },
  'hyperbolic-models': {
    id: 'hyperbolic-models',
    title: 'Three models, one geometry',
    english:
      'The upper half-plane, Poincaré disk, and Klein disk describe the same hyperbolic plane. The Cayley transform moves between half-plane and disk, while the radial map sends the Poincaré disk to Klein. Angles are easiest to see in Poincaré; geodesics become straight chords in Klein.',
    chinese: [
      '上半平面、庞加莱圆盘和克莱因圆盘，描述的是同一个双曲平面。',
      '凯莱变换在上半平面与圆盘之间转换，径向映射则连接两种圆盘模型。',
      '庞加莱模型便于观察角度；克莱因模型中的测地线则是直线弦。',
    ],
  },
  'hyperbolic-distance': {
    id: 'hyperbolic-distance',
    title: 'Logarithmic distance and hyperbolic circles',
    english:
      'Distance in the upper half-plane is logarithmic along a vertical line. The points i a and i b are absolute log b over a apart, so their hyperbolic midpoint is i times the square root of a b. A hyperbolic circle is still a Euclidean circle, but its two centers differ.',
    chinese: [
      '在上半平面的竖直测地线上，双曲距离呈对数形式。',
      '点 i a 与 i b 的距离是 |ln(b/a)|，所以中点高度是 √(ab)。',
      '双曲圆在欧氏眼中仍是圆，但双曲圆心与欧氏圆心并不相同。',
    ],
  },
  'hyperbolic-isometries': {
    id: 'hyperbolic-isometries',
    title: 'Three types of isometry',
    english:
      'Orientation-preserving isometries are real Möbius maps, up to sign: P S L two R. Their fixed points separate three types. Elliptic maps rotate around an interior point, parabolic maps fix one ideal point, and hyperbolic maps fix two ideal points and translate along a geodesic.',
    chinese: [
      '保向等距变换是实莫比乌斯变换，其矩阵群为 PSL(2,R)。',
      '不动点区分三种类型：椭圆型绕内部一点旋转。',
      '抛物型只有一个理想不动点；双曲型有两个理想不动点，并沿测地线平移。',
    ],
  },
};
