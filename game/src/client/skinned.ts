/**
 * VIG-001 — Visual Integration Prototype: the VQP-001 skinned characters inside the playable game.
 *
 * Rules (Founder reviews 20-21):
 * - The simulation stays authoritative. The bowler's clip is time-warped so its release frame IS the simulation's
 *   release (t = 0) and placed so its ball is at the simulation's release point. The batter's visible bat IS the
 *   simulation's bat (BatView); the skinned body is posed from authored clips and its arms are solved onto that bat
 *   (two-bone IK) every frame.
 * - Information-honest timing: the batter's trigger and backlift are timed from the bowler's release (which the batter
 *   sees); the downswing only from the swing actually made.
 * - Unsupported cases stay on the classic figures and are listed in VIG-LIMITS (spin bowlers, keeper, fielders,
 *   non-striker, running, back-foot strokes use the front-foot clips).
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { BatFrame, Vec3 } from '../sim';
import { toThree } from './coords';

export const VIG_LIMITS = [
  'Spin bowlers still use the classic figure (finger- and wrist-spin actions are not authored yet).',
  'Keeper, fielders, umpire and non-striker are classic figures; the striker uses the classic figure while running.',
  'Batting clips: forward defence; straight drive (used for all drives and lofts); back-foot defence (used for every back-foot stroke until the pull and cut exist).',
  'After the follow-through the bowler becomes the classic fielding figure.',
];

/** The model files are embedded glTF JSON (artifact hosts can block binary fetches); decode into an in-memory GLB. */
async function loadEmbeddedGltf(url: string): Promise<GLTF> {
  const json = await (await fetch(url)).json() as { buffers: { uri?: string; byteLength: number }[] };
  const uri = json.buffers[0]!.uri!; delete json.buffers[0]!.uri;
  const bin = Uint8Array.from(atob(uri.slice(uri.indexOf(',') + 1)), c => c.charCodeAt(0));
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = (enc.length + 3) & ~3, binLen = (bin.length + 3) & ~3, total = 12 + 8 + jsonLen + 8 + binLen;
  const glb = new Uint8Array(total), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true); glb.fill(0x20, 20, 20 + jsonLen); glb.set(enc, 20);
  const b0 = 20 + jsonLen; dv.setUint32(b0, binLen, true); dv.setUint32(b0 + 4, 0x004e4942, true); glb.set(bin, b0 + 8);
  return new GLTFLoader().parseAsync(glb.buffer, '');
}

interface Markers { fps: number; start_t: number; events: Record<string, number>; contacts: { foot: string; on: number; pos: number[] }[];
  release?: { ballCentre: number[] }; measures: { f: number; hands: number[] }[] }
export interface CharAssets { bowler: GLTF; bowlerMk: Markers; batter: GLTF; batterMk: Markers; drive: GLTF; driveMk: Markers; backdef: GLTF; backdefMk: Markers }

/**
 * Game characters (PERF-V): each is ONE skinned mesh with ONE vertex-coloured material, built from the review models
 * by tools/character/make_game_lod.py (equipment skinned to its bone and merged). `lod` 0 = full detail (33k / 27k),
 * 1 = ~9k, 2 = ~2.5k. `review: true` loads the original multi-object review models instead (for comparison).
 */
export async function loadCharacters(opts: { lod?: 0 | 1 | 2; review?: boolean } = {}): Promise<CharAssets> {
  const vqp = new URL('./vqp/', location.href).href, vig = new URL('./vig/', location.href).href, lod = opts.lod ?? 0;
  const j = (n: string) => fetch(vqp + n).then(r => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.json() as Promise<Markers>; });
  const files = opts.review
    ? [vqp + 'cricketer_anim.gltf.json', vqp + 'cricketer_anim_batter.gltf.json', vqp + 'cricketer_anim_batter_drive.gltf.json', vqp + 'cricketer_anim_batter_backdef.gltf.json']
    : [vig + `bowler_lod${lod}.gltf.json`, vig + `batter_lod${lod}.gltf.json`, vig + 'batter_drive_anim.gltf.json', vig + 'batter_backdef_anim.gltf.json'];
  const [bowler, bowlerMk, batter, batterMk, drive, driveMk, backdef, backdefMk] = await Promise.all([
    loadEmbeddedGltf(files[0]!), j('cricketer_anim_markers.json'),
    loadEmbeddedGltf(files[1]!), j('cricketer_anim_batter_markers.json'),
    loadEmbeddedGltf(files[2]!), j('cricketer_anim_batter_drive_markers.json'),
    loadEmbeddedGltf(files[3]!), j('cricketer_anim_batter_backdef_markers.json'),
  ]);
  return { bowler, bowlerMk, batter, batterMk, drive, driveMk, backdef, backdefMk };
}

