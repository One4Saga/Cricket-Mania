/**
 * The play after the ball passes the bat (M3): fielders, running between the wickets, throws, wicket breaking and the
 * umpire's decision — one deterministic, fixed-step simulation that records each event in chronological order.
 *
 * Fairness: fielders and batters judge from OBSERVED state only (ball position/velocity now, players' positions and
 * public traits) through a simple predictor; the real ball then follows the physics. Execution (catching, gathering,
 * throwing) has physical error scaled by traits — no hidden success probabilities.
 * Laws (2017 Code 4th Ed., SRC-008, paraphrased): runs 18.8.2/18.9, ends 18.11/18.12, boundary 19.8, winning run 16.6.1,
 * run out 38 with ground 30.1. SIMPLIFIED items are marked; values PROVISIONAL.
 */
import { BALL, GEOMETRY as G } from './params';
import { type OutfieldProfile, OUTFIELD_DEFAULT, type Sample, type Trajectory, simulateFree } from './ball';
import { type Fielder } from './field';
import { type Rng, gauss, mulberry32 } from './rng';
import { type Vec3 } from './vec';

export interface Venue { boundaryRadius: number; centre: [number, number] }
export interface RunnerTraits { speed: number; accel: number; risk: number; judgement: number }   // risk/judgement 0..1
export const RUNNERS = {
  quick: { speed: 7.6, accel: 5.5, risk: 0.6, judgement: 0.8 },
  average: { speed: 7.0, accel: 5.0, risk: 0.45, judgement: 0.65 },
  slow: { speed: 6.2, accel: 4.4, risk: 0.3, judgement: 0.5 },
} as const satisfies Record<string, RunnerTraits>;

export const RUN = {
  creaseS: G.batterCreaseX, creaseB: 0,        // popping creases (striker's end, bowler's end)
  groundReach: 0.9,                            // m: bat grounded ahead of the body when making ground (Law 30.1)
  turn: 0.35,                                  // s to turn at the crease
  backUp: 0.9,                                 // m the non-striker has backed up at release
  breakTime: 0.15,                             // s to break the wicket with the ball in hand
  receiveReach: 1.6,                           // m a receiver at the stumps can take a throw
} as const;
const STUMPS = { S: [G.batterStumpsX, 0, 0] as Vec3, B: [G.bowlerStumpsX, 0, 0] as Vec3 };
type End = 'S' | 'B';
const otherEnd = (e: End): End => (e === 'S' ? 'B' : 'S');

export type PlayEventKind = 'contact' | 'pursuit' | 'call' | 'another' | 'send-back' | 'catch' | 'drop' | 'collect' | 'fumble' | 'take'
  | 'crossed' | 'run' | 'throw' | 'at-wicket' | 'wicket-broken' | 'run-out' | 'not-out' | 'boundary' | 'won' | 'dead';
export interface PlayEvent { t: number; kind: PlayEventKind; who?: string; detail?: string }

export interface PlayInput {
  delivery: Trajectory;
  contactT: number | null;                     // bat contact time, or null (ball passed the bat)
  after: readonly Sample[] | null;             // post-contact flight, t relative to contactT
  fielders: readonly Fielder[];
  names: { fielders: readonly string[]; striker: string; nonStriker: string };
  runners: { striker: RunnerTraits; nonStriker: RunnerTraits };
  venue: Venue;
  runsToWin: number | null;                    // runs this delivery still needs for victory (after its extras)
  /** Who decides runs: 'ai' (both batters), 'human' (only calls made through call()), 'assist' (AI calls, human overrides) */
  calls: 'ai' | 'human' | 'assist';
  seed: number;
  outfield?: OutfieldProfile;
  /** false on a no-ball or free hit: the striker cannot be caught, so a catch is only possession and play goes on
   *  (Law 21.17; free-hit playing condition 21.18.2; Codex review on PR #17). Default true. */
  catchDismisses?: boolean;
}

/** Throw to the end where a run-out is most likely: the largest margin (runner's time to ground minus the fielding
 *  side's time to break the wicket; positive = the wicket can be broken first). Null when no runner is out of ground. */
export function chooseRunOutEnd<E extends string>(cands: readonly { end: E; margin: number }[]): E | null {
  let best: E | null = null, m = -Infinity;
  for (const c of cands) if (c.margin > m) { m = c.margin; best = c.end; }
  return best;
}

export interface PlayResult {
  runs: number;                                // runs credited (completed, plus in progress if crossed when dead per 18.9/19.8)
  boundary?: 4 | 6;
  dismissal?: { kind: 'caught'; fielder: string } | { kind: 'run out'; who: 'striker' | 'nonStriker'; crossed: boolean; fielder: string };
  contact: boolean; deadAt: number; reason: string; events: PlayEvent[];
}

interface Segment { t0: number; samples: Sample[]; groundT: number; ropeT: number | null; ropeAerial: boolean }
interface FState { pos: Vec3; speed: number; dir: Vec3; target: Vec3; job: 'set' | 'chase' | 'cover' | 'hold' | 'wait'; lastTry: number; err: Vec3; errAt: number }
interface Runner { id: 'striker' | 'nonStriker'; x: number; dir: 1 | -1; v: number; state: 'set' | 'run' | 'turn'; turnLeft: number; traits: RunnerTraits }

