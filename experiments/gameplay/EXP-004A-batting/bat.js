/* EXP-004A bat model — disposable research harness (G0). NOT production code; selects no engine.
 * One chain, one penalty (review 10 CTL-002):
 *   player input (line, aim, shot, swing start) -> bat movement -> contact geometry -> impulse -> ball flight.
 * No outcome tables, no hidden randomness, no extra "quality" multiplier.
 * Conventions (review 10 PHY-003): positions are BALL CENTRES; collisions use the ball radius R.
 * Coordinates as physics.js: x toward the batter, +y = off side (RH batter), z up.
 * All values are ASSUMPTIONS unless a SRC is given. Tune in playtest.
 */
(function (root) {
  'use strict';
  const P = root.CMPhysics, G = P.GEOM, R = P.R, M = P.M;

  const BAT = {
    handsX: 17.35, handsZ: 0.95,         // hands a little in front of the popping crease (front-foot contact) ASSUMPTION
    handle: 0.30, toe: 0.86,             // blade spans 0.30-0.86 m from the hands ASSUMPTION (Law 5 limits: CMKB-06)
    halfWidth: 0.054,                    // 108 mm max blade width / 2 (Law 5, CMKB-06)
    halfThick: 0.030,                    // effective half-thickness for the face test ASSUMPTION
    Ihand: 0.35,                         // MOI about the handle end, kg m^2: 0.321-0.381 measured (SRC-012)
    sweet: 0.68,                         // sweet spot, m from the hands ASSUMPTION
    aimGain: 0.55,                       // swing-plane heading = aimGain x aim: a rebound roughly doubles the face angle,
                                         // so the ball leaves near the aimed direction ASSUMPTION (tuned in check.js)
    handsZmin: 0.75, handsZmax: 1.45,    // reach limits for the vertical hands adjustment ASSUMPTION
  };
  // Swing families. The backlift (th0) is taken automatically during the bowler's stride; the click starts the downswing.
  // softHands: a loose grip lowers the effective bat mass and restitution in a block (ASSUMPTION; grip compliance)
  const SHOTS = {
    drive:  { label: 'Drive',        th0: -100, th1: 75, T: 0.20, loft: 0 },
    loft:   { label: 'Lofted drive', th0: -110, th1: 85, T: 0.19, loft: 24 },
    defend: { label: 'Defend',       th0: -35,  th1: 8,  T: 0.32, loft: -6, softHands: { mEffMax: 0.9, e: 0.25 } },
  };
  const rad = Math.PI / 180;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  function theta(shot, ts, t) {                  // degrees; smoothstep downswing from ts over T
    const s = SHOTS[shot];
    if (ts === null || t <= ts) return s.th0;
    const u = Math.min(1, (t - ts) / s.T);
    return s.th0 + (s.th1 - s.th0) * u * u * (3 - 2 * u);
  }
  /** Bat frame for an angle: hands H, blade direction b (hands->toe), face normal n0, width direction w. */
  function frame(thDeg, aimDeg, yLine, handsZ) {
    const th = thDeg * rad, a = aimDeg * BAT.aimGain * rad;
    const u = [-Math.cos(a), Math.sin(a), 0];    // swing heading: aim 0 = straight back past the bowler, + = off side
    const H = [BAT.handsX, yLine, handsZ === undefined ? BAT.handsZ : handsZ];
    const b = [Math.sin(th) * u[0], Math.sin(th) * u[1], -Math.cos(th)];
    const n0 = [Math.cos(th) * u[0], Math.cos(th) * u[1], Math.sin(th)];
    const w = norm(cross(b, n0));
    return { H, b, n0, w, u };
  }
  function bladePoint(f, s) { return add(f.H, f.b, s); }

  /** EXP-004A simplification: the hands move vertically to the ball's height where it reaches the hands' x, so the
   *  blade is near vertical at contact. Line (lateral) is the player's; height is assisted (documented limitation). */
  function handsHeight(delivery) {
    const q = delivery.samples.find(s => s.p[0] >= BAT.handsX) || delivery.samples[delivery.samples.length - 1];
    return Math.max(BAT.handsZmin, Math.min(BAT.handsZmax, q.p[2] + BAT.sweet));
  }

  /** Swept bat-vs-ball test (review 10 PHY-007): 8 sub-steps per 1/240 s step plus a face-plane crossing check. */
  function findContact(delivery, input) {
    const s = SHOTS[input.shot], steps = delivery.samples, SUB = 8;
    if (input.handsZ === undefined) input.handsZ = handsHeight(delivery);
    let prevH = null;
    for (let i = 1; i < steps.length; i++) {
      const A = steps[i - 1], B = steps[i];
      if (B.t < input.ts) continue;
      if (A.t > input.ts + s.T) break;
      for (let k = 1; k <= SUB; k++) {
        const t = A.t + (B.t - A.t) * k / SUB;
        if (t < input.ts) continue;
        const c = add(A.p, sub(B.p, A.p), k / SUB);
        const f = frame(theta(input.shot, input.ts, t), input.aim, input.yLine, input.handsZ);
        const rel = sub(c, f.H), sAlong = dot(rel, f.b), h = dot(rel, f.n0), w = dot(rel, f.w);
        const inBlade = sAlong >= BAT.handle && sAlong <= BAT.toe + R * 0.5 && Math.abs(w) <= BAT.halfWidth + R * 0.7;
        const touching = Math.abs(h) <= R + BAT.halfThick;
        const crossed = prevH !== null && Math.sign(prevH) !== Math.sign(h);      // tunnelling guard
        prevH = h;
        if (inBlade && (touching || crossed)) {
          const vBall = sub(B.p, A.p).map(x => x / (B.t - A.t));
          return { t, c, f, s: sAlong, w, vBall };
        }
      }
    }
    return null;
  }

  /** Impulse at the contact point. Effective mass from the bat's MOI about the hands (SRC-012); COR by blade position. */
  function impact(contact, input) {
    const shot = SHOTS[input.shot], dt = 0.002;
    const pNow = bladePoint(contact.f, contact.s);
    const f2 = frame(theta(input.shot, input.ts, contact.t + dt), input.aim, input.yLine, input.handsZ);
    const f1 = frame(theta(input.shot, input.ts, contact.t - dt), input.aim, input.yLine, input.handsZ);
    const vBat = sub(bladePoint(f2, contact.s), bladePoint(f1, contact.s)).map(x => x / (2 * dt));
    // face normal; lofted shots open the face upward, defence closes it slightly (ASSUMPTION; geometry simplification)
    let n = norm(add(contact.f.n0, [0, 0, 1], Math.tan(shot.loft * rad)));
    const edgeStart = BAT.halfWidth - 0.012;
    const ex = Math.max(0, Math.min(1, (Math.abs(contact.w) - edgeStart) / (R * 0.7 + 0.012)));
    if (ex > 0) n = norm(add(n.map(x => x * (1 - 0.8 * ex)), contact.f.w, Math.sign(contact.w) * 1.2 * ex));
    const vr = dot(sub(contact.vBall, vBat), n);
    if (vr >= 0) return null;                                  // separating: no impact
    let mEff = Math.min(1.4, BAT.Ihand / (contact.s * contact.s));
    let e = (0.32 + 0.23 * Math.exp(-(((contact.s - BAT.sweet) / 0.12) ** 2))) * (1 - 0.5 * ex);  // ASSUMPTION
    if (shot.softHands) { mEff = Math.min(mEff, shot.softHands.mEffMax); e = Math.min(e, shot.softHands.e); }
    const J = -(1 + e) * vr / (1 / M + 1 / mEff);
    let v = add(contact.vBall, n, J / M);
    const vn = dot(v, n);
    const vt = sub(v, n.map(x => x * vn));
    v = add(n.map(x => x * vn), vt, 0.85);                     // tangential loss ASSUMPTION
    return { v, n, e, mEff, edge: ex, batSpeed: Math.hypot(vBat[0], vBat[1], vBat[2]) };
  }

  /** Post-contact flight: gravity + drag, ground bounces, then rolling (outfield values are ASSUMPTIONS, gap G-08-03). */
  function flight(p0, v0, opt) {
    const DT = P.DT, k = 0.5 * P.AIR.rho * Math.PI * R * R / M * P.AIR.cd;
    const centre = [(G.bowlerStumpsX + G.batterStumpsX) / 2, 0];
    const bR = opt.boundary;
    let p = p0.slice(), v = v0.slice(), t = 0, bounced = false, maxZ = p[2], maxZair = p[2], firstLand = null, rolling = false;
    const out = [{ t: 0, p: p.slice() }];
    let result = null;
    while (t < 12) {
      if (!rolling) {
        const sp = Math.hypot(v[0], v[1], v[2]);
        v = [v[0] - k * sp * v[0] * DT, v[1] - k * sp * v[1] * DT, v[2] - (k * sp * v[2] + 9.81) * DT];
        p = add(p, v, DT);
        if (p[2] <= R) {
          p[2] = R;
          if (!firstLand) firstLand = p.slice();
          bounced = true;
          if (Math.abs(v[2]) < 1.2) { rolling = true; v[2] = 0; }
          else { v = [v[0] * 0.72, v[1] * 0.72, -v[2] * 0.38]; }   // outfield bounce ASSUMPTION
        }
      } else {
        const sp = Math.hypot(v[0], v[1]);
        const dec = (0.9 + 0.03 * sp * sp) * DT;                      // rolling deceleration ASSUMPTION
        if (sp <= dec) { result = result || { kind: 'stopped' }; break; }
        v = [v[0] * (1 - dec / sp), v[1] * (1 - dec / sp), 0];
        p = add(p, v, DT);
      }
      t += DT; maxZ = Math.max(maxZ, p[2]); if (!bounced) maxZair = Math.max(maxZair, p[2]);
      out.push({ t, p: p.slice() });
      // stumps behind the batter (played on)
      if (!result && p[0] >= G.batterStumpsX && out[out.length - 2].p[0] < G.batterStumpsX &&
          Math.abs(p[1]) <= G.stumpHalfWidth + R && p[2] <= G.stumpHeight + R) { result = { kind: 'played-on' }; break; }
      if (Math.hypot(p[0] - centre[0], p[1] - centre[1]) >= bR) { result = { kind: bounced ? 'four' : 'six' }; break; }
    }
    return { samples: out, result: result || { kind: 'stopped' }, firstLand, maxZ, maxZair, end: p };
  }

  /** Simplified scoring targets (NOT fielding): by where the ball stops, measured from the striker's stumps. */
  function score(fl) {
    const k = fl.result.kind;
    if (k === 'six') return { runs: 6, label: 'SIX' };
    if (k === 'four') return { runs: 4, label: 'FOUR' };
    if (k === 'played-on') return { runs: 0, label: 'Played on — bowled', out: true };
    const d = Math.hypot(fl.end[0] - G.batterStumpsX, fl.end[1]);
    const carry = fl.firstLand ? Math.hypot(fl.firstLand[0] - G.batterStumpsX, fl.firstLand[1]) : 0;
    const aerial = fl.firstLand && fl.maxZair > 2.0 && carry > 8 && carry < 60;   // simplified catch-chance flag
    const behind = fl.end[0] > G.batterStumpsX + 1;
    let runs = d < 22 ? 0 : d < 42 ? 1 : 2;
    let label = runs === 0 ? 'Dot (infield)' : runs === 1 ? 'Single (simplified)' : 'Two (simplified)';
    if (aerial) label += ' · in the air: catch chance';
    if (behind && fl.firstLand && fl.firstLand[0] > G.batterStumpsX + 1.5 && fl.firstLand[2] !== undefined) label += ' · behind square';
    return { runs, label, aerial };
  }

  /** Feedback only (no effect on outcome): the swing start that would have met the ball nearest the sweet spot. */
  function idealStart(delivery, input) {
    let best = null;
    for (let ts = -0.1; ts < 1.6; ts += 0.002) {
      const c = findContact(delivery, Object.assign({}, input, { ts, handsZ: undefined }));
      if (!c) continue;
      const q = Math.abs(c.s - BAT.sweet) + 2 * Math.max(0, Math.abs(c.w) - (BAT.halfWidth - 0.012));
      if (!best || q < best.q) best = { ts, q };
    }
    return best ? best.ts : null;
  }

  root.CMBat = { BAT, SHOTS, handsHeight, theta, frame, bladePoint, findContact, impact, flight, score, idealStart };
})(typeof globalThis !== 'undefined' ? globalThis : this);
