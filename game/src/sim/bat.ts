/**
 * Bat model — one chain, one penalty (review 10 CTL-002):
 *   input (line, aim, shot, swing start) -> bat movement -> swept contact geometry -> impulse -> ball state.
 * No outcome tables, no hidden randomness, no extra quality multiplier. The renderer must draw the bat from
 * batFrame() — the same geometry the contact test uses (CTL-003).
 * Ported from EXP-004A (baseline c326e4b) after review; values remain PROVISIONAL unless sourced.
 */
import { BALL, SIM } from './params';
import { type Sample } from './ball';
import { type Vec3, add, addScaled, cross, dot, lerp, norm, scale, sub, len } from './vec';

export const BAT = {
  handsX: 17.35, handsZ: 0.95,   // PROVISIONAL front-foot contact point
  handle: 0.30, toe: 0.86,       // PROVISIONAL blade span from the hands (Law 5 limits, CMKB-06)
  halfWidth: 0.054,              // LAW 5: 108 mm maximum blade width
  halfThick: 0.030,              // PROVISIONAL
  inertiaHand: 0.35,             // kg m^2 about the handle end; measured 0.321-0.381 SOURCED(SRC-012)
  sweet: 0.68,                   // PROVISIONAL
  aimGain: 0.55,                 // PROVISIONAL (rebound roughly doubles the face angle; EXP-004A check)
  handsZmin: 0.75, handsZmax: 1.45,
  /** Hands position along the pitch at contact, by footwork (M5). Front foot: forward of the popping crease (17.68),
   *  meeting the ball nearer the bounce. Back foot: back toward the stumps (18.9), a later look at the ball.
   *  PROVISIONAL geometry for a 1.8–1.9 m batter; replace with CMKB-03 values when sourced. */
  contactX: { front: 17.35, back: 18.25 },
} as const;

/** Footwork: where the batter meets the ball. Absent means front foot (the pre-M5 behaviour, so old records replay). */
export type Foot = 'front' | 'back';
export const contactXFor = (foot: Foot | undefined): number => BAT.contactX[foot ?? 'front'];

export type ShotId = 'drive' | 'loft' | 'defend';
/** loftDeg: blade angle past vertical at the planned contact (sets where in the arc the ball is met; see handsXAt). */
export interface ShotFamily {
  label: string; th0: number; th1: number; T: number; loftDeg: number; softHands?: { mEffMax: number; e: number };
  /** Range a player/AI may choose for loft intent (deg past vertical at contact). Absent = fixed at loftDeg. */
  loftRange?: [number, number];
  /** Hands travel toward the bowler through the stroke: total distance (m) over the swing, centred on contact.
   *  PROVISIONAL / HYPOTHESIS (no hand-speed source yet; RES-003 §3.2). */
  handDrive?: number;
}
export const SHOTS: Record<ShotId, ShotFamily> = {
  drive:  { label: 'Drive', th0: -100, th1: 75, T: 0.20, loftDeg: 0, loftRange: [-4, 14], handDrive: 0.25 },
  // Calibration (M5 slice 4, with the hands driving through the line): T 0.18 s + 0.40 m drive gives bat-tip speed
  // ~26.5 m/s at contact and ~34.5 m/s exit off a 22 m/s ball - both within 1 SD of SRC-065 (tip 28.4 ± 2.5 m/s;
  // launch 33.5 ± 2.6 m/s off ~25 m/s). The drive distance itself is PROVISIONAL (no hand-speed source).
  loft:   { label: 'Lofted drive', th0: -110, th1: 85, T: 0.18, loftDeg: 24, loftRange: [14, 34], handDrive: 0.40 },
  defend: { label: 'Defend', th0: -35, th1: 8, T: 0.32, loftDeg: -6, softHands: { mEffMax: 0.9, e: 0.25 } },
};

export interface ShotInput {
  shot: ShotId; aimDeg: number; yLine: number; ts: number; handsZ: number; foot?: Foot;
  /** BAT-006: sim time the footwork was decided; the step cannot begin before decidedAt + FOOTWORK.initiate. */
  decidedAt?: number;
  /** Loft intent (deg past vertical at the planned contact), within the family's loftRange (RES-003 §3.1). */
  loftDeg?: number;
  /** BAT-007: a late correction of the bat's line and hands height, seen at `t`; it moves the bat only after t. */
  steer?: { t: number; yLine: number; handsZ: number };
}
export interface BatFrame { H: Vec3; b: Vec3; n0: Vec3; w: Vec3 }

