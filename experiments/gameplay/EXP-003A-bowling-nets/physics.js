/* EXP-003A physics — disposable research harness (G0). NOT production code; selects no engine.
 * Point-mass ball, fixed-step RK2 (CMKB-08 option B), impulse bounce with Coulomb friction.
 * Coordinates (metres): x down the pitch from the bowler's popping crease toward the batter;
 * y lateral, +y = bowler's right = OFF side for a right-handed batter; z up.
 * Every coefficient below is labelled: SRC-xxx where sourced, otherwise ASSUMPTION (tune in playtest).
 */
(function (root) {
  'use strict';
  const M = 0.156;                 // kg (SRC-011 uses 0.156 kg)
  const R = 0.036;                 // m radius (ASSUMPTION within Law 4 range)
  const A = Math.PI * R * R;
  const G = 9.81;
  const I = 0.4 * M * R * R;       // solid-sphere inertia (ASSUMPTION; real ball is layered)
  const DT = 1 / 240;              // fixed simulation step, independent of rendering (REQ-081)

  const GEOM = {                    // Law 6–8 values (CMKB-01/06); stump width 22.86 cm, height 71.1 cm
    pitchLen: 20.12, halfWidth: 1.52,
    bowlerStumpsX: -1.22, batterStumpsX: 18.9, batterCreaseX: 17.68,
    stumpHalfWidth: 0.1143, stumpHeight: 0.711,
  };

  const PITCH = { e: 0.48, mu: 0.32 };   // ASSUMPTION; SRC-014 lab CoR 0.3-0.4 (vertical drops) - tune
  const AIR = { rho: 1.2, cd: 0.45 };    // rho sea level; cd ASSUMPTION (gap G-08-01)

  // EXP-003A delivery set (G0 exit criteria v0.3 §4a). Values are ASSUMPTIONS for playtest tuning,
  // anchored where possible: pace 27-45 m/s (SRC-011); spin 17-20 m/s, ~25 rev/s (SRC-037); Cs 0.25-0.35 (SRC-011).
  const DELIVERIES = {
    straight: { label: 'Straight pace', speed: 37.0, h: 2.2, cs: 0.0, spinRev: 0, axis: [0, 1, 0], cl: 0 },
    outswinger: { label: 'Outswinger', speed: 36.0, h: 2.2, cs: 0.30, spinRev: 0, axis: [0, 1, 0], cl: 0 },
    offbreak: { label: 'Off-break', speed: 20.0, h: 2.0, cs: 0.0, spinRev: 25, axis: [0.80, 0.35, 0.48], cl: 0.12 },
    slower: { label: 'Slower ball', speed: 28.5, h: 2.2, cs: 0.0, spinRev: 0, axis: [0, 1, 0], cl: 0 },
  };

  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  function accel(v, w, d) {
    const sp = Math.hypot(v[0], v[1], v[2]);
    const k = 0.5 * AIR.rho * A / M;
    let ax = -k * AIR.cd * sp * v[0], ay = -k * AIR.cd * sp * v[1], az = -k * AIR.cd * sp * v[2] - G;
    const h = Math.hypot(v[0], v[1]) || 1e-9;
    // swing: horizontal, perpendicular to velocity (SRC-011 definition)
    ax += k * d.cs * sp * sp * (-v[1] / h);
    ay += k * d.cs * sp * sp * (v[0] / h);
    // spin force (Magnus, simplified): along (w_hat x v_hat), coefficient cl ASSUMPTION (gap G-08-05)
    const wl = Math.hypot(w[0], w[1], w[2]);
    if (wl > 0 && d.cl > 0) {
      const f = cross([w[0] / wl, w[1] / wl, w[2] / wl], [v[0] / sp, v[1] / sp, v[2] / sp]);
      ax += k * d.cl * sp * sp * f[0]; ay += k * d.cl * sp * sp * f[1]; az += k * d.cl * sp * sp * f[2];
    }
    return [ax, ay, az];
  }

  function bounce(v, w, pitch) {
    const vz = v[2];
    const jn = M * (1 + pitch.e) * Math.abs(vz);
    // contact-point slip velocity: v + w x (0,0,-R)
    const sx = v[0] - R * w[1], sy = v[1] + R * w[0];
    let jx = -(2 / 7) * M * sx, jy = -(2 / 7) * M * sy;        // impulse to reach rolling
    const jt = Math.hypot(jx, jy), jmax = pitch.mu * jn;
    if (jt > jmax) { jx *= jmax / jt; jy *= jmax / jt; }        // Coulomb limit
    const nv = [v[0] + jx / M, v[1] + jy / M, pitch.e * Math.abs(vz)];
    const nw = [w[0] + (R * jy) / I, w[1] + (-R * jx) / I, w[2]];
    return [nv, nw];
  }

  /** Simulate from release; returns fixed-step samples {t,p} and events. Deterministic for equal inputs. */
  function simulate(rel, d, pitch, tMax) {
    pitch = pitch || PITCH;
    const el = rel.elev * Math.PI / 180, az = rel.azim * Math.PI / 180;
    let v = [d.speed * Math.cos(el) * Math.cos(az), d.speed * Math.cos(el) * Math.sin(az), d.speed * Math.sin(el)];
    const ax = norm(d.axis), om = 2 * Math.PI * d.spinRev;
    let w = [ax[0] * om, ax[1] * om, ax[2] * om];
    let p = [0, rel.y0 || 0, d.h];
    const out = [{ t: 0, p: p.slice() }];
    let t = 0, bounced = null, atStumps = null;
    while (t < (tMax || 2.5)) {
      const a1 = accel(v, w, d);
      const vm = [v[0] + a1[0] * DT / 2, v[1] + a1[1] * DT / 2, v[2] + a1[2] * DT / 2];
      const a2 = accel(vm, w, d);
      const pp = p.slice();
      p = [p[0] + vm[0] * DT, p[1] + vm[1] * DT, p[2] + vm[2] * DT];
      v = [v[0] + a2[0] * DT, v[1] + a2[1] * DT, v[2] + a2[2] * DT];
      t += DT;
      if (!bounced && p[2] <= R) {
        const f = (pp[2] - R) / (pp[2] - p[2]);
        p = [pp[0] + f * (p[0] - pp[0]), pp[1] + f * (p[1] - pp[1]), R];
        bounced = { t: t - DT + f * DT, x: p[0], y: p[1], vBefore: Math.hypot(v[0], v[1], v[2]) };
        [v, w] = bounce(v, w, pitch);
        bounced.vAfter = Math.hypot(v[0], v[1], v[2]);
      } else if (bounced && p[2] < R) { p[2] = R; v[2] = Math.abs(v[2]) * pitch.e; }
      if (!atStumps && p[0] >= GEOM.batterStumpsX) {
        const f = (GEOM.batterStumpsX - pp[0]) / (p[0] - pp[0]);
        atStumps = { t: t - DT + f * DT, y: pp[1] + f * (p[1] - pp[1]), z: pp[2] + f * (p[2] - pp[2]) };
        atStumps.hitsStumps = Math.abs(atStumps.y) <= GEOM.stumpHalfWidth + R && atStumps.z <= GEOM.stumpHeight + R;
      }
      out.push({ t, p: p.slice() });
      if (p[0] > GEOM.batterStumpsX + 3) break;
    }
    return { samples: out, bounce: bounced, atStumps };
  }

  /** Solve release elevation/azimuth so the ball first lands at (tx, ty). Shooting method, few iterations. */
  function solveRelease(d, tx, ty, y0, pitch) {
    let elev = -4, azim = 0;
    for (let i = 0; i < 25; i++) {
      const r = simulate({ elev, azim, y0 }, d, pitch, 2.5).bounce;
      if (!r) { elev -= 1; continue; }
      const ex = tx - r.x, ey = ty - r.y;
      if (Math.abs(ex) < 0.005 && Math.abs(ey) < 0.005) break;
      const r2 = simulate({ elev: elev + 0.1, azim, y0 }, d, pitch, 2.5).bounce;
      const dxde = r2 ? (r2.x - r.x) / 0.1 : 1;
      elev += Math.max(-2, Math.min(2, ex / (dxde || 1)));
      azim += (ey / Math.max(r.x, 1)) * 180 / Math.PI;
    }
    return { elev, azim, y0 };
  }

  /** Deterministic PRNG (mulberry32) for reproducible trial sequences. */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Sample state at time t by linear interpolation between fixed steps (render is frame-rate independent). */
  function stateAt(samples, t) {
    if (t <= 0) return samples[0].p;
    const i = Math.min(samples.length - 2, Math.floor(t / DT));
    const a = samples[i], b = samples[i + 1], f = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    return [a.p[0] + f * (b.p[0] - a.p[0]), a.p[1] + f * (b.p[1] - a.p[1]), a.p[2] + f * (b.p[2] - a.p[2])];
  }

  root.CMPhysics = { M, R, DT, GEOM, PITCH, AIR, DELIVERIES, simulate, solveRelease, rng, stateAt };
})(typeof globalThis !== 'undefined' ? globalThis : this);
