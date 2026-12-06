/**
 * Articulated placeholder cricketer and procedural animation (M2). Presentation only: animation follows the
 * simulation clock and the authoritative release/bat state; it never decides outcomes (ADR-002).
 *
 * Local frame: the figure faces local +z, up +y; its RIGHT side is local -x (Three.js is right-handed; see coords.ts).
 */
import * as THREE from 'three';
import { BAT, batFrame, type Vec3 } from '../sim';
import { toThree } from './coords';

const geo = {
  limb: new THREE.CapsuleGeometry(1, 1, 3, 8),     // scaled per segment (radius, length)
  head: new THREE.SphereGeometry(1, 14, 10),
  hand: new THREE.SphereGeometry(1, 8, 6),
};
const matCache = new Map<string, THREE.MeshLambertMaterial>();
const mat = (c: string) => { let m = matCache.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c }); matCache.set(c, m); } return m; };

/** A capsule segment hanging from its parent's origin along local -y. */
function seg(parent: THREE.Object3D, r: number, len: number, color: string): THREE.Mesh {
  const m = new THREE.Mesh(geo.limb, mat(color));
  m.scale.set(r, len / 3, r); m.position.y = -len / 2; m.castShadow = true; parent.add(m);   // capsule(1,1) is 3 units tall
  return m;
}

export interface Rig {
  root: THREE.Group; pelvis: THREE.Group; spine: THREE.Group; head: THREE.Mesh;
  shoulder: { L: THREE.Group; R: THREE.Group }; elbow: { L: THREE.Group; R: THREE.Group }; hand: { L: THREE.Mesh; R: THREE.Mesh };
  hip: { L: THREE.Group; R: THREE.Group }; knee: { L: THREE.Group; R: THREE.Group };
  k: number;
}
export interface Kit { shirt: string; trousers?: string; skin?: string; cap?: string; pads?: boolean }

export function makeRig(kit: Kit, height = 1.82): Rig {
  const k = height / 1.82, trousers = kit.trousers ?? '#f3f1ea', skin = kit.skin ?? '#b98a66';
  const root = new THREE.Group();
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95 * k; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const torso = new THREE.Mesh(geo.limb, mat(kit.shirt)); torso.scale.set(0.16 * k, 0.17 * k, 0.12 * k); torso.position.y = 0.3 * k; torso.castShadow = true; spine.add(torso);
  const head = new THREE.Mesh(geo.head, mat(skin)); head.scale.setScalar(0.11 * k); head.position.y = 0.7 * k; head.castShadow = true; spine.add(head);
  if (kit.cap) { const cap = new THREE.Mesh(geo.head, mat(kit.cap)); cap.scale.set(0.118 * k, 0.07 * k, 0.118 * k); cap.position.y = 0.75 * k; spine.add(cap); }
  const mkArm = (side: 1 | -1) => {
    const sh = new THREE.Group(); sh.position.set(0.2 * k * side, 0.52 * k, 0); spine.add(sh);
    seg(sh, 0.045 * k, 0.28 * k, kit.shirt);
    const el = new THREE.Group(); el.position.y = -0.31 * k; sh.add(el);
    seg(el, 0.04 * k, 0.25 * k, skin);
    const hand = new THREE.Mesh(geo.hand, mat(kit.pads ? '#f4f4f4' : skin)); hand.scale.setScalar(0.05 * k); hand.position.y = -0.33 * k; el.add(hand);
    return { sh, el, hand };
  };
  const mkLeg = (side: 1 | -1) => {
    const hp = new THREE.Group(); hp.position.set(0.1 * k * side, 0, 0); pelvis.add(hp);
    seg(hp, 0.07 * k, 0.38 * k, trousers);
    const kn = new THREE.Group(); kn.position.y = -0.45 * k; hp.add(kn);
    seg(kn, 0.06 * k, 0.36 * k, kit.pads ? '#fbfbf6' : trousers);
    return { hp, kn };
  };
  const aL = mkArm(1), aR = mkArm(-1), lL = mkLeg(1), lR = mkLeg(-1);
  return { root, pelvis, spine, head, shoulder: { L: aL.sh, R: aR.sh }, elbow: { L: aL.el, R: aR.el }, hand: { L: aL.hand, R: aR.hand },
    hip: { L: lL.hp, R: lR.hp }, knee: { L: lL.kn, R: lR.kn }, k };
}