const RAD = Math.PI / 180;

export function swingAngle(shot: ShotId, ts: number | null, t: number): number {
  const s = SHOTS[shot];
  if (ts === null || t <= ts) return s.th0;
  const u = Math.min(1, (t - ts) / s.T);
  return s.th0 + (s.th1 - s.th0) * u * u * (3 - 2 * u);
}

/** Bat frame for an angle: hands H, blade direction b (hands->toe), face normal n0, width direction w. */
export function batFrame(thDeg: number, aimDeg: number, yLine: number, handsZ: number, handsX: number = BAT.handsX): BatFrame {
  const th = thDeg * RAD, a = aimDeg * BAT.aimGain * RAD;
  const u: Vec3 = [-Math.cos(a), Math.sin(a), 0];
  const H: Vec3 = [handsX, yLine, handsZ];
  const b: Vec3 = [Math.sin(th) * u[0], Math.sin(th) * u[1], -Math.cos(th)];
  const n0: Vec3 = [Math.cos(th) * u[0], Math.cos(th) * u[1], Math.sin(th)];
  return { H, b, n0, w: norm(cross(b, n0)) };
}
export const bladePoint = (f: BatFrame, s: number): Vec3 => addScaled(f.H, f.b, s);

/** Vertical hands assist (EXP-004A simplification, documented): blade near vertical at contact. */
export function handsHeightFor(samples: readonly Sample[], foot?: Foot): number {
  const x = contactXFor(foot);
  const q = samples.find(s => s.p[0] >= x) ?? samples[samples.length - 1]!;
  return Math.max(BAT.handsZmin, Math.min(BAT.handsZmax, q.p[2] + BAT.sweet));
}

/** Footwork timing (BAT-003: PROVISIONAL implementation assumptions, not validated biomechanics). */
export const STANCE_HANDS_X = 18.0;   // PROVISIONAL: hands in the stance, just inside the popping crease
export const FOOTWORK = { stepT: { front: 0.16, back: 0.12 }, landBeforeMid: 0.04, initiate: 0.08 } as const;   // initiate: PROVISIONAL decision -> first movement
/** Late bat-steering takes this long to blend in (PROVISIONAL). */
export const STEER_T = 0.06;

/**
 * Footwork chronology (BAT-006). The step is planned to plant `landBeforeMid` before mid-swing, but it cannot begin
 * before the decision plus the initiation delay; a late decision plants late instead of moving in the past.
 *  decision -> step start -> plant;  swing start (ts) -> planned contact (mid-swing).
 */
export function footworkTimeline(input: ShotInput) {
  const foot = input.foot ?? 'front', stepT = FOOTWORK.stepT[foot], mid = input.ts + SHOTS[input.shot].T * 0.5;
  const planned = mid - FOOTWORK.landBeforeMid - stepT;
  const stepStart = input.decidedAt === undefined ? planned : Math.max(planned, input.decidedAt + FOOTWORK.initiate);
  return { decision: input.decidedAt ?? null, stepStart, plant: stepStart + stepT, swingStart: input.ts, midSwing: mid, late: stepStart > planned };
}
/** Step progress 0..1 at time t for a shot with explicit footwork. */
export function strideAt(input: ShotInput, t: number): number {
  const tl = footworkTimeline(input);
  return Math.max(0, Math.min(1, (t - tl.stepStart) / (tl.plant - tl.stepStart)));
}
const smooth = (u: number) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
/** Bat line and hands height at time t: the plan, then (BAT-007) any late correction blended in only after it was seen. */
export function lineAt(input: ShotInput, t: number): number {
  return input.steer ? input.yLine + (input.steer.yLine - input.yLine) * smooth((t - input.steer.t) / STEER_T) : input.yLine;
}
function rawHandsZAt(input: ShotInput, t: number): number {
  return input.steer ? input.handsZ + (input.steer.handsZ - input.handsZ) * smooth((t - input.steer.t) / STEER_T) : input.handsZ;
}
/**
 * Authoritative hands position along the pitch at time t (BAT-002): with explicit footwork the hands travel with
 * the step from the stance to the contact position, so the bat the contact test uses is the bat the body carries.
 * Records without footwork keep the pre-M5 static geometry exactly (BAT-004).
 */
