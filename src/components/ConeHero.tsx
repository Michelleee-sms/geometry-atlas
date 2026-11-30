import * as THREE from 'three';
import ThreeScene from './ThreeScene';

function build(scene: THREE.Scene) {
  const coneMaterial = new THREE.MeshBasicMaterial({
    color: 0x3b4ed8,
    wireframe: true,
    transparent: true,
    opacity: 0.14,
  });
  const upper = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.4, 48, 12, true), coneMaterial);
  upper.rotation.x = Math.PI;
  upper.position.y = 1.7;
  scene.add(upper);
  const lower = upper.clone();
  lower.rotation.x = 0;
  lower.position.y = -1.7;
  scene.add(lower);

  const m = 0.55;
  const d = 1.1;
  const normal = new THREE.Vector3(-m, 1, 0).normalize();
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 5.4),
    new THREE.MeshStandardMaterial({
      color: 0xc4622d,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      roughness: 1,
    }),
  );
  plane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  plane.position.y = d;
  scene.add(plane);

  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * Math.PI * 2;
    const r = d / (1 - m * Math.cos(t));
    points.push(new THREE.Vector3(r * Math.cos(t), r, r * Math.sin(t)));
  }
  const ellipse = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0xc4622d, linewidth: 2 }),
  );
  scene.add(ellipse);
}

export default function ConeHero() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <ThreeScene build={build} height={420} cameraPosition={[4.6, 2.6, 5.6]} />
    </div>
  );
}