/** Blender Z-up metres -> three.js (the exporter's +Y-up convention): (x, y, z) -> (x, z, -y). */
const fromBlender = (p: number[], out = new THREE.Vector3()) => out.set(p[0]!, p[2]!, -p[1]!);

function prepare(root: THREE.Object3D, hide: string[]) {
  root.traverse(o => {
    if (hide.includes(o.name)) o.visible = false;
    const m = o as THREE.Mesh;
    if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; }   // skinned bounds do not follow the animation
  });
}

// ------------------------------------------------------------------ bowler
export class SkinnedBowler {
  readonly root: THREE.Object3D;
  private mixer: THREE.AnimationMixer; private action: THREE.AnimationAction;
  private ballNode: THREE.Object3D | null; private dur: number;
  private release = new THREE.Vector3();   // clip ball centre at release, model space
  private firstStride: number; private t0: number; private releaseT: number; private ankleZ: number;
  constructor(a: CharAssets, scene: THREE.Object3D) {
    this.root = skClone(a.bowler.scene); prepare(this.root, []);
    this.ballNode = this.root.getObjectByName('Ball') ?? null; if (this.ballNode) this.ballNode.visible = false;
    const clip = a.bowler.animations[0]!; this.dur = clip.duration;
    this.mixer = new THREE.AnimationMixer(this.root); this.action = this.mixer.clipAction(clip); this.action.play();
    const mk = a.bowlerMk; this.t0 = mk.start_t; this.releaseT = mk.events.BR! / mk.fps;
    fromBlender(mk.release!.ballCentre, this.release);
    // the first stride (same foot to same foot): run-ups longer than the clip play it slower, as a bowler accelerating
    // away from his mark. (Looping did not work: the clip's run-up is not periodic - it has a gather bound.)
    const c = mk.contacts, i = c.findIndex((x, k) => k > 0 && x.foot === c[0]!.foot);
    this.firstStride = (c[i]!.on - c[0]!.on) / mk.fps;
    this.releaseHeight = this.release.y;
    // the front foot's ankle at release, relative to the model (to place the foot by the front-foot call)
    this.action.time = this.releaseT; this.mixer.update(0); this.root.updateMatrixWorld(true);
    const ff = this.root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('foot.L'))!;
    const v = new THREE.Vector3(); ff.getWorldPosition(v); this.ankleZ = v.z - this.root.position.z;
    scene.add(this.root);
  }
  readonly releaseHeight: number;
  /**
   * @param t simulation time (0 = release) @param releaseSim the simulation's release point @param arm bowling arm
   * @param overstep the front-foot call: legal = heel lands just behind the popping crease, overstep = visibly over it
   */
  update(t: number, releaseSim: Vec3, arm: 'R' | 'L', runup: number, overstep = false) {
    const tt = Math.max(-runup, t), a = this.firstStride, extra = Math.max(0, runup - this.releaseT);
    let ct = this.releaseT + tt;
    if (extra > 0 && tt < -this.releaseT + a) ct = (tt + runup) / (a + extra) * a;   // slower first stride
    this.action.time = Math.max(0, Math.min(ct, this.dur - 1e-3)); this.mixer.update(0);
    const s = arm === 'L' ? -1 : 1;                       // left-armers: mirror image of the right-arm action
    this.root.scale.set(s, 1, 1);
    const R = toThree(releaseSim);
    // Popping crease = three.js z 0. Heel ~0.07 m behind the ankle. Legal: heel 3 cm behind the line; overstep: 10 cm over.
    // The ball is drawn in the hand until release, then at the simulation's release point (a <20 cm jump at ~35 m/s).
    const ankle = (overstep ? 0.10 : -0.03) + 0.07;
    this.root.position.set(R.x - s * this.release.x, 0, ankle - this.ankleZ);
    this.root.visible = true;
  }
  /** Where the ball is drawn before release (the clip's ball, in the bowling hand). */
  ballWorld(out: THREE.Vector3) { this.root.updateMatrixWorld(true); return this.ballNode ? this.ballNode.getWorldPosition(out) : out; }
  hide() { this.root.visible = false; }
}