const R = BALL.radius;
/** Capture radii (m) of the hands for the placement error: catch (fingers/palms), ground ball (hands + body). PROVISIONAL */
export const CAPTURE = { catch: 0.15, gather: 0.25, keeperGather: 0.2 } as const;

export class PlaySim {
  t: number; events: PlayEvent[] = []; done = false; result: PlayResult | null = null;
  readonly fs: FState[]; readonly runners: [Runner, Runner];
  private segs: Segment[] = []; private ball: { mode: 'free' | 'held' | 'thrown' | 'dead'; holder: number; readyAt: number; pos: Vec3 };
  private thr: { from: Vec3; to: Vec3; t0: number; t1: number; end: End; err: number; by: number } | null = null;
  private rng: Rng; private chaser = -1; private replanAt = 0;
  private completed = 0; private planned = 0; private runStartSign = 0; private crossed = false; private sentBack = false;
  private catchable: boolean; private lastHolder = -1; private settledSince: number | null = null;
  private humanCall: 'run' | 'stop' | null = null;
  private static readonly DT = 1 / 120;

  constructor(private inp: PlayInput) {
    this.rng = mulberry32(inp.seed);
    const t0 = inp.contactT ?? passTime(inp.delivery);
    this.t = t0;
    this.catchable = inp.contactT !== null;
    const start = inp.contactT !== null && inp.after ? inp.after.map(s => ({ t: s.t + t0, p: s.p }))
      : continueDelivery(inp.delivery, t0, inp.outfield ?? OUTFIELD_DEFAULT);
    this.addSegment(start, this.catchable);
    this.ball = { mode: 'free', holder: -1, readyAt: 0, pos: start[0]!.p };
    this.fs = inp.fielders.map(f => ({ pos: [...f.home] as Vec3, speed: f.startVel ? Math.hypot(f.startVel[0], f.startVel[1]) : 0,
      dir: f.startVel && Math.hypot(f.startVel[0], f.startVel[1]) > 0 ? [f.startVel[0] / Math.hypot(f.startVel[0], f.startVel[1]), f.startVel[1] / Math.hypot(f.startVel[0], f.startVel[1]), 0] as Vec3 : [0, 0, 0] as Vec3,
      target: [...f.home] as Vec3, job: 'set', lastTry: -9, err: [0, 0, 0], errAt: -9 }));
    this.runners = [
      { id: 'striker', x: RUN.creaseS - 0.25, dir: -1, v: 0, state: 'set', turnLeft: 0, traits: inp.runners.striker },
      { id: 'nonStriker', x: RUN.creaseB + RUN.backUp, dir: 1, v: 0, state: 'set', turnLeft: 0, traits: inp.runners.nonStriker },
    ];
    if (inp.contactT !== null) this.ev('contact', inp.names.striker);
  }

  // ---------- inputs ----------
  /** Human running call (bat mode). Logged by the caller with its simulation time for replays. */
  call(kind: 'run' | 'stop') { this.humanCall = kind; }

  /** Advance to simulation time `t` in fixed steps (deterministic for the same inputs at the same times). */
  advanceTo(t: number) { while (!this.done && this.t + PlaySim.DT <= t) this.step(PlaySim.DT); }
  runToEnd(maxT = 30) { const lim = this.t + maxT; while (!this.done && this.t < lim) this.step(PlaySim.DT); if (!this.done) this.finish('time'); return this.result!; }

  // ---------- observation helpers (what players can see now) ----------
  ballPos(t = this.t): Vec3 {
    if (this.ball.mode === 'held' || this.ball.mode === 'dead') return this.ball.mode === 'held' ? [this.fs[this.ball.holder]!.pos[0], this.fs[this.ball.holder]!.pos[1], 1.1] : this.ball.pos;
    if (this.ball.mode === 'thrown' && this.thr) {
      const u = Math.min(1, (t - this.thr.t0) / (this.thr.t1 - this.thr.t0)), d = dist2(this.thr.from, this.thr.to);
      return [lerp(this.thr.from[0], this.thr.to[0], u), lerp(this.thr.from[1], this.thr.to[1], u), lerp(1.8, 0.5, u) + 4 * (0.015 * d) * u * (1 - u)];
    }
    return segPos(this.seg, t);
  }
  private get seg() { return this.segs[this.segs.length - 1]!; }
  private ballVel(): Vec3 { const a = this.ballPos(this.t - 0.02), b = this.ballPos(this.t); return [(b[0] - a[0]) / 0.02, (b[1] - a[1]) / 0.02, (b[2] - a[2]) / 0.02]; }

