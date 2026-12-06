/**
 * Computer batter (M2). Fair by construction — the AI never sees the true trajectory:
 *   perceive(): a noisy, early, partial view of the flight (samples up to the decision time only) + a read of the
 *               bowler's action that can be wrong;
 *   decide():   its OWN forward model from that view -> length/line/height estimate -> cricket shot selection shaped by
 *               match situation and memory -> execution with reaction limit and motor noise.
 * The physics then resolves the real ball. Difficulty = better perception, reading, decisions and execution
 * (CM-000 "AI never cheats", review 13 §4). Values PROVISIONAL, for playtest tuning.
 */
import { BALL, GEOMETRY as G, PITCHES } from './params';
import { type Sample, type Trajectory, simulateDelivery } from './ball';
import { DELIVERIES, aeroFor } from './delivery';
import { BAT, SHOTS, STEER_T, findContact, type Foot, type ShotId, type ShotInput, contactXFor, handsHeightFor, idealSwingStart } from './bat';
import { type Rng, gauss } from './rng';
import { type Vec3 } from './vec';

export interface BatterProfile {
  skill: number;          // 0..1 overall
  reaction: number;       // s from decision to swing start (≈0.16-0.24)
  timingSigma: number;    // s motor timing noise
  discipline: number;     // 0..1 willingness to leave outside off
}
export const PROFILES = {
  tailender: { skill: 0.25, reaction: 0.21, timingSigma: 0.030, discipline: 0.3 },
  club:      { skill: 0.5,  reaction: 0.18, timingSigma: 0.020, discipline: 0.55 },
  pro:       { skill: 0.8,  reaction: 0.15, timingSigma: 0.011, discipline: 0.8 },
} as const satisfies Record<string, BatterProfile>;

/** What the batter can know about the match (all public information). */
export interface Situation {
  runsNeeded: number | null; ballsLeft: number; wicketsDown: number; oversTotal: number; ballsBowled: number;
  /** Where the fielders stand (visible to any batter): used to pick gaps. Optional. */
  field?: readonly Vec3[];
}

/** Pick a shot direction (aimDeg, + = off side) within [lo, hi] that is farthest, in angle, from the visible fielders
 *  in front of square. Ring fielders count more than boundary riders (a gap in the ring is runs). */
export function chooseGap(field: readonly Vec3[], lo: number, hi: number, deepOnly = false): number {
  let best = (lo + hi) / 2, bestScore = -Infinity;
  for (let a = lo; a <= hi; a += 2.5) {
    let score = Infinity;
    for (const f of field) {
      const dx = G.batterStumpsX - f[0], dy = f[1], r = Math.hypot(dx, dy);
      if (r < 8 || dx < -2) continue;                                   // close catchers and fielders behind square
      if (deepOnly && r < DEEP_R) continue;                             // a loft clears the ring: only the deep matters
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      score = Math.min(score, Math.abs(ang - a) * (r < 40 ? 1 : 1.6));
    }
    if (score > bestScore) { bestScore = score; best = a; }
  }
  return best;
}

/** Fielders this far from the striker are "in the deep" (on or near the rope). */
const DEEP_R = 45;
/** Visible deep fielders within an angular range in front of square. */
export function deepIn(field: readonly Vec3[], lo: number, hi: number): number {
  let n = 0;
  for (const f of field) {
    const dx = G.batterStumpsX - f[0], dy = f[1], r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    if (r >= DEEP_R && dx > -2 && ang >= lo - 10 && ang <= hi + 10) n++;
  }
  return n;
}

/** Deliveries this batter has seen in the innings (their types are revealed by flight after each ball). */
export interface BatterMemory { recent: string[] }

/** Everything the AI is allowed to use about the current ball. */
export interface Observation { samples: readonly Sample[]; tObs: number; cue: string | null }

export const AI = {
  decisionTime: 0.13,        // s after release (sim) at which length is judged and the shot committed
  lateLag: 0.06,             // s before swing start: the earliest last look
  visuomotor: 0.12,          // s before (estimated) contact: the last visual information that can still steer the bat — PROVISIONAL
  positionNoise: 0.02,       // m (scaled by 1.6 - skill)
  readBase: 0.35,            // probability of reading the action correctly at skill 0
} as const;