// ------------------------------------------------------------------ batter
/** Right-handed orthonormal basis (columns: width, back, toe) of a bat from its toe and back directions. */
function basis(toe: THREE.Vector3, back: THREE.Vector3): THREE.Matrix4 {
  const z = toe.clone().normalize(), y = back.clone().addScaledVector(z, -back.dot(z)).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Matrix4().makeBasis(x, y, z);
}
/** The clip bat's local axes from its geometry: the longest extent is the blade (the toe is the far end from the hands,
 *  where the origin is); the thinnest is the thickness; the back is checked against the authored face (below). */
function batLocalAxes(node: THREE.Object3D): { toe: THREE.Vector3; back: THREE.Vector3 } | null {
  const pts: THREE.Vector3[] = [], inv = node.matrixWorld.clone().invert();
  node.updateMatrixWorld(true);
  node.traverse(o => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const pos = m.geometry.getAttribute('position'), rel = inv.clone().multiply(m.matrixWorld);
    for (let i = 0; i < pos.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(rel));
  });
  if (!pts.length) return null;
  const box = new THREE.Box3().setFromPoints(pts), size = box.getSize(new THREE.Vector3());
  const ax = [0, 1, 2].sort((i, j) => size.getComponent(j) - size.getComponent(i));   // longest .. thinnest
  const unit = (i: number, sgn: number) => new THREE.Vector3().setComponent(i, sgn);
  const L = ax[0]!, T = ax[2]!;
  const toe = unit(L, Math.abs(box.max.getComponent(L)) > Math.abs(box.min.getComponent(L)) ? 1 : -1);
  const blade = pts.filter(p => Math.abs(p.getComponent(L)) > 0.3);                // blade only (not the handle)
  const mid = (box.max.getComponent(T) + box.min.getComponent(T)) / 2;
  const mean = blade.reduce((a, p) => a + p.getComponent(T), 0) / Math.max(1, blade.length);
  // Verified against the authoring (animate_batting.py defence contact key, face F = (0.05,-0.92,-0.30) in Blender):
  // the side the blade-region vertices lean toward is the FACE, not the back (the spine bevels the back corners away),
  // so the back is the opposite side. The first version had this inverted (gloves turned ~180 deg on the handle).
  return { toe, back: unit(T, mean > mid ? -1 : 1) };
}
const GRIP_TOP = 0.035, GRIP_BOTTOM = -0.055, PALM_OFF = 0.045;   // fallback only (no clip bat): the r1-r3 fixed grip offsets
type ClipName = 'defence' | 'drive' | 'backdef';
const EV = { trigger: 0.55, backlift: 0.80, contact: 1.08, end: 2.0 };   // clip seconds (both clips share them)

