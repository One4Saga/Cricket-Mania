/**
 * Bowling: delivery types as regions of one release-parameter space (CMKB-08 §2), and a numerical inverse that
 * aims a delivery at a pitch-map target against the ACTUAL flight model (review 10 CTL-004).
 */
import { AIR, PITCHES, type PitchProfile } from './params';
import { type Aero, type BallState, type Trajectory, simulateDelivery } from './ball';
import { norm, type Vec3 } from './vec';

export interface DeliveryType {
  id: string; label: string;
  speed: number;          // m/s release speed
  releaseHeight: number;  // m
  cs: number;             // swing coefficient (+ = toward the off side for a RH batter)
  spinRev: number;        // rev/s
  spinAxis: Vec3;         // unit-ish; normalised on use
  cl: number;             // spin-force coefficient
}

/** PROVISIONAL values carried from EXP-003A (speeds and spin anchored to SRC-011/SRC-037). */
export const DELIVERIES: Record<string, DeliveryType> = {
  pace:       { id: 'pace', label: 'Stock pace', speed: 37.0, releaseHeight: 2.2, cs: 0.0, spinRev: 0, spinAxis: [0, 1, 0], cl: 0 },
  outswinger: { id: 'outswinger', label: 'Outswinger', speed: 36.0, releaseHeight: 2.2, cs: 0.30, spinRev: 0, spinAxis: [0, 1, 0], cl: 0 },
  inswinger:  { id: 'inswinger', label: 'Inswinger', speed: 36.0, releaseHeight: 2.2, cs: -0.30, spinRev: 0, spinAxis: [0, 1, 0], cl: 0 },
  slower:     { id: 'slower', label: 'Slower ball', speed: 28.5, releaseHeight: 2.2, cs: 0.0, spinRev: 0, spinAxis: [0, 1, 0], cl: 0 },
  offbreak:   { id: 'offbreak', label: 'Off-break', speed: 20.0, releaseHeight: 2.0, cs: 0.0, spinRev: 25, spinAxis: [0.80, 0.35, 0.48], cl: 0.12 },
  legbreak:   { id: 'legbreak', label: 'Leg-break', speed: 20.5, releaseHeight: 2.0, cs: 0.0, spinRev: 25, spinAxis: [-0.80, 0.35, -0.48], cl: 0.12 },
};

export interface ReleaseAim { elevDeg: number; azimDeg: number; y0: number }

export function releaseState(d: DeliveryType, aim: ReleaseAim): BallState {
  const el = aim.elevDeg * Math.PI / 180, az = aim.azimDeg * Math.PI / 180;
  const ax = norm(d.spinAxis), om = 2 * Math.PI * d.spinRev;
  return {
    p: [0, aim.y0, d.releaseHeight],
    v: [d.speed * Math.cos(el) * Math.cos(az), d.speed * Math.cos(el) * Math.sin(az), d.speed * Math.sin(el)],
    w: [ax[0] * om, ax[1] * om, ax[2] * om],
  };
}

export function aeroFor(d: DeliveryType, rho: number = AIR.rhoSeaLevel): Aero { return { cs: d.cs, cl: d.cl, rho }; }

export function bowl(d: DeliveryType, aim: ReleaseAim, pitch: PitchProfile = PITCHES.baseline!, rho?: number): Trajectory {
  return simulateDelivery(releaseState(d, aim), aeroFor(d, rho), pitch);
}

/**
 * Solve release elevation/azimuth so the first bounce lands at (tx, ty). Shooting method on the real model.
 * Returns the aim and the residual miss (m). Perfect execution therefore lands within `tol` of the target.
 */
export function solveAim(d: DeliveryType, tx: number, ty: number, y0 = 0, pitch: PitchProfile = PITCHES.baseline!, tol = 0.005):
  { aim: ReleaseAim; residual: number } {
  let elev = -4, azim = 0, residual = Infinity;
  for (let i = 0; i < 30; i++) {
    const b = bowl(d, { elevDeg: elev, azimDeg: azim, y0 }, pitch).events.bounce;
    if (!b) { elev -= 1; continue; }
    const ex = tx - b.p[0], ey = ty - b.p[1];
    residual = Math.hypot(ex, ey);
    if (residual < tol) break;
    const b2 = bowl(d, { elevDeg: elev + 0.1, azimDeg: azim, y0 }, pitch).events.bounce;
    const dxde = b2 ? (b2.p[0] - b.p[0]) / 0.1 : 1;
    elev += Math.max(-2, Math.min(2, ex / (dxde || 1)));
    azim += (ey / Math.max(b.p[0], 1)) * 180 / Math.PI;
  }
  return { aim: { elevDeg: elev, azimDeg: azim, y0 }, residual };
}
