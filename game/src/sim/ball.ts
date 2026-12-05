/**
 * Ball flight and ground contact — engine-agnostic, deterministic, DOM-free.
 * Model: CMKB-08 option B (point mass, fixed-step RK2 at SIM.dt). Position = ball CENTRE; contact uses the radius
 * (review 10 PHY-003). Spin force uses a vector Magnus approximation (PHY-005). Bounce is an impulse with a Coulomb
 * friction bound and a sliding->rolling transition (PHY-006). All coefficients come from params.ts and are provisional.
 */
import { AIR, BALL, GEOMETRY, SIM, type PitchProfile } from './params';
import { type Vec3, add, cross, len, norm, addScaled, lerp } from './vec';

export interface BallState { p: Vec3; v: Vec3; w: Vec3 }           // position (centre), velocity, angular velocity
export interface Aero { cs: number; cl: number; rho: number }      // swing coefficient, spin-force coefficient, air density
export interface Sample { t: number; p: Vec3 }

export interface OutfieldProfile { bounceE: number; bounceKeep: number; rollA0: number; rollA1: number }
export const OUTFIELD_DEFAULT: OutfieldProfile = { bounceE: 0.38, bounceKeep: 0.72, rollA0: 0.9, rollA1: 0.018 }; // PROVISIONAL (gap G-08-03); rollA1 0.03 -> 0.018 in M3 so firm drives can reach a 65 m rope (playtest tuning)

const AREA = Math.PI * BALL.radius * BALL.radius;
const INERTIA = BALL.inertiaFactor * BALL.mass * BALL.radius * BALL.radius;
const G = 9.81;

/** Aerodynamic + gravity acceleration. Swing is horizontal and perpendicular to the velocity (SRC-011 definition). */
export function acceleration(v: Vec3, w: Vec3, a: Aero): Vec3 {
  const sp = len(v);
  const k = 0.5 * a.rho * AREA / BALL.mass;
  let acc: Vec3 = [-k * AIR.cd * sp * v[0], -k * AIR.cd * sp * v[1], -k * AIR.cd * sp * v[2] - G];
  const h = Math.hypot(v[0], v[1]) || 1e-9;
  if (a.cs !== 0) acc = addScaled(acc, [-v[1] / h, v[0] / h, 0], k * a.cs * sp * sp);
  const wl = len(w);
  if (a.cl !== 0 && wl > 0 && sp > 0) {
    const f = cross(norm(w), [v[0] / sp, v[1] / sp, v[2] / sp]);
    acc = addScaled(acc, f, k * a.cl * sp * sp);
  }
  return acc;
}

/** Impulse bounce on a horizontal surface with restitution e and friction mu. Returns the new velocity and spin. */
export function bounce(v: Vec3, w: Vec3, e: number, mu: number): { v: Vec3; w: Vec3 } {
  const m = BALL.mass, r = BALL.radius;
  const jn = m * (1 + e) * Math.abs(v[2]);
  const sx = v[0] - r * w[1], sy = v[1] + r * w[0];        // contact-point slip: v + w x (0,0,-r)
  let jx = -(2 / 7) * m * sx, jy = -(2 / 7) * m * sy;      // impulse that reaches rolling (solid sphere)
  const jt = Math.hypot(jx, jy), jmax = mu * jn;
  if (jt > jmax && jt > 0) { jx *= jmax / jt; jy *= jmax / jt; }   // Coulomb bound: still sliding
  return {
    v: [v[0] + jx / m, v[1] + jy / m, e * Math.abs(v[2])],
    w: [w[0] + (r * jy) / INERTIA, w[1] - (r * jx) / INERTIA, w[2]],
  };
}

/** One RK2 (explicit midpoint) step. */
export function step(s: BallState, a: Aero, dt = SIM.dt): BallState {
  const a1 = acceleration(s.v, s.w, a);
  const vm = addScaled(s.v, a1, dt / 2);
  const a2 = acceleration(vm, s.w, a);
  return { p: addScaled(s.p, vm, dt), v: addScaled(s.v, a2, dt), w: s.w };
}

export interface DeliveryEvents {
  bounce?: { t: number; p: Vec3; speedIn: number; speedOut: number };
  atStumps?: { t: number; y: number; z: number; hits: boolean };
}
export interface Trajectory { samples: Sample[]; events: DeliveryEvents }

/**
 * Simulate a delivery from release until it is well past the batter's stumps.
 * Fixed step; identical inputs give identical outputs in the same runtime (cross-runtime: EXP-006).
 */
