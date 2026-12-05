/**
 * Umpire calls for a delivery: No ball and Wide (Laws 21, 22, 41.7; SRC-008 paraphrased) with the ICC limited-overs
 * wide guideline (SRC-034 Appendix C, paragraph 1). Pure.
 */
import { BALL, GEOMETRY as G } from './params';
import { type Trajectory } from './ball';

export const UMPIRE = {
  /** Wide guideline: 17 in (0.4318 m) inside each return crease; return creases 2.64 m apart (SRC-034 App. C). */
  wideGuidelineY: G.returnCreaseHalfSpan - 0.4318,
  /** Striker standing upright — PROVISIONAL body dimensions (per-player in M5). */
  strikerWaistZ: 1.0, strikerHeadZ: 1.75,
} as const;

export interface DeliveryCall { noBall: boolean; wide: boolean; reasons: string[] }

/**
 * @param overstepped front foot landed beyond the popping crease (Law 21.5.2)
 * @param contact     the striker hit the ball (a ball within reach cannot be a wide — Law 22.1.2)
 * SIMPLIFIED: the wide judgement ignores the striker's movement and uses the guideline on both sides; leg-side
 * strictness of limited-overs cricket and per-over short-ball limits are not modelled yet.
 */
export function callDelivery(traj: Trajectory, overstepped: boolean, contact: boolean): DeliveryCall {
  const reasons: string[] = [];
  let noBall = false;
  if (overstepped) { noBall = true; reasons.push('front foot over the popping crease (Law 21.5.2)'); }
  const crease = traj.samples.find(s => s.p[0] >= G.batterCreaseX);
  const bounced = traj.events.bounce !== undefined && traj.events.bounce.t <= (crease?.t ?? Infinity);
  if (!bounced && crease && crease.p[2] - BALL.radius > UMPIRE.strikerWaistZ) {
    noBall = true; reasons.push('full toss above waist height (Law 41.7.1)');
  }
  // A no-ball overrides a wide (Law 21.12). A wide requires the ball to be out of reach (Law 22.1.2): not if hit.
  let wide = false;
  if (!noBall && !contact && crease) {
    if (Math.abs(crease.p[1]) - BALL.radius > UMPIRE.wideGuidelineY) { wide = true; reasons.push('outside the wide guideline'); }
    else if (bounced && crease.p[2] - BALL.radius > UMPIRE.strikerHeadZ) { wide = true; reasons.push('over head height after bouncing (FPC 22.1.3)'); }
  }
  return { noBall, wide, reasons };
}