/** Reading the bowler's action (once per ball). Wrong reads are possible; repetition makes them rarer. */
export function readAction(deliveryId: string, profile: BatterProfile, memory: BatterMemory, rng: Rng): string | null {
  const seenSame = memory.recent.slice(-6).filter(x => x === deliveryId).length;
  const pRead = Math.min(0.95, AI.readBase + 0.5 * profile.skill + 0.06 * seenSame);
  if (rng() < pRead) return deliveryId;
  // A misread stays within what the eye cannot miss: pace and spin are obvious from the run-up and arm speed.
  const spin = DELIVERIES[deliveryId]!.spinRev > 0;
  const ids = Object.keys(DELIVERIES).filter(k => (DELIVERIES[k]!.spinRev > 0) === spin && k !== deliveryId);
  return rng() < 0.5 || ids.length === 0 ? null : ids[Math.floor(rng() * ids.length)]!;
}

/**
 * The ONLY access to the real ball: what the batter has seen up to `tCut`, with perception noise.
 * decide()/refine() never receive a Trajectory, which keeps the no-cheat rule checkable.
 */
export function observe(traj: Trajectory, tCut: number, profile: BatterProfile, cue: string | null, rng: Rng): Observation {
  const sigma = AI.positionNoise * (1.6 - profile.skill);
  const samples = traj.samples.filter(s => s.t <= tCut).filter((_, i) => i % 3 === 0)
    .map(s => ({ t: s.t, p: [s.p[0] + gauss(rng) * sigma * 0.3, s.p[1] + gauss(rng) * sigma, s.p[2] + gauss(rng) * sigma] as Vec3 }));
  return { samples, tObs: tCut, cue };
}

/** Convenience: early observation for the decision. `premeditate` = committing before seeing much (aggressive). */
export function perceive(traj: Trajectory, deliveryId: string, profile: BatterProfile, memory: BatterMemory, premeditate: boolean, rng: Rng): Observation {
  const cue = readAction(deliveryId, profile, memory, rng);
  return observe(traj, premeditate ? AI.decisionTime * 0.6 : AI.decisionTime, profile, cue, rng);
}

/** The AI's own prediction of the flight from what it saw: a gravity-aware least-squares fit of the most recent
 *  flight segment (after the bounce, if it has seen one), then its belief about the delivery type. */
export function predict(obs: Observation): Sample[] | null {
  let s = obs.samples;
  if (s.length < 3) return null;
  let iMin = 0; for (let i = 1; i < s.length; i++) if (s[i]!.p[2] < s[iMin]!.p[2]) iMin = i;
  const sawBounce = s[iMin]!.p[2] < 0.12;                                     // only near the ground counts as a bounce
  if (!sawBounce) iMin = 0;
  if (iMin > 0 && s.length - 1 - iMin >= 3) s = s.slice(iMin + 1);          // seen the bounce: use the rebound
  else if (iMin > 0 && iMin < s.length - 1) s = s.slice(0, iMin);           // bounce at the edge of view: pre-bounce part
  if (s.length < 3) return null;
  const n = s.length, t0 = s[0]!.t, tL = s[n - 1]!.t - t0;
  const g = -9.81;
  const fit = (k: 0 | 1 | 2) => {
    let st = 0, stt = 0, sp = 0, stp = 0;
    for (const q of s) { const t = q.t - t0, y = q.p[k] - (k === 2 ? 0.5 * g * t * t : 0); st += t; stt += t * t; sp += y; stp += t * y; }
    const v = (n * stp - st * sp) / (n * stt - st * st), p0 = (sp - v * st) / n;
    return { p0, v };
  };
  const fx = fit(0), fz = fit(2);
  // Sideways: with enough flight seen, fit the curvature too — the batter sees the ball swing in the air.
  let fy = { p: 0, v: 0, a: 0 };
  const lin = fit(1);
  fy = { p: lin.p0 + lin.v * tL, v: lin.v, a: 0 };
  const seenSwing = tL >= 0.18 && n >= 6;
  if (seenSwing) { const q = quadFit(s.map(x => x.t - t0), s.map(x => x.p[1])); fy = { p: q.c0 + q.c1 * tL + q.c2 * tL * tL, v: q.c1 + 2 * q.c2 * tL, a: 2 * q.c2 }; }
  const fast = Math.hypot(fx.v, lin.v) > 24;   // seen speed decides the family when there is no read
  const d = (obs.cue && DELIVERIES[obs.cue]) || (fast ? DELIVERIES.pace! : { ...DELIVERIES.offbreak!, spinRev: 0, cl: 0 });
  const om = 2 * Math.PI * d.spinRev, ax = d.spinAxis, al = Math.hypot(...ax) || 1;
  const pL: Vec3 = [fx.p0 + fx.v * tL, fy.p, fz.p0 + fz.v * tL + 0.5 * g * tL * tL];
  const vL: Vec3 = [fx.v, fy.v, fz.v + g * tL];
  const aero = aeroFor(d);
  if (seenSwing) {   // effective swing coefficient from the observed sideways acceleration (overrides the read)
    const sp = Math.hypot(...vL), k = 0.5 * aero.rho * Math.PI * BALL.radius * BALL.radius / BALL.mass;
    aero.cs = Math.max(-0.5, Math.min(0.5, fy.a / (k * sp * sp)));
  }
  const start = { p: pL, v: vL, w: [ax[0] / al * om, ax[1] / al * om, ax[2] / al * om] as Vec3 };
  const tr = simulateDelivery(start, aero, PITCHES.baseline!, 2.0);
  const tStart = s[n - 1]!.t;
  return tr.samples.map(q => ({ t: q.t + tStart, p: q.p }));
}

