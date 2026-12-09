export type VideoGuideData = {
  id:
    | 'homogeneous-coordinates'
    | 'projective-plane'
    | 'cross-ratio'
    | 'projective-conic'
    | 'hyperbolic-lines'
    | 'hyperbolic-models'
    | 'hyperbolic-distance'
    | 'hyperbolic-isometries';
  title: string;
  english: string;
  chinese: string[];
};

export const VIDEO_GUIDES: Record<VideoGuideData['id'], VideoGuideData> = {
  'homogeneous-coordinates': {
    id: 'homogeneous-coordinates',
    title: 'Coordinates that include infinity',
    english:
      'Projective geometry begins with a change in what we call a point. Start with the ordinary affine plane and add one coordinate. A point with affine coordinates x and y is represented by the triple x, y, one. But this triple is only one representative. For every nonzero scalar lambda, the triple lambda x, lambda y, lambda represents exactly the same projective point. In other words, a projective point is a one-dimensional subspace of three-dimensional space: a line through the origin, not a single vector. This is why homogeneous coordinates use colons rather than ordinary coordinate commas. In the interactive scene, move P and then change the coordinate scale. The three numbers change together, but the drawn point does not move. Dividing by the last coordinate returns to the affine chart whenever that coordinate is nonzero. The new possibility is that the last coordinate can be zero. Triples X one, X two, zero represent directions, and together they form the line at infinity. Now consider two parallel affine lines. Their offsets can be different, but their common direction is the same. Changing line separation therefore leaves their projective intersection P infinity fixed. Rotating the pair changes that direction and moves P infinity along the line at infinity. Vertical parallels, for example, meet at the point with representative zero, one, zero. There is also a fully algebraic way to compute this meeting. A projective line has coefficients a, b, c and equation a X one plus b X two plus c X three equals zero. The intersection of two distinct lines is the cross product of their coefficient vectors. For parallel lines, that cross product automatically has last coordinate zero. No exceptional rule is needed. Homogeneous coordinates thus place ordinary positions and ideal directions inside one consistent system, preparing every later construction in projective geometry.',
    chinese: [
      '射影几何首先改变“点”的定义：在普通仿射平面中增加一个坐标。',
      '仿射点 (x,y) 可写成齐次坐标 [x:y:1]。',
      '对任意非零 λ，[λx:λy:λ] 与 [x:y:1] 表示同一个射影点。',
      '因此射影点是三维空间中过原点的一条直线，也就是一个一维子空间。',
      '在互动图中拖动 P，再改变坐标缩放：三个数字改变，但点的位置不变。',
      '只要最后一个坐标非零，除以它就能回到仿射坐标卡 X₃=1。',
      '最后坐标为零时，[X₁:X₂:0] 表示方向；这些点组成无穷远直线。',
      '两条仿射平行线可以有不同间距，但方向相同，所以共享同一个无穷远点。',
      '改变间距不会移动 P∞；旋转平行线才会改变方向并移动 P∞。',
      '例如，竖直平行线相交于 [0:1:0]。',
      '射影直线可写为 aX₁+bX₂+cX₃=0，两线交点由系数向量的叉积给出。',
      '平行线的叉积自动满足 X₃=0，因此无需额外规定“平行线不相交”。',
    ],
  },
  'projective-plane': {
    id: 'projective-plane',
    title: 'Building the projective plane',
    english:
      'The real projective plane, written R P two, is the set of lines through the origin in three-dimensional Euclidean space. Each such line meets the unit sphere in two antipodal points. So we can equally define R P two as the sphere with x identified with minus x. In the construction scene, moving one sphere point also moves its opposite partner: they are two pictures of one projective point. We can restrict attention to the closed upper hemisphere, because every line through the origin already meets it. Interior points on the equatorial disk now represent ordinary affine points. But opposite points on the equator still have to be glued. That remaining boundary is the line at infinity, and its identifications are easy to overlook. Flattening the hemisphere gives a disk whose opposite boundary points are identified. To understand this global shape, cut a small neighborhood of the boundary. The gluing instructions produce a Möbius band, not a cylinder. Its central circle corresponds to the line at infinity. Attaching a disk along the single boundary of this Möbius band completes the projective plane. This is the crosscap construction: a Möbius band plus a disk equals R P two. The Möbius band also explains a crucial property. Since it contains a non-orientable surface, the projective plane is non-orientable. Consequently, it cannot be embedded in ordinary three-dimensional space without self-intersection. Boy’s surface is an immersion rather than an embedding. Its crossings are necessary, not mistakes in the rendering. Switch between solid and wireframe views, orbit the surface, and look for its three-fold symmetry and unique triple point. The Euler characteristic is one, another global invariant of this remarkable space. The construction links coordinates, gluing, non-orientability, and the geometry of infinity in one picture.',
    chinese: [
      '实射影平面 RP² 是三维欧氏空间中所有过原点直线的集合。',
      '每条这样的直线与单位球面交于两个对径点，因此 RP² 也可看作将对径点粘合的球面。',
      '在构造图中移动一个球面点，它的对径点也随之移动：二者代表同一个射影点。',
      '只取闭上半球面就已足够，因为每条过原点的直线都会与它相交。',
      '赤道圆盘的内部表示普通仿射点，而边界上的对径点仍需粘合。',
      '这条带有粘合关系的边界就是无穷远直线。',
      '切取边界附近的一小条区域，按照箭头粘合会得到莫比乌斯带，而不是圆柱面。',
      '莫比乌斯带的中间圆对应无穷远直线；沿其唯一边界粘上一个圆盘，就得到 RP²。',
      '这就是交叉帽构造：莫比乌斯带加圆盘等于实射影平面。',
      '莫比乌斯带说明 RP² 不可定向，因此它不能不产生自交地嵌入三维空间。',
      '博伊曲面是一种浸入；它的自交不可避免，并非绘图错误。',
      '旋转实体或线框模型，观察三重对称、唯一三重点，以及欧拉示性数 χ=1。',
    ],
  },
  'cross-ratio': {
    id: 'cross-ratio',
    title: 'The invariant of projection',
    english:
      'Central projection changes lengths, angles, and simple ratios. Yet four collinear points carry one numerical quantity that survives. For directed lengths on a line, define the cross-ratio of A, B, C, D as A C times B D, divided by B C times A D. The order matters: swapping points generally produces a different value. In the scene, the first four points lie on one line. Rays from the center S meet a second line in four image points. Although the spacing on the target line changes, the two cross-ratio readouts agree. Drag any source point, move the projection center, or tilt the target line with U and V. The difference remains zero up to floating point precision. This invariance is the reason the cross-ratio is central to projective geometry: it measures something about the configuration, not about a particular coordinate chart. Parallel projection is included rather than treated as a separate theory. Choose the parallel preset to place the center S at infinity. All projecting rays become parallel, but the cross-ratio is still preserved. There is also a useful affine special case. If D goes to infinity, the factors involving D cancel in the limit, and the cross-ratio reduces to A C divided by B C. Thus an ordinary affine ratio can be recovered from the projective invariant. Finally, try the harmonic preset. The value minus one means that C and D divide the segment A B internally and externally in the same ratio. Moving S or tilting the second line preserves this harmonic relation. Degenerate choices, where points coincide or a denominator vanishes, require separate care. Away from those cases, one directed number connects projection, affine ratios, and harmonic geometry.',
    chinese: [
      '中心投影会改变长度、角度和简单比，但共线四点有一个保持不变的数值。',
      '用有向长度定义交比 (A,B;C,D)=(AC·BD)/(BC·AD)，点的顺序很重要。',
      '从投影中心 S 发出的射线把第一条直线上的四点投到第二条直线上。',
      '目标直线上的间距会改变，但两个交比读数始终一致。',
      '拖动源点、移动 S，或用 U、V 倾斜目标直线，差值仍只有浮点误差。',
      '交比描述的是图形配置本身，而不是某个坐标卡中的偶然测量。',
      '选择平行预设可把 S 放到无穷远，投影射线互相平行，交比仍保持不变。',
      '当 D 趋于无穷远时，含 D 的因子在极限中约去，交比化为 AC/BC。',
      '因此普通仿射比也是射影交比的特殊情形。',
      '调和预设给出 −1：C、D 按相同比例分别内分和外分 AB。',
      '移动投影中心或倾斜目标直线，都不会破坏调和关系。',
      '若点重合或分母为零，就进入退化情形，需要单独处理。',
    ],
  },
  'projective-conic': {
    id: 'projective-conic',
    title: 'One conic, three affine views',
    english:
      'In affine geometry, ellipses, parabolas, and hyperbolas look like different kinds of curves. Projective geometry reveals them as different views of one object. Keep the nondegenerate conic Y squared equals X Z fixed. Over the real projective plane, every nondegenerate conic with a real point is projectively equivalent to this model. What changes between the three views is not the conic, but the line we remove and call infinity. In the ellipse view, choose X plus Y plus Z equals zero. This line has no real intersection with the conic. Every real point of the curve remains in the affine chart, so the result is bounded: an ellipse. In the displayed coordinates its equation is u squared plus u v plus v squared equals u. Next choose X equals zero. This line meets the conic in one real point with multiplicity two; it is tangent. Removing that ideal point leaves a curve with one branch escaping to infinity in a single direction: a parabola. The new affine equation is simply u equals v squared. Finally choose X minus Z equals zero. Now the line at infinity meets the conic in two distinct real points. Removing them produces two unbounded branches and two asymptotic directions: a hyperbola, with affine equation u squared minus v squared equals u. Compare the two panels carefully. The left panel keeps the original chart Z equals one. The right panel uses the new chart w equals one and shows how the same equation changes after the projective coordinate transformation. Tangency counts twice algebraically, so every nondegenerate conic meets a projective line twice when multiplicity is included. This is Bézout’s count in its simplest form. Ellipse, parabola, and hyperbola therefore record zero, one double, or two intersections with the chosen line at infinity.',
    chinese: [
      '在仿射几何中，椭圆、抛物线和双曲线似乎是不同曲线；射影几何把它们统一起来。',
      '固定非退化圆锥曲线 Y²=XZ；有实点的非退化实射影圆锥曲线都与它射影等价。',
      '三种视图改变的不是圆锥曲线，而是被移除并称为“无穷远”的直线。',
      '选择 X+Y+Z=0：它与圆锥曲线没有实交点，所以仿射视图是有界的椭圆。',
      '椭圆视图中的方程为 u²+uv+v²=u。',
      '选择 X=0：这条直线与圆锥曲线相切，在一个实点处有二重交点。',
      '去掉这个无穷远点后，曲线沿一个方向伸向无穷，成为抛物线 u=v²。',
      '选择 X−Z=0：无穷远直线与圆锥曲线有两个不同实交点。',
      '于是仿射视图有两条无界分支和两个渐近方向，即双曲线 u²−v²=u。',
      '左图保留原坐标卡 Z=1，右图在新坐标卡 w=1 中显示同一曲线。',
      '切点按重数计为两个交点，因此非退化圆锥曲线与射影直线总计相交两次。',
      '椭圆、抛物线和双曲线分别对应零个、一个二重、两个无穷远交点。',
    ],
  },
  'hyperbolic-lines': {
    id: 'hyperbolic-lines',
    title: 'Why the parallel postulate fails',
    english:
      'The Poincaré disk gives a concrete world in which Euclid’s parallel postulate fails. Its points are the interior of the unit circle. The boundary is not part of the hyperbolic plane; points on it are ideal points at infinity. Hyperbolic lines, more precisely geodesics, appear in two forms. A Euclidean diameter through the origin is one form. Every other geodesic is an arc of a Euclidean circle that meets the unit boundary at right angles. If such an arc has center z zero and radius R, the orthogonality condition is the squared length of z zero equals one plus R squared. The fixed arc in the demonstration has center two and radius square root of three, so it satisfies this condition. Now draw diameters through the origin and compare them with that fixed arc. Some diameters cross it inside the disk. Two special diameters meet it only at ideal boundary endpoints. These are the limiting parallels, also called asymptotic lines. Between their two directions lies an entire interval of diameters that never meet the fixed arc, even at the boundary. These are ultraparallel lines. We can compute the threshold. Write a diameter point as t times cosine theta, sine theta. Substituting into the fixed circle equation gives t squared minus four t cosine theta plus one equals zero. An interior intersection requires a suitable real root. At the limiting positions the discriminant vanishes, giving cosine theta equal to plus or minus one half. The two limiting angles are therefore sixty and one hundred twenty degrees. Through one point not on the fixed geodesic, there are infinitely many geodesics disjoint from it. This is not a vague deformation of Euclidean geometry; it is a precise alternative with explicit equations. Try the intersecting, limiting, and ultraparallel presets, then rotate the diameter continuously to see all three relations.',
    chinese: [
      '庞加莱圆盘给出了一个欧几里得平行公设不成立的具体世界。',
      '圆盘内部才是双曲平面；单位圆边界上的点是无穷远的理想点。',
      '双曲测地线有两类：过原点的直径，以及与单位圆边界正交的圆弧。',
      '若圆弧中心为 z₀、半径为 R，正交条件为 |z₀|²=1+R²。',
      '图中的固定圆弧中心为 2、半径为 √3，满足这一条件。',
      '过原点的一些直径与固定圆弧在圆盘内部相交。',
      '两条特殊直径只在理想端点与固定圆弧相遇，称为极限平行线。',
      '介于这两个方向之间的直径与固定圆弧完全不相交，称为超平行线。',
      '把直径上的点写成 t(cosθ,sinθ)，代入固定圆方程。',
      '得到 t²−4t cosθ+1=0；极限位置对应判别式为零。',
      '因此 cosθ=±1/2，两个极限角分别为 60° 和 120°。',
      '过直线外一点有无穷多条不相交测地线；请用滑块连续观察三种关系。',
    ],
  },
  'hyperbolic-models': {
    id: 'hyperbolic-models',
    title: 'Three models, one geometry',
    english:
      'The Poincaré disk, Klein disk, and upper half-plane look different, but they are models of the same hyperbolic plane. A model gives points, geodesics, and a distance rule. Explicit maps let us transfer every question from one model to another. Start in the Poincaré disk. Geodesics are diameters or arcs orthogonal to the boundary, and Euclidean angles in the drawing equal hyperbolic angles. This angle-preserving property is called conformality. The Klein disk uses the same interior points but changes their positions and its geodesics. Its geodesics are ordinary straight chords, which makes incidence especially easy to see. The price is that Euclidean angles in the Klein picture generally do not equal hyperbolic angles. The radial map from Poincaré to Klein is P of z equals two z divided by one plus the squared modulus of z. Its inverse is w divided by one plus the square root of one minus the squared modulus of w. Dragging the point demonstrates that these formulas really move the same geometric location, not three unrelated points. The upper half-plane consists of complex numbers with positive imaginary part. Its geodesics are vertical rays and semicircles centered on the real axis. The Cayley transform C of z equals z minus i, divided by z plus i, sends the half-plane to the unit disk. Its inverse is i times one plus w, divided by one minus w. The real axis becomes the ideal boundary. Why keep three models? Poincaré is best for angles and visual intuition, Klein for straight-line incidence, and the upper half-plane for Möbius transformations and distance calculations. Use the three readouts together: a point, a geodesic, or a measurement can be difficult in one model and simple in another, while the underlying hyperbolic geometry remains unchanged.',
    chinese: [
      '庞加莱圆盘、克莱因圆盘和上半平面外观不同，却描述同一个双曲平面。',
      '庞加莱圆盘中的测地线是直径或与边界正交的圆弧，图中的欧氏角等于双曲角。',
      '这种保角性质称为共形性，使庞加莱模型特别适合观察角度。',
      '克莱因圆盘中的测地线是直线弦，便于研究关联关系，但通常不保角。',
      '从庞加莱到克莱因的映射为 P(z)=2z/(1+|z|²)。',
      '逆映射为 P⁻¹(w)=w/(1+√(1−|w|²))。',
      '拖动同一点可看到：显式公式转移的是同一个几何位置，而非三个无关点。',
      '上半平面由虚部为正的复数组成，测地线是竖直射线或圆心在实轴上的半圆。',
      '凯莱变换 C(z)=(z−i)/(z+i) 把上半平面映到单位圆盘。',
      '逆变换为 C⁻¹(w)=i(1+w)/(1−w)，实轴对应理想边界。',
      '庞加莱模型便于看角度，克莱因模型便于看直线关联，上半平面便于计算。',
      '选择合适模型能简化问题，但底层双曲几何始终不变。',
    ],
  },
  'hyperbolic-distance': {
    id: 'hyperbolic-distance',
    title: 'Logarithmic distance and hyperbolic circles',
    english:
      'Hyperbolic distance becomes especially transparent on a vertical geodesic in the upper half-plane. For points i a and i b with positive a and b, the distance is the absolute value of the logarithm of b over a. Equal distances therefore mean equal ratios, not equal Euclidean vertical gaps. Moving toward the real axis makes Euclidean steps represent ever larger hyperbolic distances. The general half-plane formula is hyperbolic cosine of d of z, w equals one plus the squared modulus of z minus w, divided by two times the imaginary parts of z and w. In the Poincaré disk, the corresponding formula has denominator one minus the squared modulus of z, times one minus the squared modulus of w. These formulas are different coordinate expressions of the same intrinsic distance. Now fix two points on a vertical line. Their hyperbolic midpoint must make the two logarithmic distances equal. Solving that equation gives height square root of a b, the geometric mean. For a equals one half and b equals two, the midpoint is i, and the total distance is logarithm four, approximately one point three eight six three. The midpoint is not the Euclidean arithmetic mean. Circles reveal another surprise. A hyperbolic circle in the upper half-plane is still a Euclidean circle, but the hyperbolic center and Euclidean center are different. If the hyperbolic center is a plus i b and the radius is R, the Euclidean center is a plus i b hyperbolic cosine R, while the Euclidean radius is b hyperbolic sine R. Thus the Euclidean center lies above the hyperbolic center. Switch to circle mode and change the radius. Every blue point has the same hyperbolic distance R from the marked center, despite the asymmetric Euclidean appearance. Distance, midpoint, and circle formulas all express the same geometry.',
    chinese: [
      '在上半平面的竖直测地线上，双曲距离最容易理解。',
      '点 ia 与 ib 的距离为 |ln(b/a)|，所以等距离对应等比，而非等欧氏间距。',
      '越靠近实轴，相同的欧氏步长代表越大的双曲距离。',
      '一般公式为 cosh d(z,w)=1+|z−w|²/(2 Im(z)Im(w))。',
      '圆盘模型也有相应公式；不同坐标表达式描述相同的内蕴距离。',
      '竖直两点的双曲中点要求两段对数距离相等。',
      '解得中点高度为 √(ab)，也就是几何平均，而非欧氏算术平均。',
      '当 a=1/2、b=2 时，中点为 i，总距离 ln4≈1.3863。',
      '双曲圆在上半平面中仍是欧氏圆，但两种圆心并不相同。',
      '若双曲圆心为 a+ib、半径为 R，欧氏圆心为 a+ib cosh R。',
      '欧氏半径为 b sinh R，因此欧氏圆心位于双曲圆心上方。',
      '切换到圆模式并改变半径：所有蓝色点到双曲圆心的距离都等于 R。',
    ],
  },
  'hyperbolic-isometries': {
    id: 'hyperbolic-isometries',
    title: 'Three types of isometry',
    english:
      'An isometry preserves every hyperbolic distance. In the upper half-plane, orientation-preserving isometries are real Möbius transformations z maps to a z plus b, divided by c z plus d, with real coefficients and positive determinant. Rescaling all coefficients does not change the map, so after normalization the group is P S L two R. Fixed points provide a geometric classification into three types. An elliptic isometry has one fixed point inside the hyperbolic plane. Its orbits rotate around that interior point. In the demonstration, rotation in the disk corresponds to a map fixing i in the half-plane. No ideal boundary point is fixed. A parabolic isometry has exactly one fixed point, and that point lies on the ideal boundary. The standard example is z maps to z plus one, fixing infinity. Points slide along horocycles, which appear as horizontal lines in this normalization. It behaves like a limiting rotation whose center has escaped to infinity. A hyperbolic isometry has two distinct ideal fixed points. The geodesic joining them is invariant, and the map translates points along it. In standard form, z maps to lambda z with positive lambda not equal to one, fixing zero and infinity. Its translation length is the absolute value of logarithm lambda. For lambda equals two, that length is logarithm two, approximately zero point six nine three one. The Möbius example three z plus one over z plus three has fixed points one and minus one, with translation length logarithm two. Elliptic, parabolic, and hyperbolic therefore describe rotation, ideal translation, and geodesic translation. Switch among the three controls and follow the moving points: the fixed-point pattern tells you the geometry of the entire transformation.',
    chinese: [
      '等距变换保持所有双曲距离；上半平面的保向等距变换是实莫比乌斯变换。',
      '系数同乘非零常数不改变映射，规范化后所得群为 PSL(2,R)。',
      '不动点把等距变换分成椭圆型、抛物型和双曲型三类。',
      '椭圆型在双曲平面内部有一个不动点，轨道绕该内部点旋转。',
      '演示中的圆盘旋转对应上半平面中固定 i 的映射，没有理想边界不动点。',
      '抛物型只有一个不动点，并且位于理想边界。',
      '标准例子 z↦z+1 固定 ∞，点沿水平极限圆滑动。',
      '双曲型有两个不同的理想不动点，并保持连接它们的测地线不变。',
      '标准形式 z↦λz 固定 0 和 ∞，平移长度为 |lnλ|。',
      '当 λ=2 时，平移长度为 ln2≈0.6931。',
      '例子 f(z)=(3z+1)/(z+3) 的不动点为 ±1，平移长度也是 ln2。',
      '切换三种控制并观察轨道：不动点模式决定整个变换的几何性质。',
    ],
  },
};