  /** Simple observer's predictor of the free ball's ground track: projectile to landing, then a constant-deceleration
   *  roll. Used by BOTH fielders and batters; it never reads the simulated future. */
  private predict(tau: number, p: Vec3, v: Vec3): Vec3 {
    let tl = 0;
    if (p[2] > R + 0.01 || v[2] > 0.5) { const a = 4.9, b = v[2], c = p[2] - R; tl = (b + Math.sqrt(b * b + 4 * a * c)) / (2 * a); }
    if (tau <= tl) return [p[0] + v[0] * tau, p[1] + v[1] * tau, p[2] + v[2] * tau - 4.9 * tau * tau];
    const k = tl > 0 ? 0.62 : 1, vx = v[0] * k, vy = v[1] * k, sp = Math.hypot(vx, vy), dec = 2.2;
    const tr = tau - tl, ts = sp / dec, s = tr < ts ? sp * tr - 0.5 * dec * tr * tr : sp * ts / 2;
    const ux = sp > 0 ? vx / sp : 0, uy = sp > 0 ? vy / sp : 0;
    return [p[0] + v[0] * tl + ux * s, p[1] + v[1] * tl + uy * s, R];
  }
  private moveTime(f: number, to: Vec3): number {
    const tr = this.inp.fielders[f]!.traits, s = this.fs[f]!, d = Math.max(0, dist2(s.pos, to) - tr.reach);
    // only the part of the current velocity that already points at the target helps (momentum has a direction)
    const dd = Math.hypot(to[0] - s.pos[0], to[1] - s.pos[1]) || 1;
    const v0 = s.speed * Math.max(0, ((to[0] - s.pos[0]) * s.dir[0] + (to[1] - s.pos[1]) * s.dir[1]) / dd);
    const a = tr.accel, vm = tr.topSpeed, dAcc = Math.max(0, (vm * vm - v0 * v0) / (2 * a));
    return d <= dAcc ? (-v0 + Math.sqrt(v0 * v0 + 2 * a * d)) / a : (vm - v0) / a + (d - dAcc) / vm;
  }
  /** Earliest predicted interception for fielder f (time from now, point). */
  private intercept(f: number, p: Vec3, v: Vec3): { tau: number; at: Vec3 } {
    const react = Math.max(0, this.startT + this.inp.fielders[f]!.traits.reaction - this.t);
    for (let tau = 0; tau <= 9; tau += 0.05) {
      const q = this.predict(tau, p, v);
      if (q[2] > 2.6) continue;
      if (Math.hypot(q[0] - this.inp.venue.centre[0], q[1] - this.inp.venue.centre[1]) > this.inp.venue.boundaryRadius - 0.5) return { tau: Infinity, at: q };
      if (react + this.moveTime(f, q) <= tau) return { tau, at: q };
    }
    return { tau: Infinity, at: this.predict(9, p, v) };
  }
  private get startT() { return this.segs[0]!.t0; }

  // ---------- simulation step ----------
  private step(dt: number) {
    this.t += dt;
    const t = this.t;
    this.updateBall(t);
    if (this.done) return;
    this.planFielders(t);
    this.moveFielders(t, dt);
    this.tryIntercepts(t);
    if (this.done) return;
    this.updateThrow(t);
    if (this.done) return;
    this.decideRuns(t);
    this.moveRunners(t, dt);
    if (this.done) return;
    this.checkDead(t);
  }

  private updateBall(t: number) {
    if (this.ball.mode !== 'free') return;
    const s = this.seg;
    if (this.catchable && t >= s.groundT) this.catchable = false;
    if (s.ropeT !== null && t >= s.ropeT) {
      const six = s.ropeAerial && this.segs.length === 1 && this.inp.contactT !== null;
      const allowance = six ? 6 : 4;
      const run = this.completed + (this.crossed && this.anyRunning() ? 1 : 0);   // Law 19.8
      this.ev('boundary', undefined, `${six ? 'six' : 'four'}${run > allowance ? ` — ${run} run, more than the allowance` : ''}`);
      this.ball = { mode: 'dead', holder: -1, readyAt: 0, pos: this.ballPos(t) };
      this.finish(six ? 'six' : 'four', run > allowance ? { runs: run } : { runs: allowance, boundary: allowance as 4 | 6 });
    }
  }

  private planFielders(t: number) {
    const f = this.inp.fielders;
    const keeper = f.findIndex(x => x.role === 'keeper'), bowler = f.findIndex(x => x.role === 'bowler');
    if (this.ball.mode === 'free' && t >= this.replanAt) {
      this.replanAt = t + 0.2;
      const p = this.ballPos(t), v = this.ballVel();
      let best = -1, bestTau = Infinity;
      const taus = f.map((_, i) => this.intercept(i, p, v));
      taus.forEach((x, i) => { if (x.tau < bestTau - (i === this.chaser ? -0.3 : 0)) { bestTau = x.tau; best = i; } });
      if (best < 0) best = taus.reduce((b, x, i) => (dist2(this.fs[i]!.pos, x.at) < dist2(this.fs[b]!.pos, taus[b]!.at) ? i : b), 0);
      if (best !== this.chaser) { this.chaser = best; this.ev('pursuit', this.inp.names.fielders[best]); }
      const ch = this.fs[best]!, tr = f[best]!.traits;
      if (t - ch.errAt > 0.4) {   // anticipation: the read of the path is off at first and converges
        const k = (1 - tr.anticipation) * 0.1 * Math.hypot(v[0], v[1]) * Math.min(3, taus[best]!.tau);
        ch.err = [gauss(this.rng) * k, gauss(this.rng) * k, 0]; ch.errAt = t;
      }
      const tgt = taus[best]!.at;
      ch.target = [tgt[0] + ch.err[0], tgt[1] + ch.err[1], 0]; ch.job = 'chase';
      // others: keeper and bowler cover the stumps; the next-nearest backs up in the line of the ball
      f.forEach((_, i) => {
        if (i === best) return;
        const s = this.fs[i]!;
        if (i === keeper) { s.target = [G.batterStumpsX + 0.6, 0.3, 0]; s.job = 'cover'; }
        else if (i === bowler) { s.target = [G.bowlerStumpsX - 0.6, -0.4, 0]; s.job = 'cover'; }
        else if (s.job === 'chase') { s.job = 'set'; }
      });
    }
    if (this.ball.mode !== 'free' && keeper >= 0 && this.ball.holder !== keeper) { this.fs[keeper]!.target = [G.batterStumpsX + 0.6, 0.3, 0]; this.fs[keeper]!.job = 'cover'; }
    if (this.ball.mode !== 'free' && bowler >= 0 && this.ball.holder !== bowler) { this.fs[bowler]!.target = [G.bowlerStumpsX - 0.6, -0.4, 0]; this.fs[bowler]!.job = 'cover'; }
  }