/** Least-squares quadratic y = c0 + c1 t + c2 t^2. */
function quadFit(ts: number[], ys: number[]) {
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, y0 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < ts.length; i++) { const t = ts[i]!, y = ys[i]!, t2 = t * t; s0++; s1 += t; s2 += t2; s3 += t2 * t; s4 += t2 * t2; y0 += y; y1 += t * y; y2 += t2 * y; }
  const det = s0 * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s3 * s2) + s2 * (s1 * s3 - s2 * s2);
  if (Math.abs(det) < 1e-12) return { c0: y0 / s0, c1: 0, c2: 0 };
  const c0 = (y0 * (s2 * s4 - s3 * s3) - s1 * (y1 * s4 - s3 * y2) + s2 * (y1 * s3 - s2 * y2)) / det;
  const c1 = (s0 * (y1 * s4 - s3 * y2) - y0 * (s1 * s4 - s3 * s2) + s2 * (s1 * y2 - y1 * s2)) / det;
  const c2 = (s0 * (s2 * y2 - y1 * s3) - s1 * (s1 * y2 - y1 * s2) + y0 * (s1 * s3 - s2 * s2)) / det;
  return { c0, c1, c2 };
}

export interface AIDecision {
  shot: ShotId | null; ts: number; aimDeg: number; yLine: number; handsZ: number; foot: Foot;
  /** Loft intent for a lofted stroke (same mechanic as the player's Q/E). */
  loftDeg?: number;
  /** The contact time the batter's own prediction expects (sets when the last useful look can be). */
  plannedContact?: number;
  /** BAT-006: when the shot and footwork were decided (the step cannot start earlier). */
  decidedAt?: number;
  /** BAT-007: the late correction of line and hands height, effective only after it was seen. */
  steer?: { t: number; yLine: number; handsZ: number };
  /** The swing start the batter's own prediction called for (before motor noise); used for late adjustment. */
  planned?: number;
  /** The earliest swing start the first read allowed (decision + reaction); refine() never goes earlier (BAT-005). */
  earliest?: number;
  reason: string;          // cricket-language explanation for feedback/debug
  read: { length: number; line: number; height: number } | null;
}

