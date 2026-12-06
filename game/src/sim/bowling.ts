/**
 * Player bowling execution: intent (delivery type, pitch-map target) + release timing -> executed release.
 * One causal chain: the player's release-timing error moves where the ball lands; a skill-scaled scatter is drawn
 * from the seeded Rng. No outcome is chosen here — the flight model decides what happens. Values PROVISIONAL.
 */
import { GEOMETRY as G } from './params';
import { DELIVERIES, type ReleaseAim, solveAim } from './delivery';
import { type Rng, gauss } from './rng';

export interface BowlingIntent { deliveryId: string; length: number; line: number }   // length: m from striker's stumps; line: y (m), + = off side
export interface BowlerSkill { accuracy: number }   // 0..1

export const BOWLING = {
  releaseWindow: 0.15,      // s either side of the ideal release accepted at all (beyond: a wild delivery)
  overstepLate: 0.10,       // s late in the stride -> front foot lands over the popping crease (no-ball) — game rule
  lengthPerSecond: 22,      // m of length change per s of release error (late = shorter) — PROVISIONAL
  linePerSecond: 2.5,       // m of line drift per s of release error
  baseLineSigma: 0.05, baseLengthSigma: 0.25,   // m, at accuracy 1
} as const;

export interface Execution { aim: ReleaseAim; target: { length: number; line: number }; overstepped: boolean; releaseError: number; quality: string }

/** @param releaseError player's release timing error (s; + = late) */
export function executeDelivery(intent: BowlingIntent, releaseError: number, skill: BowlerSkill, rng: Rng): Execution {
  const d = DELIVERIES[intent.deliveryId];
  if (!d) throw new Error(`unknown delivery ${intent.deliveryId}`);
  const e = Math.max(-BOWLING.releaseWindow * 2, Math.min(BOWLING.releaseWindow * 2, releaseError));
  const spread = 1 + 2 * (1 - Math.max(0, Math.min(1, skill.accuracy)));
  const length = intent.length + e * BOWLING.lengthPerSecond + gauss(rng) * BOWLING.baseLengthSigma * spread;
  const line = intent.line + e * BOWLING.linePerSecond * Math.sign(gauss(rng) || 1) + gauss(rng) * BOWLING.baseLineSigma * spread;
  // keep the bounce on the pitch (a full toss emerges when the length is negative: target beyond the stumps)
  const tx = G.batterStumpsX - Math.max(-1.5, Math.min(14, length));
  const ty = Math.max(-1.2, Math.min(1.2, line));
  const aim = solveAim(d, tx, ty).aim;
  const a = Math.abs(e);
  const quality = a < 0.02 ? 'perfect release' : a < 0.05 ? 'good release' : a < 0.1 ? (e > 0 ? 'late release' : 'early release') : 'wild release';
  return { aim, target: { length, line }, overstepped: e > BOWLING.overstepLate, releaseError: e, quality };
}