/** Place a rig at a sim ground position, facing a sim direction (yaw only). */
export function placeRig(r: Rig, p: Vec3, facing: Vec3) {
  toThree([p[0], p[1], 0], r.root.position);
  const d = toThree(facing); r.root.rotation.y = Math.atan2(d.x, d.z);
}

/** Neutral pose. Angles in radians. Pose code is written as 'positive = limb forward' (shoulder/hip) and
 *  'positive = bend' for elbows/knees as negative; the setters negate because the rig's joints rotate the other way. */
export function rest(r: Rig) {
  r.pelvis.position.y = 0.95 * r.k; r.pelvis.rotation.set(0, 0, 0); r.spine.rotation.set(0, 0, 0);
  for (const s of ['L', 'R'] as const) {
    r.shoulder[s].rotation.set(0, 0, 0); r.elbow[s].rotation.set(0, 0, 0); r.hip[s].rotation.set(0, 0, 0); r.knee[s].rotation.set(0, 0, 0);
  }
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** Ready / walking-in stance for fielders and the non-striker. */
export function poseReady(r: Rig, crouch = 0.4) {
  rest(r);
  r.pelvis.position.y = (0.95 - 0.12 * crouch) * r.k; r.spine.rotation.x = 0.35 * crouch;
  for (const s of ['L', 'R'] as const) { r.hip[s].rotation.x = -(0.45 * crouch); r.knee[s].rotation.x = -(-0.8 * crouch); r.shoulder[s].rotation.x = -(0.5 * crouch); r.elbow[s].rotation.x = -(0.6 * crouch); }
  r.shoulder.L.rotation.z = 0.15; r.shoulder.R.rotation.z = -0.15;
}

/**
 * Wicket-keeper (BMR-002 §5). `rise` 0 = full crouch (run-up), 0.15 = out of the stance on the balls of the feet
 * (delivery stride; SRC-073/074), up to 1 = standing. `handsH` = glove height (m) or null for gloves low between the
 * feet (until the bounce; SRC-076). `give` 0..1 draws the gloves back toward the body at the take.
 * Gloves stay together, fingers down (SRC-077); the pelvis gathers the ball about waist height (SRC-074).
 */
export function poseKeeper(r: Rig, rise = 0, handsH: number | null = null, give = 0) {
  rest(r);
  const u = clamp01(rise);
  r.pelvis.position.y = mix(0.48, 0.92, u) * r.k;                 // full crouch -> standing
  r.spine.rotation.x = mix(0.5, 0.15, u) + 0.12 * give;           // straight back, leaning less as he rises
  const hip = mix(1.5, 0.25, u), knee = mix(2.2, 0.35, u);
  for (const s of ['L', 'R'] as const) { r.hip[s].rotation.x = -(hip); r.knee[s].rotation.x = -(-knee); }
  r.hip.L.rotation.z = mix(0.35, 0.12, u); r.hip.R.rotation.z = -mix(0.35, 0.12, u);   // feet shoulder-width (SRC-075)
  // Gloves: low and together until the bounce, then up to the ball. Arm angle from the shoulder height (spine lean ignored).
  const shoulderY = r.pelvis.position.y + 0.52 * r.k * Math.cos(r.spine.rotation.x), L = 0.6 * r.k;
  const h = handsH ?? 0.12;
  const a = Math.acos(Math.max(-1, Math.min(1, (shoulderY - h) / L))) - r.spine.rotation.x;   // forward from hanging
  for (const s of ['L', 'R'] as const) { r.shoulder[s].rotation.x = -(Math.max(0.2, a) - 0.25 * give); r.elbow[s].rotation.x = -(0.25 + 0.6 * give); }
  r.shoulder.L.rotation.z = -0.22; r.shoulder.R.rotation.z = 0.22;    // hands brought together in front
}

/**
 * Bowler's-end umpire (BMR-002 §6; SRC-079): relaxed, hands clasped in front. Through the delivery stride the head and
 * eyes drop to the popping crease to judge the front foot, then come up to follow the ball. t = sim time from release.
 */
const UMP_IN = 1.1;
export function poseUmpire(r: Rig, t: number) {
  rest(r);
  const look = t > -0.35 && t < 0.15 ? ease((t + 0.35) / 0.12) * (1 - ease((t - 0.02) / 0.13)) : 0;   // down at the stride, up after release
  r.spine.rotation.x = 0.08 + 0.16 * look;
  r.knee.L.rotation.x = -(-0.12 * look); r.knee.R.rotation.x = -(-0.12 * look); r.hip.L.rotation.x = -(0.06 * look); r.hip.R.rotation.x = -(0.06 * look);
  // hands clasped in front of the belly: upper arms a little forward and turned inward, elbows bent, forearms meeting
  r.shoulder.L.rotation.x = -(0.2); r.shoulder.R.rotation.x = -(0.2);
  r.shoulder.L.rotation.y = -UMP_IN; r.shoulder.R.rotation.y = UMP_IN;
  r.elbow.L.rotation.x = -(1.25); r.elbow.R.rotation.x = -(1.25);
}

/** Walking (fielders' walk-in; BMR-002 §4): a gentle gait. `phase` advances with distance. */
export function poseWalk(r: Rig, phase: number, crouch = 0.15) {
  rest(r);
  const ph = phase * Math.PI * 2;
  r.pelvis.position.y = (0.95 - 0.08 * crouch) * r.k + 0.012 * Math.abs(Math.cos(ph)) * r.k; r.spine.rotation.x = 0.05 + 0.25 * crouch;
  r.hip.L.rotation.x = -(0.35 * Math.sin(ph) + 0.2 * crouch); r.hip.R.rotation.x = -(-0.35 * Math.sin(ph) + 0.2 * crouch);
  r.knee.L.rotation.x = -(-0.5 * Math.max(0, -Math.cos(ph)) - 0.25 * crouch); r.knee.R.rotation.x = -(-0.5 * Math.max(0, Math.cos(ph)) - 0.25 * crouch);
  r.shoulder.L.rotation.x = -(-0.25 * Math.sin(ph) + 0.2 * crouch); r.shoulder.R.rotation.x = -(0.25 * Math.sin(ph) + 0.2 * crouch);
  r.elbow.L.rotation.x = -(0.3 + 0.4 * crouch); r.elbow.R.rotation.x = -(0.3 + 0.4 * crouch);
}

/** Signal a call: arm horizontal (No ball), both arms out (Wide), finger raised (Out), wave (Four), both up (Six). */
export function poseSignal(r: Rig, sig: 'noball' | 'wide' | 'out' | 'four' | 'six', t: number) {
  rest(r);
  const side = (s: 'L' | 'R', x: number, z: number) => { r.shoulder[s].rotation.x = -(x); r.shoulder[s].rotation.z = z; };
  if (sig === 'noball') side('R', 0, -Math.PI / 2);
  else if (sig === 'wide') { side('R', 0, -Math.PI / 2); side('L', 0, Math.PI / 2); }
  else if (sig === 'out') { side('R', Math.PI * 0.95, 0); r.elbow.R.rotation.x = -(0.2); }
  else if (sig === 'six') { side('R', Math.PI, 0); side('L', Math.PI, 0); }
  else { side('R', 0.9 + 0.5 * Math.sin(t * 10), -0.9); }
}

export type ActionFamily = 'pace' | 'swing-out' | 'swing-in' | 'slower' | 'finger' | 'wrist';
export interface BowlerStyle { arm: 'R' | 'L'; family: ActionFamily; runup: number; speed: number }
export const familyFor = (deliveryId: string): ActionFamily =>
  ({ pace: 'pace', outswinger: 'swing-out', inswinger: 'swing-in', slower: 'slower', offbreak: 'finger', legbreak: 'wrist' } as Record<string, ActionFamily>)[deliveryId] ?? 'pace';

/**
 * Bowling action keyed to SIMULATION time t (0 = authoritative release). Returns the sim ground position of the
 * bowler's feet. The bowling hand reaches its release point exactly at t = 0 (review 13: release synchronisation).
 * Visual cues the batter can read: side-on vs chest-on torso, wrist position, arm speed and run-up length.
 */
export function poseBowler(r: Rig, style: BowlerStyle, t: number, y0: number): Vec3 {
  rest(r);
  const spin = style.family === 'finger' || style.family === 'wrist';
  const mir = style.arm === 'R' ? -1 : 1;                    // mirror for left-armers (sign fixed with the coords.ts world mapping, 2026-12-06)
  const B = style.arm, F = style.arm === 'R' ? 'L' : 'R';   // bowling arm, front (non-bowling) arm
  const stride = spin ? 0.18 : 0.26;                          // s: delivery stride
  const gather = spin ? 0.18 : 0.24;                          // s: bound before the stride
  const releaseX = -0.35;                                     // feet behind the popping crease at release (front foot ~ on the line)
  let x: number, lateral = y0 - 0.25 * mir;                   // body is beside the bowling hand
  // side-on amount: outswing/wrist spin more side-on; inswing/finger spin more chest-on (cues)
  const sideOn = { pace: 0.8, 'swing-out': 1.05, 'swing-in': 0.55, slower: 0.8, finger: 0.55, wrist: 1.0 }[style.family];
  if (t < -(stride + gather)) {                               // run-up
    const u = clamp01((t + style.runup) / (style.runup - stride - gather));
    const v = style.speed * mix(0.55, 1, u);
    x = releaseX - style.speed * (stride + gather) * 0.75 + (t + stride + gather) * v;
    const ph = (t * (spin ? 2.2 : 2.6)) * Math.PI * 2;
    r.hip.L.rotation.x = -(0.7 * Math.sin(ph)); r.hip.R.rotation.x = -(-0.7 * Math.sin(ph));
    r.knee.L.rotation.x = -(-0.9 * Math.max(0, -Math.cos(ph))); r.knee.R.rotation.x = -(-0.9 * Math.max(0, Math.cos(ph)));
    r.shoulder.L.rotation.x = -(-0.6 * Math.sin(ph)); r.shoulder.R.rotation.x = -(0.6 * Math.sin(ph));
    r.elbow.L.rotation.x = -(0.9); r.elbow.R.rotation.x = -(0.9);
    r.spine.rotation.x = 0.18; r.pelvis.position.y += 0.04 * Math.abs(Math.sin(ph)) * r.k;
  } else if (t < -stride) {                                   // gather and bound
    const u = (t + stride + gather) / gather;
    x = releaseX - style.speed * (stride + gather) * 0.75 + (t + stride + gather) * style.speed * 0.9;
    r.pelvis.position.y += Math.sin(u * Math.PI) * (spin ? 0.08 : 0.22) * r.k;
    r.spine.rotation.y = -sideOn * mir * ease(u) * 1.3;      // turn side-on
    r.shoulder[F].rotation.x = -(mix(0.3, 2.9, ease(u)));          // front arm reaches up toward the batter
    r.shoulder[B].rotation.x = -(mix(0.3, -1.2, ease(u)));         // bowling arm cocks back
    r.hip[F].rotation.x = -(0.9 * Math.sin(u * Math.PI)); r.knee[F].rotation.x = -(-1.1 * Math.sin(u * Math.PI));
  } else if (t <= 0) {                                        // delivery stride: windmill to release at t = 0
    const u = (t + stride) / stride;
    x = releaseX - stride * style.speed * 0.25 * (1 - u);
    r.spine.rotation.y = -sideOn * mir * 1.3 * (1 - ease(u));   // unwind toward chest-on
    r.spine.rotation.x = mix(-0.15, 0.25, ease(u));
    r.shoulder[B].rotation.x = -(mix(-1.2, -Math.PI * 1.07, ease(u)));  // over the top, past vertical at release
    r.shoulder[F].rotation.x = -(mix(2.9, 0.2, ease(u)));          // front arm pulls down
    r.hip[F].rotation.x = -(0.55); r.knee[F].rotation.x = -(-0.15);   // braced front leg
    r.hip[B].rotation.x = -(-0.45); r.knee[B].rotation.x = -(-0.5);
    if (spin) r.elbow[B].rotation.y = (style.family === 'wrist' ? -1 : 1) * mir * 1.2 * ease(u);   // the wrist/finger flick
  } else {                                                    // follow-through, veering away from the pitch
    const u = clamp01(t / 0.9);
    x = releaseX + u * (spin ? 1.2 : 3.2);
    lateral += -mir * u * (spin ? 0.6 : 1.6);
    r.spine.rotation.x = mix(0.25, 0.7, ease(clamp01(t / 0.3))) * (1 - 0.6 * u);
    r.spine.rotation.y = 0.5 * mir * ease(clamp01(t / 0.3));
    r.shoulder[B].rotation.x = -(mix(-Math.PI * 1.07, -Math.PI * 1.9, ease(clamp01(t / 0.35))));
    r.shoulder[F].rotation.x = -(mix(0.2, -0.5, ease(clamp01(t / 0.3))));
    const ph = t * 2.4 * Math.PI * 2 * (1 - u);
    r.hip.L.rotation.x = -(0.5 * Math.sin(ph) * (1 - u)); r.hip.R.rotation.x = -(-0.5 * Math.sin(ph) * (1 - u));
  }
  // slower ball: identical arm (the deception); only a slightly cocked wrist just before release
  if (style.family === 'slower' && t > -0.2 && t <= 0) r.elbow[B].rotation.z = 0.35 * mir;
  return [x, lateral, 0];
}

/** World position (Three.js) of a rig's hand, for attaching the ball before release. */
export function handWorld(r: Rig, side: 'L' | 'R', out: THREE.Vector3) { r.root.updateMatrixWorld(true); return r.hand[side].getWorldPosition(out); }

/** Batter: stance, front-foot stride and arms reaching the authoritative hands position (from batFrame). */
export class BatterRig {
  readonly rig: Rig;
  private armL: THREE.Mesh; private armR: THREE.Mesh;
  private a = new THREE.Vector3(); private b = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);
  constructor(scene: THREE.Object3D, kit: Kit) {
    this.rig = makeRig({ ...kit, pads: true });
    // hide the rig's own arms; draw straight arms shoulder->hands (simple IK) so the hands sit on the bat handle
    for (const s of ['L', 'R'] as const) this.rig.shoulder[s].visible = false;
    const m = mat(kit.shirt);
    this.armL = new THREE.Mesh(geo.limb, m); this.armR = new THREE.Mesh(geo.limb, m);
    for (const a of [this.armL, this.armR]) { a.castShadow = true; scene.add(a); }
    scene.add(this.rig.root);
  }
  private carried: THREE.Mesh | null = null;
  /** Running between the wickets: the rig's own arms, the bat carried in the right hand (BatView hidden). */
  run(x: number, y: number, dir: 1 | -1, phase: number, speed: number) {
    const r = this.rig; r.root.visible = true;
    for (const s of ['L', 'R'] as const) r.shoulder[s].visible = true;
    this.armL.visible = this.armR.visible = false;
    if (!this.carried) {
      this.carried = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.04), mat('#d9c08a'));
      const u = 1 / (0.05 * r.k);   // hand-local units (the hand sphere is scaled by 0.05k)
      this.carried.position.set(0, -0.35 * u, 0.05 * u); this.carried.castShadow = true; r.hand.R.add(this.carried);
      this.carried.scale.setScalar(1 / (0.05 * r.k));   // hand mesh is scaled; undo it
    }
    this.carried.visible = true;
    placeRig(r, [x, y, 0], [dir, 0, 0]);
    poseRun(r, phase, speed);
  }
  /** VIG-001: hidden while the skinned batter is drawn. */
  hideAll() { this.rig.root.visible = false; this.armL.visible = this.armR.visible = false; if (this.carried) this.carried.visible = false; }
  /** @param th bat swing angle (deg) @param stride 0..1 front-foot stride @param follow 0..1 follow-through lean */
  /** @param foot footwork (M5); the body steps to the simulated contact position (sim batterMotion) */
  update(yLine: number, th: number, aimDeg: number, handsZ: number, stride: number, follow: number, foot: 'front' | 'back' = 'front', handsX: number = BAT.handsX) {
    const r = this.rig; r.root.visible = true;
    for (const s of ['L', 'R'] as const) r.shoulder[s].visible = false;
    this.armL.visible = this.armR.visible = true;
    if (this.carried) this.carried.visible = false;
    rest(r);
    // RH batter: side-on, chest to the off side (+y), feet either side of the line, front (left) foot toward the bowler
    // front foot: the front (left) leg strides down the pitch; back foot: the whole body moves back toward the stumps
    // the body is placed from the authoritative hands position (sim handsXAt via batterMotion), so it carries the bat
    const fwd = foot === 'front' ? stride : 0;
    placeRig(r, [handsX + 0.32 + 0.05 * (1 - fwd), yLine - 0.36, 0], [0.1, 1, 0]);
    stride = fwd;
    r.pelvis.position.y = (0.9 - 0.08 * stride) * r.k;
    r.spine.rotation.x = 0.32 + 0.12 * stride - 0.15 * follow; r.spine.rotation.z = -0.1 * stride;
    r.hip.L.rotation.z = -0.25 - 0.55 * stride; r.knee.L.rotation.x = -(-0.3 - 0.3 * stride);   // left leg strides down the pitch (-x)
    r.hip.R.rotation.z = 0.12; r.knee.R.rotation.x = -(-0.35 + 0.2 * stride);
    r.hip.L.rotation.x = -(0.15); r.hip.R.rotation.x = -(0.1);
    // hands from the authoritative bat frame
    const f = batFrame(th, aimDeg, yLine, handsZ, handsX);
    toThree(f.H, this.b);
    for (const [side, arm] of [['L', this.armL], ['R', this.armR]] as const) {
      r.root.updateMatrixWorld(true);
      r.shoulder[side].getWorldPosition(this.a);
      const d = this.b.clone().sub(this.a), L = Math.max(0.05, d.length());
      arm.position.copy(this.a).addScaledVector(d, 0.5);
      arm.scale.set(0.045 * r.k, L / 3, 0.045 * r.k);
      arm.quaternion.setFromUnitVectors(this.up, d.normalize());
    }
  }
}