/** Cricket judgement. Lengths in m from the striker's stumps. */
export function decide(obs: Observation, profile: BatterProfile, situation: Situation, rng: Rng): AIDecision {
  const pred = predict(obs);
  const none = (reason: string, read: AIDecision['read'] = null): AIDecision => ({ shot: null, ts: 0, aimDeg: 0, yLine: 0, handsZ: BAT.handsZ, foot: 'front', reason, read });
  if (!pred) return none('did not pick it up');
  const b = pred.find((q, i) => i > 0 && q.p[2] <= 0.0365 && pred[i - 1]!.p[2] > q.p[2]);   // first predicted bounce
  const atBat = pred.find(q => q.p[0] >= BAT.handsX) ?? pred[pred.length - 1]!;
  const length = b ? G.batterStumpsX - b.p[0] : -1;           // < 0: full toss
  const line = atBat.p[1], height = atBat.p[2];
  const read = { length, line, height };
  const v0 = pred.length > 1 ? (pred[1]!.p[0] - pred[0]!.p[0]) / (pred[1]!.t - pred[0]!.t) : 30;
  const spin = obs.cue ? DELIVERIES[obs.cue]!.spinRev > 0 : v0 < 24;

  // Situation -> intent (public information only)
  let aggression = 0.35 + 0.2 * profile.skill;
  if (situation.runsNeeded !== null && situation.ballsLeft > 0) {
    const rrr = situation.runsNeeded / situation.ballsLeft * 6;
    aggression += Math.max(-0.2, Math.min(0.45, (rrr - 7.5) * 0.06));
  } else if (situation.ballsLeft <= 12) aggression += 0.25;             // setting a total: late-innings acceleration
  if (situation.ballsLeft <= 18) aggression += 0.1;                     // final overs (either innings): urgency
  if (situation.wicketsDown >= 3 && situation.ballsBowled < situation.oversTotal * 2) aggression -= 0.2;   // early collapse: consolidate
  if (situation.wicketsDown >= 7 && situation.ballsLeft > 18) aggression -= 0.1;                          // tail exposed: protect wickets
  aggression = Math.max(0, Math.min(1, aggression));

  // Cricket knowledge (lengths scaled for spin, which is slower and dips)
  const full = spin ? 2.5 : 3.5, good = spin ? 5.5 : 7.5;
  const onStumps = Math.abs(line) <= G.stumpHalfWidth + 0.08;
  const outsideOff = line > 0.28, legSide = line < -0.25;
  let shot: ShotId | null; let reason: string; let aim = 0; let loftDeg: number | undefined;
  const [aLo, aHi] = outsideOff ? [10, 70] : legSide ? [-70, -10] : [-35, 35];
  const deep = situation.field ? deepIn(situation.field, aLo, aHi) : 2;   // without field info assume a guarded deep
  if (height > 1.35) { shot = null; reason = 'short and rising — sways out of the line'; }
  else if (length < 1.0 && length >= 0) { shot = 'defend'; reason = 'yorker — digs it out'; }
  else if (length < 0) { shot = aggression > 0.4 ? 'drive' : 'defend'; reason = 'full toss — puts it away'; }
  else if (outsideOff && !(length < full) && rng() < profile.discipline) { shot = null; reason = 'outside off — leaves it'; }
  else if (length < full) {
    // Situational power hitting (D-026): lofts become attractive with intent AND an empty deep in that arc.
    const lure = aggression + (deep === 0 ? 0.2 : deep === 1 ? 0.05 : -0.1);
    shot = lure > 0.5 && rng() < lure ? 'loft' : 'drive';
    reason = shot === 'loft' ? (deep === 0 ? 'full — goes over the top, nobody in the deep' : 'full — takes on the fielder in the deep')
      : length < 2 ? 'overpitched — drives' : 'full — gets forward and drives';
  } else if (spin && length < good && aggression > 0.65 && deep <= 1 && rng() < (aggression - 0.5) * profile.skill) {
    shot = 'loft'; reason = 'spin, good length — skilled attacking batter goes over the top';
  } else if (length < good) {
    shot = onStumps || !outsideOff ? (aggression > 0.75 && rng() < 0.4 ? 'drive' : 'defend') : 'drive';
    reason = onStumps ? 'good length on the stumps — defends' : 'good length — plays at it';
  } else {
    shot = 'defend'; reason = 'short — back and across, defends (pull and cut arrive in M5)';
  }
  if (shot === 'drive' || shot === 'loft') {
    aim = situation.field ? chooseGap(situation.field, aLo, aHi, shot === 'loft') + (rng() - 0.5) * 10 * (1.2 - profile.skill) : aLo + (aHi - aLo) * rng();
    // Loft intent: for six over an empty deep, high; otherwise medium-high to clear a ring fielder.
    if (shot === 'loft') loftDeg = deep === 0 || aggression > 0.8 ? 32 : 24;
  }
  if (!shot) return none(reason, read);

  // Footwork from the read length (public information): forward to anything pitched up, back to the short ball.
  // Weaker batters misjudge the in-between lengths more often.
  const backFrom = spin ? 4.6 : 6.4;   // PROVISIONAL length (m from stumps) beyond which the batter goes back
  const fuzz = (1.2 - profile.skill) * 1.2 * (rng() - 0.5);
  const foot: Foot = length >= 0 && length + fuzz > backFrom ? 'back' : 'front';
  // Execution: plan the swing on the PREDICTED flight, then reaction limit and motor noise.
  const atFoot = pred.find(q => q.p[0] >= contactXFor(foot)) ?? atBat;
  const yLine = atFoot.p[1] + gauss(rng) * 0.03 * (1.4 - profile.skill);
  const handsZ = handsHeightFor(pred, foot);
  const decidedAt = obs.tObs;
  const ideal = idealSwingStart(pred, { shot, aimDeg: aim, yLine, handsZ, foot, decidedAt, ...(loftDeg === undefined ? {} : { loftDeg }) });
  if (ideal === null) return none('could not get a bat on it — leaves', read);
  const earliest = obs.tObs + profile.reaction;
  let ts = ideal + gauss(rng) * profile.timingSigma;
  if (ts < earliest) { ts = earliest; reason += ' (hurried)'; }
  const lf = loftDeg === undefined ? {} : { loftDeg };
  const pc = findContact(pred, { shot, aimDeg: aim, yLine, handsZ, foot, decidedAt, ts: ideal, ...lf });
  return { shot, ts, aimDeg: aim, yLine, handsZ, foot, decidedAt, ...lf, plannedContact: pc ? pc.t : ideal + 0.5 * SHOTS[shot].T, reason: `${reason}${foot === 'back' ? ' (back foot)' : ''}`, read, planned: ideal, earliest };
}