export class SkinnedBatter {
  readonly root: THREE.Object3D;
  private mixer: THREE.AnimationMixer; private act: Record<ClipName, THREE.AnimationAction>;
  private handsAt: Record<ClipName, { stance: THREE.Vector3; contact: THREE.Vector3 }>;
  private bones: Record<string, THREE.Bone> = {};
  private batAct: Record<ClipName, THREE.AnimationAction | null>;
  private batNode: THREE.Object3D | null = null;
  private batAxes: { toe: THREE.Vector3; back: THREE.Vector3 } | null = null;
  readonly ikErr = { L: 0, R: 0 };
  /** Grip check: angle (deg) between each glove's orientation on the real bat and on the authored bat (0 = same grip). */
  readonly gripErrDeg = { L: 0, R: 0 };
  /** How far (deg) the real bat is turned from the clip's bat this frame: the wrist correction the grip needed. */
  gripCorrectionDeg = 0;
  /** 0 = the clip's bat is drawn (before the swing), 1 = the authoritative bat; blended during the early downswing. */
  drawK = 1;
  constructor(a: CharAssets, scene: THREE.Object3D) {
    this.root = skClone(a.batter.scene); prepare(this.root, ['Bat']);
    this.mixer = new THREE.AnimationMixer(this.root);
    const body = (g: GLTF) => g.animations.find(c => c.name === 'Cricketer') ?? g.animations[0]!;
    this.act = { defence: this.mixer.clipAction(body(a.batter)), drive: this.mixer.clipAction(body(a.drive).clone()), backdef: this.mixer.clipAction(body(a.backdef).clone()) };
    for (const x of Object.values(this.act)) { x.play(); x.weight = 0; }
    // the clip's own (hidden) bat is animated too: the grip is copied from it, relative to the bat (see update)
    const batClip = (g: GLTF) => g.animations.find(c => c.name === 'Bat');
    const bc = { defence: batClip(a.batter), drive: batClip(a.drive), backdef: batClip(a.backdef) };
    this.batAct = Object.fromEntries(Object.entries(bc).map(([k, c]) => [k, c ? this.mixer.clipAction(c.clone()) : null])) as Record<ClipName, THREE.AnimationAction | null>;
    for (const x of Object.values(this.batAct)) if (x) { x.play(); x.weight = 0; }
    this.batNode = this.root.getObjectByName('Bat') ?? null;
    if (this.batNode) this.batAxes = batLocalAxes(this.batNode);
    // The clips are authored with the bowler at +z and the off side at -x; in the game the bowler is at -z and a
    // right-hander's off side at +x (coords.ts). A half turn about the vertical maps one onto the other and keeps him a
    // real right-hander. (Without it - VIG r1/r2 - he faced his own stumps.)
    this.root.rotation.y = Math.PI;
    const turn = (v: THREE.Vector3) => v.set(-v.x, v.y, -v.z);
    const hands = (mk: Markers) => ({ stance: turn(fromBlender(mk.measures[0]!.hands)), contact: turn(fromBlender(mk.measures[Math.round(EV.contact * mk.fps)]!.hands)) });
    this.handsAt = { defence: hands(a.batterMk), drive: hands(a.driveMk), backdef: hands(a.backdefMk) };
    this.root.traverse(o => { if ((o as THREE.Bone).isBone) this.bones[o.name] = o as THREE.Bone; });
    scene.add(this.root);
  }