export function simulateDelivery(release: BallState, a: Aero, pitch: PitchProfile, tMax = 2.5): Trajectory {
  let s = release, t = 0;
  const samples: Sample[] = [{ t: 0, p: s.p }];
  const events: DeliveryEvents = {};
  const R = BALL.radius;
  while (t < tMax) {
    const prev = s;
    s = step(s, a);
    t += SIM.dt;
    if (!events.bounce && s.p[2] <= R) {
      const f = (prev.p[2] - R) / (prev.p[2] - s.p[2]);
      const p = lerp(prev.p, s.p, f);
      const tb = t - SIM.dt + f * SIM.dt;
      const speedIn = len(s.v);
      const nb = bounce(s.v, s.w, pitch.e, pitch.mu);
      s = { p: [p[0], p[1], R], v: nb.v, w: nb.w };
      events.bounce = { t: tb, p: s.p, speedIn, speedOut: len(nb.v) };
    } else if (events.bounce && s.p[2] < R) {
      s = { p: [s.p[0], s.p[1], R], v: [s.v[0], s.v[1], Math.abs(s.v[2]) * pitch.e], w: s.w };
    }
    if (!events.atStumps && s.p[0] >= GEOMETRY.batterStumpsX) {
      const f = (GEOMETRY.batterStumpsX - prev.p[0]) / (s.p[0] - prev.p[0]);
      const y = prev.p[1] + f * (s.p[1] - prev.p[1]), z = prev.p[2] + f * (s.p[2] - prev.p[2]);
      events.atStumps = { t: t - SIM.dt + f * SIM.dt, y, z, hits: Math.abs(y) <= GEOMETRY.stumpHalfWidth + R && z <= GEOMETRY.stumpHeight + R };
    }
    samples.push({ t, p: s.p });
    if (s.p[0] > GEOMETRY.batterStumpsX + 3) break;
  }
  return { samples, events };
}

/** Linear interpolation of a trajectory at time t (rendering is frame-rate independent, REQ-081). */
export function positionAt(samples: readonly Sample[], t: number): Vec3 {
  const first = samples[0]!;
  if (t <= 0) return first.p;
  const i = Math.min(samples.length - 2, Math.max(0, Math.floor(t / SIM.dt)));
  const a = samples[i]!, b = samples[i + 1]!;
  const f = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
  return lerp(a.p, b.p, f);
}

/** Post-contact flight over the outfield: flight, bounces, then rolling to a stop (or a boundary test by caller). */
export function simulateFree(start: BallState, a: Aero, of: OutfieldProfile, stop: (p: Vec3, aerial: boolean) => boolean, tMax = 12):
  { samples: Sample[]; firstLand?: Vec3; maxZairborne: number; end: Vec3; stoppedBy: 'rest' | 'predicate' | 'time' } {
  const R = BALL.radius;
  let s = start, t = 0, rolling = false, landed = false, firstLand: Vec3 | undefined, maxZ = s.p[2];
  const samples: Sample[] = [{ t: 0, p: s.p }];
  while (t < tMax) {
    if (!rolling) {
      s = step(s, a);
      if (s.p[2] <= R) {
        if (!firstLand) firstLand = [s.p[0], s.p[1], R];
        landed = true;
        if (Math.abs(s.v[2]) < 1.2) s = { p: [s.p[0], s.p[1], R], v: [s.v[0], s.v[1], 0], w: s.w }, rolling = true;
        else s = { p: [s.p[0], s.p[1], R], v: [s.v[0] * of.bounceKeep, s.v[1] * of.bounceKeep, -s.v[2] * of.bounceE], w: s.w };
      }
    } else {
      const sp = Math.hypot(s.v[0], s.v[1]);
      const dec = (of.rollA0 + of.rollA1 * sp * sp) * SIM.dt;
      if (sp <= dec) { samples.push({ t: t + SIM.dt, p: s.p }); return { samples, firstLand, maxZairborne: maxZ, end: s.p, stoppedBy: 'rest' }; }
      const k = 1 - dec / sp;
      s = { p: add(s.p, [s.v[0] * k * SIM.dt, s.v[1] * k * SIM.dt, 0]), v: [s.v[0] * k, s.v[1] * k, 0], w: s.w };
    }
    t += SIM.dt;
    if (!landed) maxZ = Math.max(maxZ, s.p[2]);
    samples.push({ t, p: s.p });
    if (stop(s.p, !landed)) return { samples, firstLand, maxZairborne: maxZ, end: s.p, stoppedBy: 'predicate' };
  }
  return { samples, firstLand, maxZairborne: maxZ, end: s.p, stoppedBy: 'time' };
}