  private moveFielders(t: number, dt: number) {
    this.inp.fielders.forEach((f, i) => {
      const s = this.fs[i]!;
      if (s.job === 'set' || s.job === 'hold') { s.speed = Math.max(0, s.speed - 8 * dt); return; }
      const dx = s.target[0] - s.pos[0], dy = s.target[1] - s.pos[1], d = Math.hypot(dx, dy);
      if (t < this.startT + f.traits.reaction) {   // before reacting, carry on as moving (decelerating gently)
        if (s.speed > 0) { s.speed = Math.max(0, s.speed - 3 * dt); s.pos = [s.pos[0] + s.dir[0] * s.speed * dt, s.pos[1] + s.dir[1] * s.speed * dt, 0]; }
        return;
      }
      if (d < 0.05) { s.speed = 0; return; }
      // turning sheds the speed that is not along the new direction
      const ux = dx / d, uy = dy / d;
      if (s.speed > 0) s.speed *= Math.max(0, ux * s.dir[0] + uy * s.dir[1]);
      s.dir = [ux, uy, 0];
      const stop = (s.speed * s.speed) / (2 * 7);    // brake to arrive
      s.speed = d <= stop ? Math.max(0, s.speed - 7 * dt) : Math.min(f.traits.topSpeed, s.speed + f.traits.accel * dt);
      const m = Math.min(d, s.speed * dt);
      s.pos = [s.pos[0] + dx / d * m, s.pos[1] + dy / d * m, 0];
      // fielders stay inside the rope
      const c = this.inp.venue.centre, rr = Math.hypot(s.pos[0] - c[0], s.pos[1] - c[1]), lim = this.inp.venue.boundaryRadius - 0.6;
      if (rr > lim) s.pos = [c[0] + (s.pos[0] - c[0]) * lim / rr, c[1] + (s.pos[1] - c[1]) * lim / rr, 0];
    });
  }

  /** Physical execution: hand-placement error vs the hands' capture radius (CAPTURE). */
  private tryIntercepts(t: number) {
    if (this.ball.mode !== 'free') return;
    const b = this.ballPos(t), v = this.ballVel(), sp = Math.hypot(...v);
    for (let i = 0; i < this.fs.length; i++) {
      const s = this.fs[i]!, tr = this.inp.fielders[i]!.traits;
      if (t - s.lastTry < 0.45 || t < this.startT + tr.reaction * 0.5) continue;
      const d = Math.hypot(b[0] - s.pos[0], b[1] - s.pos[1]);
      const high = this.catchable ? 2.4 : 1.4;
      if (d > tr.reach || b[2] > high) continue;
      s.lastTry = t;
      const sigma = tr.hands * Math.max(0.5, sp / 25) * (1 + 0.6 * d / tr.reach) * (s.speed > 3 ? 1.25 : 1);
      const e = Math.hypot(gauss(this.rng), gauss(this.rng)) * sigma;
      const who = this.inp.names.fielders[i]!;
      const isKeeper = this.inp.fielders[i]!.role === 'keeper';
      if (this.catchable) {
        if (e < CAPTURE.catch && this.inp.catchDismisses === false) {     // no-ball / free hit: possession, not a dismissal
          this.ev('catch', who, 'not out: no-ball or free hit');
          this.catchable = false;
          this.ball = { mode: 'held', holder: i, readyAt: t + tr.gather, pos: b }; this.lastHolder = i;
          s.job = 'hold'; return;
        }
        if (e < CAPTURE.catch) {
          this.ev('catch', who, isKeeper ? 'caught behind' : undefined);
          this.ball = { mode: 'dead', holder: i, readyAt: t, pos: b };
          return this.finish('caught', { runs: 0, dismissal: { kind: 'caught', fielder: who } });
        }
        this.ev('drop', who, `${Math.round(e * 100)} cm off the hands`);
        this.deflect(b, v, 0.3, t);
        return;
      }
      if (e < (isKeeper ? CAPTURE.keeperGather : CAPTURE.gather)) {
        this.ev(this.inp.contactT === null && isKeeper && this.segs.length === 1 ? 'take' : 'collect', who);
        this.ball = { mode: 'held', holder: i, readyAt: t + tr.gather, pos: b }; this.lastHolder = i;
        s.job = 'hold'; return;
      }
      this.ev('fumble', who); this.deflect(b, v, 0.45, t); return;
    }
  }