export function handsXAt(input: ShotInput, t: number): number {
  // BAT-009: a shot's loft is where in the arc the blade meets the ball, not a hidden tilt of the collision normal.
  // The swing pivots at the hands, so meeting the ball after the bottom of the arc (hands behind the ball) leaves the
  // face angled up (lofted drive); before it (hands ahead) the face is angled down (defence: handle ahead of blade).
  // The set-back (and the hands' drive through the line) is along the swing's own direction, so an angled stroke still
  // brings the sweet spot onto the ball's line (an x-only set-back put angled lofts 7.6 cm off centre - edged).
  const phase = phaseAt(input, t) * Math.cos(input.aimDeg * BAT.aimGain * RAD);
  if (input.foot === undefined) return BAT.handsX + phase;
  const u = strideAt(input, t), e = u * u * (3 - 2 * u);
  return STANCE_HANDS_X + (contactXFor(input.foot) - STANCE_HANDS_X) * e + phase;
}
/** Hands set back from the contact point along the swing direction: loft geometry plus the drive through the line. */
const phaseAt = (input: ShotInput, t: number) => BAT.sweet * Math.sin(loftOf(input) * RAD) + handDriveAt(input, t);
/** The hands' lateral line at t: the planned/steered line, offset by the set-back along an angled swing. */
export const handsYAt = (input: ShotInput, t: number) => lineAt(input, t) - phaseAt(input, t) * Math.sin(input.aimDeg * BAT.aimGain * RAD);
export const frameAt = (input: ShotInput, t: number): BatFrame =>
  batFrame(swingAngle(input.shot, input.ts, t), input.aimDeg, handsYAt(input, t), handsZAt(input, t), handsXAt(input, t));
/** handsZ is the height at which a vertical blade's sweet spot meets the ball; a shot met at loftDeg past vertical
 *  carries the hands lower by sweet·(1 − cos loft) so the sweet spot is at the same point at that angle (BAT-009). */
export const handsZAt = (input: ShotInput, t: number): number => rawHandsZAt(input, t) - BAT.sweet * (1 - Math.cos(loftOf(input) * RAD));
/** The loft this stroke is played with: the intent, clamped to what the family allows. */
export function loftOf(input: ShotInput): number {
  const f = SHOTS[input.shot];
  if (input.loftDeg === undefined || !f.loftRange) return f.loftDeg;
  return Math.max(f.loftRange[0], Math.min(f.loftRange[1], input.loftDeg));
}
/** Hands travelling through the line (x offset, m; negative = toward the bowler), zero at mid-swing (the planned
 *  contact), so the contact geometry is unchanged and the hands add their own speed at the ball. */
export function handDriveAt(input: ShotInput, t: number): number {
  const f = SHOTS[input.shot]; if (!f.handDrive) return 0;
  const u = Math.max(0, Math.min(1, (t - input.ts) / f.T));
  return -f.handDrive * (u * u * (3 - 2 * u) - 0.5);
}

export interface Contact { t: number; c: Vec3; f: BatFrame; s: number; w: number; vBall: Vec3 }

/** Swept test: SIM.substeps per step plus a face-plane crossing guard against tunnelling (PHY-007). */
/** `tEnd` bounds the search at the first terminal event (e.g. the ball breaking the wicket): no contact after it (PHY-011). */
export function findContact(samples: readonly Sample[], input: ShotInput, tEnd = Infinity): Contact | null {
  const shot = SHOTS[input.shot], R = BALL.radius;
  let prevH: number | null = null;
  for (let i = 1; i < samples.length; i++) {
    const A = samples[i - 1]!, B = samples[i]!;
    if (B.t < input.ts) continue;
    if (A.t > input.ts + shot.T || A.t > tEnd) break;
    for (let k = 1; k <= SIM.substeps; k++) {
      const t = A.t + (B.t - A.t) * k / SIM.substeps;
      if (t < input.ts) continue;
      if (t > tEnd) return null;
      const c = lerp(A.p, B.p, k / SIM.substeps);
      const f = frameAt(input, t);
      const rel = sub(c, f.H);
      const along = dot(rel, f.b), h = dot(rel, f.n0), w = dot(rel, f.w);
      const inBlade = along >= BAT.handle && along <= BAT.toe + R * 0.5 && Math.abs(w) <= BAT.halfWidth + R * 0.7;
      const touching = Math.abs(h) <= R + BAT.halfThick;
      const crossed = prevH !== null && Math.sign(prevH) !== Math.sign(h);
      prevH = h;
      if (inBlade && (touching || crossed)) return { t, c, f, s: along, w, vBall: scale(sub(B.p, A.p), 1 / (B.t - A.t)) };
    }
  }
  return null;
}