/** Sprint / jog cycle. `phase` advances with distance covered (so feet match ground speed); `speed` m/s. */
export function poseRun(r: Rig, phase: number, speed: number) {
  rest(r);
  const k = Math.min(1, speed / 7), ph = phase * Math.PI * 2;
  r.spine.rotation.x = 0.1 + 0.25 * k;
  r.pelvis.position.y += 0.03 * Math.abs(Math.sin(ph)) * r.k;
  r.hip.L.rotation.x = -(0.9 * k * Math.sin(ph)); r.hip.R.rotation.x = -(-0.9 * k * Math.sin(ph));
  r.knee.L.rotation.x = -(-1.4 * k * Math.max(0, -Math.cos(ph))); r.knee.R.rotation.x = -(-1.4 * k * Math.max(0, Math.cos(ph)));
  r.shoulder.L.rotation.x = -(-0.8 * k * Math.sin(ph)); r.shoulder.R.rotation.x = -(0.8 * k * Math.sin(ph));
  r.elbow.L.rotation.x = -(1.4 * k); r.elbow.R.rotation.x = -(1.4 * k);
}
/** Overarm throw, u in 0..1 (wind-up -> release ~0.55 -> follow-through). Right-handed thrower. */
export function poseThrow(r: Rig, u: number) {
  rest(r);
  const w = Math.min(1, u / 0.55), f = Math.max(0, (u - 0.55) / 0.45);
  r.spine.rotation.y = 0.9 * (1 - w) - 0.5 * f; r.spine.rotation.x = 0.1 + 0.4 * f;
  r.shoulder.R.rotation.x = -(-1.6 + 4.4 * w + 0.9 * f);   // back -> over the top -> down across
  r.elbow.R.rotation.x = -(1.2 * (1 - w));
  r.shoulder.L.rotation.x = -(1.4 * (1 - f)); r.hip.L.rotation.x = -(0.5 * w); r.knee.R.rotation.x = -(-0.4 * w);
}
/** Hands up to take a catch / throw at height h (m). */
export function poseHands(r: Rig, h: number) {
  rest(r);
  const a = Math.max(0.6, Math.min(3.0, 0.6 + (h - 0.6) * 1.6));
  r.shoulder.L.rotation.x = -(a); r.shoulder.R.rotation.x = -(a); r.elbow.L.rotation.x = -(0.3); r.elbow.R.rotation.x = -(0.3);
  if (h < 0.6) { r.pelvis.position.y = 0.6 * r.k; r.spine.rotation.x = 0.8; r.hip.L.rotation.x = -(1.2); r.hip.R.rotation.x = -(0.5); r.knee.L.rotation.x = -(-1.6); r.knee.R.rotation.x = -(-1.0); }
}