  /**
   * @param t sim time (0 = release) @param ts swing start (null = no stroke yet) @param tc contact time (actual or planned)
   * @param stride 0..1 the authoritative step @param f the authoritative bat frame at t @param handsStance sim hands in stance
   */
  update(t: number, shot: string | null, ts: number | null, tc: number | null, stride: number, f: BatFrame, handsStance: Vec3, handsContact: Vec3 | null, foot: 'front' | 'back' = 'front') {
    // back foot: the back-foot defence clip (also for back-foot attacking strokes until the pull/cut exist)
    const clip: ClipName = foot === 'back' ? 'backdef' : shot === 'defend' || shot === null ? 'defence' : 'drive';
    for (const [k, x] of Object.entries(this.act)) x.weight = k === clip ? 1 : 0;
    for (const [k, x] of Object.entries(this.batAct)) if (x) x.weight = k === clip ? 1 : 0;
    // trigger and backlift from the bowler's release (visible to the batter), the downswing from the actual swing
    const pre = t < -0.2 ? 0.3 : t < 0.25 ? 0.35 + (EV.backlift - 0.35) * (t + 0.2) / 0.45 : EV.backlift;
    let ct = pre;
    if (ts !== null && tc !== null && t >= ts) {
      ct = t < tc ? EV.backlift + (EV.contact - EV.backlift) * (t - ts) / Math.max(0.02, tc - ts)
        : Math.min(EV.end, EV.contact + (t - tc));
    }
    this.act[clip].time = ct; if (this.batAct[clip]) this.batAct[clip]!.time = ct; this.mixer.update(0);
    // place: the clip's hands on the simulation's hands - stance anchor blending to the contact anchor with the step
    const ha = this.handsAt[clip], S = toThree(handsStance), C = toThree(handsContact ?? handsStance);
    const ax = S.x - ha.stance.x, az = S.z - ha.stance.z, bx = C.x - ha.contact.x, bz = C.z - ha.contact.z;
    const u = handsContact ? stride : 0;
    this.root.position.set(ax + (bx - ax) * u, 0, az + (bz - az) * u);
    this.root.visible = true;
    this.root.updateMatrixWorld(true);
    // Which bat is drawn: before the swing the clip's own bat (a natural backlift: the simulation's resting bat is a
    // simple pendulum held flat, face down, which no batter does); from the swing start it blends into the authoritative
    // bat, completing at 60% of the way to contact, so contact is drawn exactly as computed. The ball cannot reach the
    // bat before the swing, so this changes presentation only. drawK: 1 = the authoritative bat is drawn.
    // After contact the ball has gone, so the follow-through returns to the clip's (the simulation's pendulum keeps rotating
    // past what any batter does), over 0.15 s. The authoritative bat is drawn exactly from 60% of the downswing to contact.
    const k = ts === null || tc === null || t < ts ? 0
      : t <= tc ? Math.min(1, (t - ts) / Math.max(0.01, 0.6 * (tc - ts)))
      : Math.max(0, 1 - (t - tc) / 0.15);
    this.drawK = k * k * (3 - 2 * k);
    // The authored grip, relative to the authored bat: each wrist's world orientation and the clip bat's frame, before IK.
    const qWrist = { L: this.bone('wrist.L').getWorldQuaternion(new THREE.Quaternion()), R: this.bone('wrist.R').getWorldQuaternion(new THREE.Quaternion()) };
    let clipBasis: THREE.Matrix4 | null = null;
    // and each wrist's position in the clip bat's frame (the authored grip's hand placement, r4: no fixed offsets)
    const wristLocal: { L: THREE.Vector3; R: THREE.Vector3 } | null = this.batNode && this.batAxes ? { L: new THREE.Vector3(), R: new THREE.Vector3() } : null;
    if (this.batNode && this.batAxes && wristLocal) {
      const q = this.batNode.getWorldQuaternion(new THREE.Quaternion());
      clipBasis = basis(this.batAxes.toe.clone().applyQuaternion(q), this.batAxes.back.clone().applyQuaternion(q));
      const Hc0 = this.batNode.getWorldPosition(new THREE.Vector3()), inv = clipBasis.clone().transpose();
      for (const side of ['L', 'R'] as const) this.bone(`wrist.${side}`).getWorldPosition(wristLocal[side]).sub(Hc0).applyMatrix4(inv);
    }
    // the drawn bat: clip bat blended into the authoritative bat
    let H = toThree(f.H), up = toThree([-f.b[0], -f.b[1], -f.b[2]]).normalize(), back = toThree([-f.n0[0], -f.n0[1], -f.n0[2]]).normalize();
    if (this.batNode && this.batAxes && clipBasis) {   // the modelled bat is always drawn, exactly on the authoritative bat once k = 1
      const Hc = this.batNode.getWorldPosition(new THREE.Vector3());
      const qc = new THREE.Quaternion().setFromRotationMatrix(clipBasis), qs = new THREE.Quaternion().setFromRotationMatrix(basis(up.clone().negate(), back));
      const qd = qc.slerp(qs, this.drawK), m = new THREE.Matrix4().makeRotationFromQuaternion(qd);
      const ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(); m.extractBasis(ex, ey, ez);
      H = Hc.lerp(H, this.drawK); up = ez.clone().negate(); back = ey;
      // show the clip bat at the drawn transform (its node frame from the bat basis and its local axes)
      const qLocal = new THREE.Quaternion().setFromRotationMatrix(basis(this.batAxes.toe, this.batAxes.back));
      const qNode = qd.clone().multiply(qLocal.invert());
      this.batNode.parent!.updateMatrixWorld(true);
      const pInv = this.batNode.parent!.matrixWorld.clone().invert(), qp = this.batNode.parent!.getWorldQuaternion(new THREE.Quaternion());
      this.batNode.position.copy(H.clone().applyMatrix4(pInv)); this.batNode.quaternion.copy(qp.invert().multiply(qNode));
      this.batNode.visible = true; this.batNode.updateMatrixWorld(true);
    } else if (this.batNode) this.batNode.visible = false;
    // arms onto the drawn bat
    const drawnBasis = basis(up.clone().negate(), back);
    for (const side of ['L', 'R'] as const) {
      const T = wristLocal ? wristLocal[side].clone().applyMatrix4(drawnBasis).add(H)
        : H.clone().addScaledVector(up, side === 'L' ? GRIP_TOP : GRIP_BOTTOM).addScaledVector(back, PALM_OFF);   // no clip bat
      this.ikErr[side] = this.solveArm(side, T);
    }
    // Grip: turn each wrist so the glove holds the REAL bat exactly as it held the authored bat (the rotation taking the
    // authored bat's frame to the real bat's frame, applied to the authored wrist). Without this the wrists kept the
    // clip's orientation relative to the forearm, and the gloves sat crooked whenever the real bat was angled differently.
    if (clipBasis) {
      const simBasis = basis(up.clone().negate(), back);   // the drawn bat's frame
      const D = new THREE.Quaternion().setFromRotationMatrix(simBasis.clone().multiply(clipBasis.clone().transpose()));
      this.gripCorrectionDeg = THREE.MathUtils.radToDeg(2 * Math.acos(Math.min(1, Math.abs(D.w))));
      for (const side of ['L', 'R'] as const) {
        const w = this.bone(`wrist.${side}`), target = D.clone().multiply(qWrist[side]);
        w.parent!.getWorldQuaternion(this.qp);
        w.quaternion.copy(this.qp.invert().multiply(target)); w.updateMatrixWorld(true);
        this.gripErrDeg[side] = THREE.MathUtils.radToDeg(w.getWorldQuaternion(new THREE.Quaternion()).angleTo(target));
      }
    }
  }