  private deflect(p: Vec3, v: Vec3, keep: number, t: number) {
    const a = (this.rng() - 0.5) * 2.0, c = Math.cos(a), sn = Math.sin(a);
    const nv: Vec3 = [(v[0] * c - v[1] * sn) * keep, (v[0] * sn + v[1] * c) * keep, Math.abs(v[2]) * 0.2 + 0.5];
    const fr = simulateFree({ p: [p[0], p[1], Math.max(R, p[2])], v: nv, w: [0, 0, 0] }, { cs: 0, cl: 0, rho: 1.2 }, this.inp.outfield ?? OUTFIELD_DEFAULT, () => false, 10);
    this.addSegment(fr.samples.map(s => ({ t: s.t + t, p: s.p })), false);
    this.catchable = false; this.replanAt = t;
  }

  private updateThrow(t: number) {
    if (this.ball.mode === 'held' && t >= this.ball.readyAt) {
      const h = this.ball.holder, hp = this.fs[h]!.pos, tr = this.inp.fielders[h]!.traits;
      // Which end? The one where a batter is most at risk; otherwise return the ball to the keeper.
      const cands: { end: End; margin: number }[] = [];
      for (const e of ['S', 'B'] as End[]) {
        const r = this.runnerFor(e);
        if (!r || this.inGround(r, e)) continue;
        const atStumps = this.receiverAt(e) >= 0 && this.receiverAt(e) !== h ? 0.0 : 0.15;
        cands.push({ end: e, margin: this.timeToGround(r, e) - (dist2(hp, STUMPS[e]) / tr.throwSpeed + RUN.breakTime + atStumps) });
      }
      const end = chooseRunOutEnd(cands);
      const near = (['S', 'B'] as End[]).find(e => dist2(hp, STUMPS[e]) < 2.5);
      if (end === null) { this.ball.readyAt = t + 0.3; return; }   // nobody at risk: hold it (the ball settles — Law 20.1.1.1)
      if (near === end) {                                           // break the wicket with the ball in hand
        this.ball.readyAt = Infinity;
        this.breakWicket(end, t + RUN.breakTime, this.inp.names.fielders[h]!);
        return;
      }
      const rc = this.receiverAt(end), to: Vec3 = rc >= 0 && rc !== h ? [...this.fs[rc]!.pos] as Vec3 : STUMPS[end];
      const d = dist2(hp, to), err = gauss(this.rng) * tr.throwError * Math.max(0.5, d / 30);
      this.thr = { from: [hp[0], hp[1], 1.8], to, t0: t, t1: t + d / tr.throwSpeed + 0.08, end, err, by: h };
      this.ball = { mode: 'thrown', holder: -1, readyAt: 0, pos: hp };
      this.fs[h]!.job = 'set';
      this.ev('throw', this.inp.names.fielders[h], end === 'S' ? "to the keeper's end" : "to the bowler's end");
    }
    if (this.ball.mode === 'thrown' && this.thr && t >= this.thr.t1) {
      const th = this.thr; this.thr = null;
      const rc = this.receiverAt(th.end);
      this.ev('at-wicket', undefined, th.end === 'S' ? "keeper's end" : "bowler's end");
      if (rc >= 0 && rc !== th.by && Math.abs(th.err) < RUN.receiveReach) {
        this.ball = { mode: 'held', holder: rc, readyAt: Infinity, pos: this.fs[rc]!.pos }; this.lastHolder = rc;
        const r = this.runnerFor(th.end);
        if (r && !this.inGround(r, th.end)) this.breakWicket(th.end, t + RUN.breakTime, this.inp.names.fielders[rc]!);
        return;
      }
      if (rc < 0 && Math.abs(th.err) < G.stumpHalfWidth + R) {       // direct hit
        this.ball = { mode: 'free', holder: -1, readyAt: 0, pos: STUMPS[th.end] };
        this.breakWicket(th.end, t, this.inp.names.fielders[th.by]!, true);
        if (this.done) return;
      }
      // missed: the ball runs on past the stumps (overthrow) — SIMPLIFIED: runs from overthrows are just further runs
      const dir = norm2([th.to[0] - th.from[0], th.to[1] - th.from[1]]);
      const p0: Vec3 = [th.to[0] + dir[1] * th.err, th.to[1] - dir[0] * th.err, R];
      const fr = simulateFree({ p: p0, v: [dir[0] * 12, dir[1] * 12, 0.5], w: [0, 0, 0] }, { cs: 0, cl: 0, rho: 1.2 }, this.inp.outfield ?? OUTFIELD_DEFAULT, () => false, 10);
      this.addSegment(fr.samples.map(s => ({ t: s.t + t, p: s.p })), false);
      this.ball = { mode: 'free', holder: -1, readyAt: 0, pos: p0 }; this.replanAt = t;
    }
  }