/**
 * Draws many rigs with one InstancedMesh per (geometry, material) — about seven draw calls for the whole field
 * instead of ~14 per fielder (performance: review M3 §6). The rigs are posed as usual but never added to the scene.
 */
export class InstancedRigs {
  readonly rigs: Rig[];
  private groups: { im: THREE.InstancedMesh; parts: THREE.Mesh[] }[] = [];
  constructor(scene: THREE.Object3D, kits: Kit[]) {
    this.rigs = kits.map(k => makeRig(k));
    const byKey = new Map<string, THREE.Mesh[]>();
    for (const r of this.rigs) r.root.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const key = `${o.geometry.uuid}|${(o.material as THREE.Material).uuid}`;
      (byKey.get(key) ?? byKey.set(key, []).get(key)!).push(o);
    });
    for (const parts of byKey.values()) {
      const im = new THREE.InstancedMesh(parts[0]!.geometry, parts[0]!.material, parts.length);
      im.castShadow = true; im.frustumCulled = false; scene.add(im);
      this.groups.push({ im, parts });
    }
  }
  /** Copy the posed rigs' world matrices into the instances (call after posing all rigs). */
  sync() {
    for (const r of this.rigs) r.root.updateMatrixWorld(true);
    for (const g of this.groups) { g.parts.forEach((m, i) => g.im.setMatrixAt(i, m.matrixWorld)); g.im.instanceMatrix.needsUpdate = true; }
  }
}