  private v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  private q = new THREE.Quaternion(); private qp = new THREE.Quaternion(); private qb = new THREE.Quaternion();
  /** Two-bone IK in world space: bend the elbow to the needed angle, then aim the upper arm. Returns residual (m). */
  private solveArm(side: 'L' | 'R', T: THREE.Vector3): number {
    const up = this.bone(`upperarm01.${side}`), lo = this.bone(`lowerarm01.${side}`), wr = this.bone(`wrist.${side}`);
    const [S, E, W, tmp] = this.v as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
    up.getWorldPosition(S); lo.getWorldPosition(E); wr.getWorldPosition(W);
    const a = E.distanceTo(S), b = W.distanceTo(E);
    const c = THREE.MathUtils.clamp(T.distanceTo(S), Math.abs(a - b) + 1e-4, a + b - 1e-4);
    // 1) elbow: rotate the forearm about the elbow's bend axis until |W - S| = c
    const n = tmp.subVectors(E, S).cross(W.clone().sub(E));
    if (n.lengthSq() < 1e-10) n.set(1, 0, 0); n.normalize();
    const cur = S.clone().sub(E).angleTo(W.clone().sub(E)), want = Math.acos(THREE.MathUtils.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1));
    for (const sgn of [1, -1]) {
      const W2 = W.clone().sub(E).applyAxisAngle(n, sgn * (cur - want)).add(E);
      if (Math.abs(W2.distanceTo(S) - c) < 1e-3 || sgn === -1) { this.rotateWorld(lo, this.q.setFromAxisAngle(n, sgn * (cur - want))); break; }
    }
    // 2) shoulder: aim shoulder->wrist at the target
    wr.getWorldPosition(W);
    this.q.setFromUnitVectors(W.clone().sub(S).normalize(), T.clone().sub(S).normalize());
    this.rotateWorld(up, this.q);
    wr.getWorldPosition(W);
    return W.distanceTo(T);
  }
  /** Apply a world-space rotation delta to a bone (its children follow). */
  private rotateWorld(bone: THREE.Bone, dq: THREE.Quaternion) {
    bone.parent!.getWorldQuaternion(this.qp); bone.getWorldQuaternion(this.qb);
    const qWorld = dq.clone().multiply(this.qb);
    bone.quaternion.copy(this.qp.invert().multiply(qWorld));
    bone.updateMatrixWorld(true);
  }
  /** GLTFLoader sanitises node names (drops '.'), so look bones up by the sanitised name. */
  private bone(n: string): THREE.Bone {
    const b = this.bones[THREE.PropertyBinding.sanitizeNodeName(n)] ?? this.bones[n];
    if (!b) throw new Error(`VIG-001: bone ${n} not found`); return b;
  }
  hide() { this.root.visible = false; }
}