  private pendingBreak: { end: End; at: number; by: string; direct: boolean } | null = null;
  private breakWicket(end: End, at: number, by: string, direct = false) { this.pendingBreak = { end, at, by, direct }; if (at <= this.t) this.resolveBreak(); }
  private resolveBreak() {
    const pb = this.pendingBreak!; this.pendingBreak = null;
    this.ev('wicket-broken', pb.by, `${pb.end === 'S' ? "keeper's" : "bowler's"} end${pb.direct ? ' — direct hit' : ''}`);
    // Law 38: the batter whose ground it is (nearer that end — Law 30.2 SIMPLIFIED) is out if not in their ground.
    const r = this.runnerFor(pb.end, true)!;
    if (!this.inGround(r, pb.end)) {
      this.ev('run-out', r.id === 'striker' ? this.inp.names.striker : this.inp.names.nonStriker, `short by ${Math.abs(r.x - this.groundLine(pb.end)).toFixed(2)} m`);
      this.ball = { mode: 'dead', holder: -1, readyAt: 0, pos: STUMPS[pb.end] };
      this.finish('run out', { runs: this.completed, dismissal: { kind: 'run out', who: r.id, crossed: this.crossed && this.anyRunning(), fielder: pb.by } });
    } else this.ev('not-out', undefined, 'batter in the ground');
  }

