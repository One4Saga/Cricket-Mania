/**
 * Placeholder cricketers (simple low-poly figures) and the bat. The bat is drawn FROM the authoritative sim geometry
 * (batFrame) — the same frame the contact test uses (review 10 CTL-003). Animation never decides outcomes.
 */
import * as THREE from 'three';
import { BAT, batFrame, bladePoint, GEOMETRY as G, type Vec3 } from '../sim';
import { toThree } from './coords';

export interface Figure { root: THREE.Group; armR: THREE.Object3D }

export function makeFigure(shirt: string, trousers = '#f3f1ea', height = 1.82): Figure {
  const root = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({ color: '#c99a76' });
  const top = new THREE.MeshLambertMaterial({ color: shirt });
  const legs = new THREE.MeshLambertMaterial({ color: trousers });
  const k = height / 1.82;
  const legGeo = new THREE.CapsuleGeometry(0.075 * k, 0.72 * k, 4, 8);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(legGeo, legs); l.position.set(0.11 * s * k, 0.48 * k, 0); l.castShadow = true; root.add(l); }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17 * k, 0.42 * k, 4, 10), top);
  torso.position.set(0, 1.18 * k, 0); torso.castShadow = true; root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115 * k, 14, 10), skin); head.position.set(0, 1.66 * k, 0); head.castShadow = true; root.add(head);
  const armGeo = new THREE.CapsuleGeometry(0.05 * k, 0.55 * k, 4, 8);
  const armL = new THREE.Mesh(armGeo, top); armL.position.set(-0.24 * k, 1.17 * k, 0); root.add(armL);
  const shoulderR = new THREE.Group(); shoulderR.position.set(0.24 * k, 1.42 * k, 0);
  const armR = new THREE.Mesh(armGeo, top); armR.position.set(0, -0.3 * k, 0); shoulderR.add(armR); root.add(shoulderR);
  return { root, armR: shoulderR };
}

/** Place a figure at a sim ground position, facing a sim direction. */
export function place(f: Figure, p: Vec3, facing: Vec3) {
  toThree([p[0], p[1], 0], f.root.position);
  const d = toThree(facing);
  f.root.rotation.y = Math.atan2(d.x, d.z);
}

/** Bat mesh built in a unit frame; oriented each frame from batFrame(). */
export class BatView {
  readonly blade: THREE.Mesh; readonly handle: THREE.Mesh; readonly group = new THREE.Group();
  private m = new THREE.Matrix4(); private x = new THREE.Vector3(); private y = new THREE.Vector3(); private z = new THREE.Vector3();
  constructor(scene: THREE.Object3D) {
    const bladeLen = BAT.toe - BAT.handle;
    this.blade = new THREE.Mesh(new THREE.BoxGeometry(BAT.halfWidth * 2, bladeLen, 0.045), new THREE.MeshLambertMaterial({ color: '#e7d4a4' }));
    this.handle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, BAT.handle, 8), new THREE.MeshLambertMaterial({ color: '#3a3a3a' }));
    this.blade.castShadow = true;
    this.group.add(this.blade, this.handle); scene.add(this.group);
  }
  update(thDeg: number, aimDeg: number, yLine: number, handsZ: number, handsX?: number) {
    const f = batFrame(thDeg, aimDeg, yLine, handsZ, handsX);
    toThree(f.w, this.x); toThree(f.b, this.y); toThree(f.n0, this.z);
    if (this.x.dot(this.y.clone().cross(this.z)) < 0) this.x.negate();   // sim frame is mirror-handed (coords.ts)
    this.m.makeBasis(this.x, this.y, this.z);
    const mid = (BAT.handle + BAT.toe) / 2;
    toThree(bladePoint(f, mid), this.blade.position); this.blade.quaternion.setFromRotationMatrix(this.m);
    toThree(bladePoint(f, BAT.handle / 2), this.handle.position); this.handle.quaternion.setFromRotationMatrix(this.m);
  }
}

/** Static field placings for M1 (fielding AI is M3). Sim coordinates: [x, y]. */
export const FIELD_M1: [number, number][] = [
  [G.batterStumpsX + 14, 3.5],   // 1st slip area
  [G.batterStumpsX + 13, 6],     // gully
  [G.batterStumpsX - 2, 22],     // point
  [G.batterStumpsX - 14, 24],    // cover
  [G.batterStumpsX - 26, 10],    // mid-off
  [G.batterStumpsX - 26, -10],   // mid-on
  [G.batterStumpsX - 12, -24],   // midwicket
  [G.batterStumpsX + 2, -26],    // square leg
  [G.batterStumpsX + 40, -30],   // fine leg (deep)
];
