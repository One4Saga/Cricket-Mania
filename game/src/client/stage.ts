/**
 * The ground: an original, procedurally built venue (no external assets; REQ-080). Geometry from the sim's Law
 * dimensions; the boundary radius from the venue profile. Budget-conscious for integrated graphics: a few draw calls,
 * one shadow-casting light with a tight frustum around the pitch.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GEOMETRY as G, DEFAULT_VENUE, type Vec3 } from '../sim';
import { toThree } from './coords';

function stripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f8a3c' : '#479843'; g.fillRect(0, i * 32, 256, 32); }
  const img = g.getImageData(0, 0, 256, 256);
  const px = img.data;
  for (let i = 0; i < px.length; i += 4) { const n = (((i * 2654435761) >>> 24) & 15) - 8; px[i] = px[i]! + n; px[i + 1] = px[i + 1]! + n; px[i + 2] = px[i + 2]! + n; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 9); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function flatRect(scene: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, z: number, color: number, receive = true) {
  const geo = new THREE.PlaneGeometry(Math.abs(y1 - y0), Math.abs(x1 - x0));
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
  m.rotation.x = -Math.PI / 2;
  toThree([(x0 + x1) / 2, (y0 + y1) / 2, z], m.position);
  m.receiveShadow = receive;
  scene.add(m);
  return m;
}

export interface Stage { scene: THREE.Scene; sun: THREE.DirectionalLight; stumpsAt: (x: number) => THREE.Group; strikerWicket: THREE.Group }

export function buildStage(): Stage {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a9cfe6');
  scene.fog = new THREE.Fog('#a9cfe6', 140, 320);

  const hemi = new THREE.HemisphereLight('#dbefff', '#3c5a2c', 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4dd', 2.2);
  sun.position.copy(toThree([2, -25, 40])); sun.target.position.copy(toThree([12, 0, 0]));
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 10; sc.far = 90;
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  // outfield (beyond the rope too), centred on the middle of the pitch
  const [cx, cy] = DEFAULT_VENUE.centre;
  const field = new THREE.Mesh(new THREE.CircleGeometry(DEFAULT_VENUE.boundaryRadius + 9, 96),
    new THREE.MeshLambertMaterial({ map: stripeTexture() }));
  field.rotation.x = -Math.PI / 2; toThree([cx, cy, 0], field.position); field.receiveShadow = true; scene.add(field);

  // boundary rope
  const rope = new THREE.Mesh(new THREE.TorusGeometry(DEFAULT_VENUE.boundaryRadius, 0.12, 6, 160),
    new THREE.MeshLambertMaterial({ color: '#f4f1ea' }));
  rope.rotation.x = -Math.PI / 2; toThree([cx, cy, 0.08], rope.position); scene.add(rope);

  // fielding-restriction area (FPC 28.7.2.1): 30-yard semicircles centred on each middle stump, joined by
  // straight lines parallel to the pitch — drawn as white discs on that outline
  const dots = new THREE.Group();
  const dotGeo = new THREE.CircleGeometry(0.18, 8), dotMat = new THREE.MeshBasicMaterial({ color: '#f4f1ea' });
  const r30 = 27.43, outline: Vec3[] = [];
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + Math.PI * i / 24; outline.push([G.batterStumpsX + r30 * Math.cos(a), r30 * Math.sin(a), 0.02]); }
  for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + Math.PI * i / 24; outline.push([G.bowlerStumpsX + r30 * Math.cos(a), r30 * Math.sin(a), 0.02]); }
  for (const s of [-1, 1]) for (let i = 1; i < 8; i++) outline.push([G.bowlerStumpsX + (G.batterStumpsX - G.bowlerStumpsX) * i / 8, s * r30, 0.02]);
  // one instanced draw call for all 64 discs (was 64 meshes - the largest share of the stage's draw calls; PERF-V)
  const inst = new THREE.InstancedMesh(dotGeo, dotMat, outline.length), mtx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  outline.forEach((p, i) => inst.setMatrixAt(i, mtx.compose(toThree(p), q, new THREE.Vector3(1, 1, 1))));
  dots.add(inst); scene.add(dots);

  // pitch strip and creases (Laws 6-7)
  flatRect(scene, G.bowlerStumpsX - 1.6, G.batterStumpsX + 1.6, -G.pitchHalfWidth, G.pitchHalfWidth, 0.01, 0xcdb683);
  const white = 0xf8f8f4, lineW = 0.05;
  // all crease lines in one merged mesh (one draw call; was 8 meshes)
  const creases = new THREE.Group();
  for (const x of [0, G.batterCreaseX]) flatRect(creases, x - lineW / 2, x + lineW / 2, -1.83, 1.83, 0.012, white, false);   // popping creases
  for (const x of [G.bowlerStumpsX, G.batterStumpsX]) flatRect(creases, x - lineW / 2, x + lineW / 2, -1.32, 1.32, 0.012, white, false); // bowling creases
  for (const s of [-1, 1]) {                                                                                       // return creases
    flatRect(creases, G.bowlerStumpsX - 1.22, 0, s * 1.32 - lineW / 2, s * 1.32 + lineW / 2, 0.012, white, false);
    flatRect(creases, G.batterStumpsX, G.batterCreaseX + 2.44, s * 1.32 - lineW / 2, s * 1.32 + lineW / 2, 0.012, white, false);
  }
  creases.updateMatrixWorld(true);
  const lines = mergeGeometries(creases.children.map(c => { const m = c as THREE.Mesh; return m.geometry.clone().applyMatrix4(m.matrixWorld); }));
  scene.add(new THREE.Mesh(lines, new THREE.MeshLambertMaterial({ color: white })));

  // stands: an original low-poly bowl with a coloured fascia
  const standGeo = new THREE.CylinderGeometry(DEFAULT_VENUE.boundaryRadius + 34, DEFAULT_VENUE.boundaryRadius + 14, 16, 64, 1, true);
  const stands = new THREE.Mesh(standGeo, new THREE.MeshLambertMaterial({ color: '#7d8796', side: THREE.BackSide }));
  toThree([cx, cy, 8], stands.position); scene.add(stands);
  const fascia = new THREE.Mesh(new THREE.CylinderGeometry(DEFAULT_VENUE.boundaryRadius + 14.2, DEFAULT_VENUE.boundaryRadius + 14.2, 1.4, 64, 1, true),
    new THREE.MeshLambertMaterial({ color: '#1f6f8b', side: THREE.BackSide }));
  toThree([cx, cy, 0.7], fascia.position); scene.add(fascia);

  // sightscreens behind each end
  for (const [x, flip] of [[G.bowlerStumpsX - 70, 1], [G.batterStumpsX + 64, -1]] as const) {
    const scr = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.4), new THREE.MeshLambertMaterial({ color: '#f2f2ee' }));
    toThree([x, 0, 3.2], scr.position); scr.rotation.y = flip > 0 ? 0 : Math.PI; scene.add(scr);
  }

  const stumpMat = new THREE.MeshLambertMaterial({ color: '#efe6cf' });
  const stumpGeo = new THREE.CylinderGeometry(0.019, 0.019, G.stumpHeight, 10);
  const bailGeo = new THREE.BoxGeometry(0.11, 0.02, 0.02);
  const stumpsAt = (x: number) => {
    const g = new THREE.Group();
    for (const y of [-G.stumpHalfWidth + 0.019, 0, G.stumpHalfWidth - 0.019]) {
      const s = new THREE.Mesh(stumpGeo, stumpMat); toThree([x, y, G.stumpHeight / 2], s.position); s.castShadow = true; g.add(s);
    }
    for (const y of [-0.057, 0.057]) { const b = new THREE.Mesh(bailGeo, stumpMat); toThree([x, y, G.stumpHeight + 0.012], b.position); g.add(b); }
    scene.add(g); return g;
  };
  stumpsAt(G.bowlerStumpsX); const strikerWicket = stumpsAt(G.batterStumpsX);
  return { scene, sun, stumpsAt, strikerWicket };
}

export const sim = (p: Vec3) => toThree(p);