  // ---------- running ----------
  private groundLine(e: End) { return e === 'S' ? RUN.creaseS - RUN.groundReach : RUN.creaseB + RUN.groundReach; }
  private inGround(r: Runner, e: End) { return e === 'S' ? r.x >= this.groundLine('S') : r.x <= this.groundLine('B'); }
  private anyRunning() { return this.runners.some(r => r.state !== 'set'); }
  /** The batter who would be run out at end e: running toward it, or the nearer one. */
  private runnerFor(e: End, nearest = false): Runner | null {
    const target = this.runners.filter(r => r.state !== 'set' && (e === 'S' ? r.dir > 0 : r.dir < 0));
    if (target.length && !nearest) return target[0]!;
    const cx = e === 'S' ? RUN.creaseS : RUN.creaseB;
    const near = [...this.runners].sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0]!;
    return nearest || !this.inGround(near, e) ? near : (target[0] ?? null);
  }
  private receiverAt(e: End): number {
    let best = -1, bd = 3;
    this.fs.forEach((s, i) => { const d = dist2(s.pos, STUMPS[e]); if (d < bd && this.ball.holder !== i) { bd = d; best = i; } });
    return best;
  }
  private timeToGround(r: Runner, e: End): number {
    const d = Math.abs(this.groundLine(e) - r.x), toward = e === 'S' ? r.dir > 0 : r.dir < 0;
    const v0 = toward && r.state === 'run' ? r.v : 0, extra = toward ? (r.state === 'turn' ? r.turnLeft : 0) : RUN.turn + r.v / 8;
    const a = r.traits.accel, vm = r.traits.speed, dAcc = (vm * vm - v0 * v0) / (2 * a);
    return extra + (d <= dAcc ? (-v0 + Math.sqrt(v0 * v0 + 2 * a * d)) / a : (vm - v0) / a + (d - dAcc) / vm);
  }

  /** Batters' judgement: observed fielding time to each end vs their own time to make their ground. */
  private fieldTime(e: End, judgement: number): number {
    const t = this.t, noise = gauss(this.rng) * 0.3 * (1 - judgement);
    if (this.ball.mode === 'held') {
      const h = this.ball.holder, tr = this.inp.fielders[h]!.traits;
      return Math.max(0, this.ball.readyAt - t) + dist2(this.fs[h]!.pos, STUMPS[e]) / tr.throwSpeed + RUN.breakTime + 0.1 + noise;
    }
    if (this.ball.mode === 'thrown' && this.thr) return this.thr.end === e ? this.thr.t1 - t + RUN.breakTime : this.thr.t1 - t + 2 + noise;
    const p = this.ballPos(t), v = this.ballVel();
    let best = Infinity;
    this.inp.fielders.forEach((f, i) => {
      const x = this.intercept(i, p, v);
      if (x.tau === Infinity) return;
      const tt = x.tau + f.traits.gather + dist2(x.at, STUMPS[e]) / f.traits.throwSpeed + RUN.breakTime + 0.1;
      best = Math.min(best, tt);
    });
    return best + noise;
  }
  private margin(nextRun: boolean): number {
    let m = Infinity;
    for (const r of this.runners) {
      const j = r.traits.judgement;
      const e: End = nextRun ? (r.dir > 0 ? 'B' : 'S') : (r.dir > 0 ? 'S' : 'B');   // end this runner would be heading to
      const rt = nextRun ? this.timeToRun(r) : this.timeToGround(r, e);
      m = Math.min(m, this.fieldTime(e, j) - rt);
    }
    return m;
  }
  private timeToRun(r: Runner): number {   // a fresh run from the current end (including the turn if moving)
    const a = r.traits.accel, vm = r.traits.speed, d = RUN.creaseS - RUN.creaseB - 2 * RUN.groundReach + 0.5;
    return (r.state === 'set' ? 0.15 : RUN.turn) + vm / a / 2 + d / vm;
  }
  private threshold() { const k = (this.runners[0].traits.risk + this.runners[1].traits.risk) / 2; return 0.9 - 0.8 * k; }

  private decideAt = 0;
  private decideRuns(t: number) {
    const call = this.humanCall; this.humanCall = null;
    if (call === null && t < this.decideAt) return;      // judgement is re-evaluated ~10 times a second
    this.decideAt = t + 0.1;
    const ai = this.inp.calls !== 'human';
    const settled = this.runners.every(r => r.state === 'set');
    const strikerReady = t >= this.startT + 0.18;
    if (!strikerReady) return;
    const deadish = this.ball.mode === 'dead' || this.done;
    if (deadish) return;
    if (this.inp.contactT === null && this.ball.mode === 'free' && this.segs.length === 1 && this.ballPos(t)[0] < G.batterStumpsX + 0.5) return;
    if (settled) {
      // a new run from rest
      let go = call === 'run';
      if (!go && ai && call !== 'stop' && this.ball.mode !== 'held') go = this.margin(true) > this.threshold();
      if (!go && ai && call !== 'stop' && this.ball.mode === 'held' && this.inp.fielders[this.ball.holder]!.role !== 'keeper' && this.ball.readyAt !== Infinity) go = this.margin(true) > this.threshold() + 0.3;
      if (go) this.startRun(t, this.completed === 0 ? 'call' : 'another');
      return;
    }
    // during a run: another? send back?
    const lead = Math.min(...this.runners.map(r => Math.abs((r.dir > 0 ? this.groundLine('S') : this.groundLine('B')) - r.x)));
    if (this.planned === this.completed + 1 && lead < 4 && !this.sentBack) {
      let more = call === 'run';
      if (!more && ai && call !== 'stop') more = this.margin(true) > this.threshold() + 0.15;
      if (more) { this.planned++; this.ev('another', this.inp.names.striker); }
    }
    if (!this.crossed && !this.sentBack) {
      const send = call === 'stop' || (ai && call !== 'run' && this.margin(false) < -0.6 && this.backTime() < this.fieldTime(this.runners[0].dir > 0 ? 'B' : 'S', 1));
      if (send) {
        this.sentBack = true; this.planned = this.completed;
        for (const r of this.runners) { r.dir = (r.dir * -1) as 1 | -1; r.state = 'turn'; r.turnLeft = RUN.turn; }
        this.ev('send-back', this.inp.names.nonStriker);
      }
    }
  }
  private backTime() { return Math.max(...this.runners.map(r => this.timeToGround({ ...r, dir: (r.dir * -1) as 1 | -1, state: 'turn', turnLeft: RUN.turn }, r.dir > 0 ? 'B' : 'S'))); }
  private startRun(t: number, kind: 'call' | 'another', turning = false) {
    if (!turning) this.planned = this.completed + 1;
    this.sentBack = false; this.crossed = false;
    for (const r of this.runners) { r.state = turning ? 'turn' : 'run'; r.turnLeft = RUN.turn; r.dir = r.x > (RUN.creaseS + RUN.creaseB) / 2 ? -1 : 1; r.v = 0; }
    this.runStartSign = Math.sign(this.runners[0].x - this.runners[1].x);
    if (!turning) this.ev(kind, this.inp.names.striker); void t;
  }

  private moveRunners(t: number, dt: number) {
    let arrived = 0;
    for (const r of this.runners) {
      if (r.state === 'set') continue;
      if (r.state === 'turn') { r.turnLeft -= dt; r.v = 0; if (r.turnLeft <= 0) r.state = 'run'; continue; }
      r.v = Math.min(r.traits.speed, r.v + r.traits.accel * dt);
      r.x += r.dir * r.v * dt;
      const e: End = r.dir > 0 ? 'S' : 'B';
      if (this.inGround(r, e)) {          // bat grounded behind the popping crease: this runner has made good the ground
        arrived++; r.state = 'set'; r.v = 0; r.x = this.groundLine(e);
      }
    }
    if (!this.crossed && this.anyRunning() && Math.sign(this.runners[0].x - this.runners[1].x) !== this.runStartSign && !this.sentBack) { this.crossed = true; this.ev('crossed'); }
    if (arrived && this.runners.every(r => r.state === 'set')) {
      if (this.sentBack) { this.sentBack = false; this.crossed = false; return; }
      this.completed++; this.crossed = false;
      this.ev('run', undefined, `${this.completed} completed`);
      if (this.inp.runsToWin !== null && this.completed >= this.inp.runsToWin) {
        this.ev('won', undefined, 'winning run completed (Law 16.6.1)');
        return this.finish('won', { runs: this.completed });
      }
      if (this.planned > this.completed) this.startRun(t, 'another', true);
    }
  }

  private checkDead(t: number) {
    if (this.pendingBreak && t >= this.pendingBreak.at) { this.resolveBreak(); if (this.done) return; }
    const settled = this.runners.every(r => r.state === 'set');
    const atStumps = this.ball.mode === 'held' && (['S', 'B'] as End[]).some(e => dist2(this.fs[this.ball.holder]!.pos, STUMPS[e]) < 3);
    if (settled && (atStumps || this.ball.mode === 'held')) {
      this.settledSince ??= t;
      if (atStumps || t - this.settledSince > 1.2) return this.finish('settled', { runs: this.completed });   // Law 20.1.1.1
    } else this.settledSince = null;
  }

  // ---------- bookkeeping ----------
  /**
   * Boundary (Law 19, paraphrased): scored when the ball touches the boundary or the ground beyond it — NOT when an
   * airborne ball merely passes over the rope's ground line (review 14 / PHY-012). `ropeT` is that touch: for a
   * grounded ball, the moment its edge reaches the rope; for a ball carried over in the air, the moment it first
   * lands beyond (the path is continued past the rope when the stroke's own path stopped there).
   * Fielders here never stand beyond the rope, so a catch near the rope is taken inside the field or not at all.
   */
  private addSegment(samples: Sample[], catchable: boolean) {
    const c = this.inp.venue.centre, rad = this.inp.venue.boundaryRadius;
    const out = (p: Vec3) => Math.hypot(p[0] - c[0], p[1] - c[1]) >= rad - R;
    let groundT = Infinity, ropeT: number | null = null, ropeAerial = false;
    for (let i = 1; i < samples.length; i++) {
      const s = samples[i]!, prev = samples[i - 1]!;
      const landing = s.p[2] <= R + 0.003 && prev.p[2] > s.p[2];
      if (groundT === Infinity && landing) groundT = s.t;
      if (ropeT === null && out(s.p)) {
        if (groundT <= s.t || s.p[2] <= R + 0.003) { ropeT = s.t; break; }           // along the ground: touches the rope
        ropeAerial = true;                                                          // carried over: wait for it to land
        let k = i;
        while (k < samples.length && samples[k]!.p[2] > R + 0.003) k++;
        if (k < samples.length) { ropeT = samples[k]!.t; samples = samples.slice(0, k + 1); }
        else {                                                                      // continue the flight beyond the rope
          const a = samples[samples.length - 2]!, b = samples[samples.length - 1]!, dt = b.t - a.t || 1 / 240;
          const fr = simulateFree({ p: b.p, v: [(b.p[0] - a.p[0]) / dt, (b.p[1] - a.p[1]) / dt, (b.p[2] - a.p[2]) / dt], w: [0, 0, 0] },
            { cs: 0, cl: 0, rho: 1.2 }, this.inp.outfield ?? OUTFIELD_DEFAULT, (p, aerial) => !aerial || p[2] <= R + 0.003, 6);
          const ext = fr.samples.slice(1).map(x => ({ t: x.t + b.t, p: x.p }));
          samples = [...samples, ...ext];
          ropeT = samples[samples.length - 1]!.t;
        }
        break;
      }
    }
    if (!catchable) groundT = Math.min(groundT, samples[0]!.t);
    this.segs.push({ t0: samples[0]!.t, samples, groundT, ropeT, ropeAerial });
  }
  private ev(kind: PlayEventKind, who?: string, detail?: string) { this.events.push({ t: round3(this.t), kind, ...(who ? { who } : {}), ...(detail ? { detail } : {}) }); }
  private finish(reason: string, r: Partial<PlayResult> = {}) {
    if (this.done) return;
    this.done = true;
    // Law 18.9: on a dead ball other than a wicket, the run in progress counts if the batters had crossed.
    const runs = r.runs ?? this.completed;
    this.ev('dead', undefined, reason);
    this.result = { runs, contact: this.inp.contactT !== null, deadAt: round3(this.t), reason, events: this.events,
      ...(r.boundary ? { boundary: r.boundary } : {}), ...(r.dismissal ? { dismissal: r.dismissal } : {}) };
  }

  /** Render/replay snapshot. */
  snapshot() {
    return { t: this.t, ball: this.ballPos(), ballMode: this.ball.mode, fielders: this.fs.map(s => ({ pos: s.pos, speed: s.speed, job: s.job })),
      runners: this.runners.map(r => ({ id: r.id, x: r.x, dir: r.dir, v: r.v, state: r.state })), completed: this.completed, crossed: this.crossed };
  }
}