export interface Impact { v: Vec3; edge: number; e: number; mEff: number; batSpeed: number }

/** Impulse at the contact point. Effective mass = I_hand / s^2 (SRC-012); restitution peaks at the sweet spot. */
export function impact(contact: Contact, input: ShotInput): Impact | null {
  const shot = SHOTS[input.shot], dt = 0.002, R = BALL.radius, M = BALL.mass;
  const f2 = frameAt(input, contact.t + dt), f1 = frameAt(input, contact.t - dt);   // bat velocity includes the step
  const vBat = scale(sub(bladePoint(f2, contact.s), bladePoint(f1, contact.s)), 1 / (2 * dt));
  let n = contact.f.n0;   // the visible, authoritative bat face (BAT-009: no hidden loft tilt)
  const edgeStart = BAT.halfWidth - 0.012;
  const edge = Math.max(0, Math.min(1, (Math.abs(contact.w) - edgeStart) / (R * 0.7 + 0.012)));
  if (edge > 0) n = norm(addScaled(scale(n, 1 - 0.8 * edge), contact.f.w, Math.sign(contact.w) * 1.2 * edge));
  const vr = dot(sub(contact.vBall, vBat), n);
  if (vr >= 0) return null;
  let mEff = Math.min(1.4, BAT.inertiaHand / (contact.s * contact.s));
  let e = (0.32 + 0.23 * Math.exp(-(((contact.s - BAT.sweet) / 0.12) ** 2))) * (1 - 0.5 * edge);   // PROVISIONAL
  if (shot.softHands) { mEff = Math.min(mEff, shot.softHands.mEffMax); e = Math.min(e, shot.softHands.e); }
  const J = -(1 + e) * vr / (1 / M + 1 / mEff);
  const v1 = addScaled(contact.vBall, n, J / M);
  const vn = dot(v1, n);
  const vt = sub(v1, scale(n, vn));
  return { v: add(scale(n, vn), scale(vt, 0.85)), edge, e, mEff, batSpeed: len(vBat) };
}

/** Feedback only — never affects outcomes: the swing start that meets the ball nearest the sweet spot. */
export function idealSwingStart(samples: readonly Sample[], input: Omit<ShotInput, 'ts'>, tEnd = Infinity): number | null {
  let best: { ts: number; q: number } | null = null;
  for (let ts = -0.1; ts < 1.6; ts += 0.002) {
    const c = findContact(samples, { ...input, ts }, tEnd);
    if (!c) continue;
    // ideal = sweet spot, middle of the blade, and met at the shot's planned point in the arc (BAT-009)
    const faceDeg = Math.atan2(c.f.n0[2], Math.hypot(c.f.n0[0], c.f.n0[1])) / RAD;
    const q = Math.abs(c.s - BAT.sweet) + 2 * Math.max(0, Math.abs(c.w) - (BAT.halfWidth - 0.012))
      + 0.3 * Math.abs(faceDeg - loftOf({ ...input, ts })) * RAD;
    if (!best || q < best.q) best = { ts, q };
  }
  return best ? best.ts : null;
}

/**
 * Animation interface (M5): what the batter's body must show for a shot, derived from the same input the contact
 * test uses. Animations (placeholder rig now, VQP clips later) follow this; it never feeds back into outcomes.
 *  - foot: which way the batter moves; stepFrom/stepTo: stance hands x -> contact hands x (m along the pitch)
 *  - stride: 0..1 progress of the step at time t (the step lands ~40 ms before mid-swing; FOOTWORK, provisional)
 *  - bat: the authoritative bat frame at t, hands moving with the step (BAT-002); the body must carry them
 */
export interface BatterMotion { foot: Foot; stepFrom: number; stepTo: number; stride: number; follow: number; bat: BatFrame }
export function batterMotion(input: ShotInput, t: number): BatterMotion {
  const foot = input.foot ?? 'front';
  const follow = Math.max(0, Math.min(1, (t - input.ts - SHOTS[input.shot].T) / 0.3));
  return { foot, stepFrom: STANCE_HANDS_X, stepTo: contactXFor(foot), stride: input.foot ? strideAt(input, t) : 1, follow, bat: frameAt(input, t) };
}