/** Late adjustment: the shot and its timing are committed; the bat line and hands height still follow the ball
 *  until shortly before the swing starts (information available by then only). */
export function refine(plan: AIDecision, late: Observation, profile: BatterProfile, rng: Rng): AIDecision {
  if (!plan.shot) return plan;
  const pred = predict(late);
  if (!pred) return plan;
  const atBat = pred.find(q => q.p[0] >= contactXFor(plan.foot));
  if (!atBat) return plan;
  const yLine = atBat.p[1] + gauss(rng) * 0.02 * (1.4 - profile.skill), handsZ = handsHeightFor(pred, plan.foot);
  // BAT-007: the correction starts after this look and is complete one visuomotor delay after it; the bat's path
  // before the look is unchanged.
  const steer = { t: late.tObs + AI.visuomotor - STEER_T, yLine, handsZ };
  // Swing-speed modulation: what was seen late can shift the timing a little (up to ~30 ms for the best players).
  // Timing can only be changed while the swing has not started, and never to before the batter could have acted on
  // this later look (or on the first read). Once the swing is under way only the bat's line and height are steered.
  let ts = plan.ts;
  const minTs = Math.max(plan.earliest ?? -Infinity, late.tObs + AI.visuomotor);
  if (plan.planned !== undefined && late.tObs < plan.ts && minTs <= plan.ts) {
    const again = idealSwingStart(pred, { shot: plan.shot, aimDeg: plan.aimDeg, yLine: plan.yLine, handsZ: plan.handsZ, foot: plan.foot, decidedAt: plan.decidedAt, steer, ...(plan.loftDeg === undefined ? {} : { loftDeg: plan.loftDeg }) });
    if (again !== null) { const lim = 0.035 * profile.skill; ts = Math.max(minTs, ts + Math.max(-lim, Math.min(lim, again - plan.planned))); }
  }
  return { ...plan, ts, steer };
}

/** The authoritative shot record for a decision (null = no stroke offered). */
export function shotInputOf(d: AIDecision): ShotInput | null {
  if (!d.shot) return null;
  const s: ShotInput = { shot: d.shot, ts: d.ts, aimDeg: d.aimDeg, yLine: d.yLine, handsZ: d.handsZ, foot: d.foot };
  if (d.decidedAt !== undefined) s.decidedAt = d.decidedAt;
  if (d.steer) s.steer = d.steer;
  if (d.loftDeg !== undefined) s.loftDeg = d.loftDeg;
  return s;
}

/** One full ball for the computer batter. `traj` reaches the AI only through observe(). */
export function playBall(traj: Trajectory, deliveryId: string, profile: BatterProfile, memory: BatterMemory, situation: Situation, rng: Rng): AIDecision {
  const cue = readAction(deliveryId, profile, memory, rng);
  const premeditate = rng() < 0.15 * (situation.runsNeeded !== null && situation.ballsLeft > 0 && situation.runsNeeded / situation.ballsLeft > 1.6 ? 3 : 1);
  const plan = decide(observe(traj, premeditate ? AI.decisionTime * 0.6 : AI.decisionTime, profile, cue, rng), profile, situation, rng);
  if (!plan.shot) return plan;
  // The last look that can still steer the bat is one visuomotor delay before the contact the batter expects.
  const expected = plan.plannedContact ?? plan.ts + 0.5 * SHOTS[plan.shot].T;
  const lastLook = Math.max(plan.ts - AI.lateLag, expected - AI.visuomotor);
  return refine(plan, observe(traj, lastLook, profile, cue, rng), profile, rng);
}

/** After the ball, the batter has seen the delivery and its behaviour: remember it (pattern adaptation). */
export function remember(memory: BatterMemory, deliveryId: string): BatterMemory {
  return { recent: [...memory.recent, deliveryId].slice(-12) };
}

/** Diagnostic for tests and tuning: estimation error of the AI's read against the real ball (not used by the AI). */
export function readError(traj: Trajectory, d: AIDecision): number | null {
  if (!d.read || !traj.events.bounce) return null;
  const realLength = G.batterStumpsX - traj.events.bounce.p[0];
  return Math.abs(realLength - d.read.length);
}