// ---------- helpers ----------
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const dist2 = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const norm2 = (v: [number, number]): [number, number] => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const round3 = (x: number) => Math.round(x * 1000) / 1000;
function segPos(s: Segment, t: number): Vec3 {
  const a = s.samples, u = t - s.t0;
  if (u <= 0) return a[0]!.p;
  const dt = a.length > 1 ? a[1]!.t - a[0]!.t : 1;
  const i = Math.min(a.length - 2, Math.floor(u / dt));
  if (i < 0) return a[0]!.p;
  const p = a[i]!, q = a[i + 1]!, f = Math.min(1, (t - p.t) / (q.t - p.t || 1));
  return [lerp(p.p[0], q.p[0], f), lerp(p.p[1], q.p[1], f), lerp(p.p[2], q.p[2], f)];
}
/** Time the unplayed ball reaches the striker's popping crease. */
export function passTime(d: Trajectory): number { return (d.samples.find(s => s.p[0] >= G.batterCreaseX) ?? d.samples[d.samples.length - 1]!).t; }
/** The delivery from the crease onward, continued as a free ball beyond the end of the delivery samples. */
function continueDelivery(d: Trajectory, t0: number, of: OutfieldProfile): Sample[] {
  const s = d.samples.filter(x => x.t >= t0);
  const a = s[s.length - 2] ?? d.samples[d.samples.length - 2]!, b = s[s.length - 1] ?? d.samples[d.samples.length - 1]!;
  const dt = b.t - a.t || 1 / 240;
  const v: Vec3 = [(b.p[0] - a.p[0]) / dt, (b.p[1] - a.p[1]) / dt, (b.p[2] - a.p[2]) / dt];
  const fr = simulateFree({ p: b.p, v, w: [0, 0, 0] }, { cs: 0, cl: 0, rho: 1.2 }, of, () => false, 8);
  return [...s, ...fr.samples.slice(1).map(x => ({ t: x.t + b.t, p: x.p }))];
}
