/**
 * Computer batter (M2). Fair by construction — the AI never sees the true trajectory:
 *   perceive(): a noisy, early, partial view of the flight (samples up to the decision time only) + a read of the
 *               bowler's action that can be wrong;
 *   decide():   its OWN forward model from that view -> length/line/height estimate -> cricket shot selection shaped by
 *               match situation and memory -> execution with reaction limit and motor noise.
 * The physics then resolves the real ball. Difficulty = better perception, reading, decisions and execution
 * (CM-000 "AI never cheats", review 13 §4). Values PROVISIONAL, for playtest tuning.
 */
import { GEOMETRY as G, PITCHES } from './params';
import { type Sample, type Trajectory, simulateDelivery } from './ball';
import { DELIVERIES, aeroFor } from './delivery';
import { BAT, type ShotId, handsHeightFor, idealSwingStart } from './bat';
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
export interface Situation { runsNeeded: number | null; ballsLeft: number; wicketsDown: number; oversTotal: number; ballsBowled: number }

/** Deliveries this batter has seen in the innings (their types are revealed by flight after each ball). */
export interface BatterMemory { recent: string[] }

/** Everything the AI is allowed to use about the current ball. */
export interface Observation { samples: readonly Sample[]; tObs: number; cue: string | null }

export const AI = {
  decisionTime: 0.13,        // s after release (sim) at which length is judged and the shot committed
  lateLag: 0.06,             // s before swing start: the last moment visual information can still adjust the bat line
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
  const n = s.length, t0 = s[0]!.t;
  const g = -9.81;
  const fit = (k: 0 | 1 | 2) => {
    let st = 0, stt = 0, sp = 0, stp = 0;
    for (const q of s) { const t = q.t - t0, y = q.p[k] - (k === 2 ? 0.5 * g * t * t : 0); st += t; stt += t * t; sp += y; stp += t * y; }
    const v = (n * stp - st * sp) / (n * stt - st * st), p0 = (sp - v * st) / n;
    return { p0, v };
  };
  const fx = fit(0), fy = fit(1), fz = fit(2);
  const fast = Math.hypot(fx.v, fy.v) > 24;   // seen speed decides the family when there is no read
  const d = (obs.cue && DELIVERIES[obs.cue]) || (fast ? DELIVERIES.pace! : { ...DELIVERIES.offbreak!, spinRev: 0, cl: 0 });
  const om = 2 * Math.PI * d.spinRev, ax = d.spinAxis, al = Math.hypot(...ax) || 1;
  const start = { p: [fx.p0, fy.p0, fz.p0] as Vec3, v: [fx.v, fy.v, fz.v] as Vec3, w: [ax[0] / al * om, ax[1] / al * om, ax[2] / al * om] as Vec3 };
  const tr = simulateDelivery(start, aeroFor(d), PITCHES.baseline!, 2.0);
  return tr.samples.map(q => ({ t: q.t + t0, p: q.p }));
}

export interface AIDecision {
  shot: ShotId | null; ts: number; aimDeg: number; yLine: number; handsZ: number;
  reason: string;          // cricket-language explanation for feedback/debug
  read: { length: number; line: number; height: number } | null;
}

/** Cricket judgement. Lengths in m from the striker's stumps. */
export function decide(obs: Observation, profile: BatterProfile, situation: Situation, rng: Rng): AIDecision {
  const pred = predict(obs);
  const none = (reason: string, read: AIDecision['read'] = null): AIDecision => ({ shot: null, ts: 0, aimDeg: 0, yLine: 0, handsZ: BAT.handsZ, reason, read });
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
  if (situation.wicketsDown >= 3 && situation.ballsBowled < situation.oversTotal * 2) aggression -= 0.2;   // early collapse: consolidate
  aggression = Math.max(0, Math.min(1, aggression));

  // Cricket knowledge (lengths scaled for spin, which is slower and dips)
  const full = spin ? 2.5 : 3.5, good = spin ? 5.5 : 7.5;
  const onStumps = Math.abs(line) <= G.stumpHalfWidth + 0.08;
  const outsideOff = line > 0.28, legSide = line < -0.25;
  let shot: ShotId | null; let reason: string; let aim = 0;
  if (height > 1.35) { shot = null; reason = 'short and rising — sways out of the line'; }
  else if (length < 1.0 && length >= 0) { shot = 'defend'; reason = 'yorker — digs it out'; }
  else if (length < 0) { shot = aggression > 0.4 ? 'drive' : 'defend'; reason = 'full toss — puts it away'; }
  else if (outsideOff && !(length < full) && rng() < profile.discipline) { shot = null; reason = 'outside off — leaves it'; }
  else if (length < full) {
    shot = aggression > 0.6 && rng() < aggression ? 'loft' : 'drive';
    reason = length < 2 ? 'overpitched — drives' : 'full — gets forward and drives';
  } else if (length < good) {
    shot = onStumps || !outsideOff ? (aggression > 0.75 && rng() < 0.4 ? 'drive' : 'defend') : 'drive';
    reason = onStumps ? 'good length on the stumps — defends' : 'good length — plays at it';
  } else {
    shot = 'defend'; reason = 'short — back and across, defends (pull and cut arrive in M5)';
  }
  if (shot === 'drive' || shot === 'loft') aim = outsideOff ? 25 + 20 * rng() : legSide ? -30 - 20 * rng() : -10 + 20 * rng();
  if (!shot) return none(reason, read);

  // Execution: plan the swing on the PREDICTED flight, then reaction limit and motor noise.
  const yLine = line + gauss(rng) * 0.03 * (1.4 - profile.skill);
  const handsZ = handsHeightFor(pred);
  const ideal = idealSwingStart(pred, { shot, aimDeg: aim, yLine, handsZ });
  if (ideal === null) return none('could not get a bat on it — leaves', read);
  const earliest = obs.tObs + profile.reaction;
  let ts = ideal + gauss(rng) * profile.timingSigma;
  if (ts < earliest) { ts = earliest; reason += ' (hurried)'; }
  return { shot, ts, aimDeg: aim, yLine, handsZ, reason, read };
}

/** Late adjustment: the shot and its timing are committed; the bat line and hands height still follow the ball
 *  until shortly before the swing starts (information available by then only). */
export function refine(plan: AIDecision, late: Observation, profile: BatterProfile, rng: Rng): AIDecision {
  if (!plan.shot) return plan;
  const pred = predict(late);
  if (!pred) return plan;
  const atBat = pred.find(q => q.p[0] >= BAT.handsX);
  if (!atBat) return plan;
  return { ...plan, yLine: atBat.p[1] + gauss(rng) * 0.02 * (1.4 - profile.skill), handsZ: handsHeightFor(pred) };
}

/** One full ball for the computer batter. `traj` reaches the AI only through observe(). */
export function playBall(traj: Trajectory, deliveryId: string, profile: BatterProfile, memory: BatterMemory, situation: Situation, rng: Rng): AIDecision {
  const cue = readAction(deliveryId, profile, memory, rng);
  const premeditate = rng() < 0.15 * (situation.runsNeeded !== null && situation.ballsLeft > 0 && situation.runsNeeded / situation.ballsLeft > 1.6 ? 3 : 1);
  const plan = decide(observe(traj, premeditate ? AI.decisionTime * 0.6 : AI.decisionTime, profile, cue, rng), profile, situation, rng);
  if (!plan.shot) return plan;
  return refine(plan, observe(traj, plan.ts - AI.lateLag, profile, cue, rng), profile, rng);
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
