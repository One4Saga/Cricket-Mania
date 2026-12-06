import { describe, expect, it } from 'vitest';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY as G } from '../src/sim/params';
import { BAT, batterMotion, contactXFor, findContact, handsHeightFor, idealSwingStart, type Foot } from '../src/sim/bat';
import { PROFILES, playBall, type Situation } from '../src/sim/batterAI';
import { resolveBall, terminalTime } from '../src/sim/adjudicate';
import { mulberry32 } from '../src/sim/rng';

const deliver = (id: string, length: number, line: number) => { const d = DELIVERIES[id]!; return bowl(d, solveAim(d, G.batterStumpsX - length, line).aim); };
const sit: Situation = { runsNeeded: null, ballsLeft: 60, wicketsDown: 0, oversTotal: 10, ballsBowled: 0 };
const lineAt = (t: ReturnType<typeof deliver>, foot: Foot) => t.samples.find(s => s.p[0] >= contactXFor(foot))!.p[1];

describe('M5 footwork: a physical choice, not a modifier', () => {
  it('no foot means front foot, exactly as before M5 (old records replay unchanged)', () => {
    const t = deliver('pace', 4, 0.1), handsZ = handsHeightFor(t.samples), yLine = lineAt(t, 'front');
    const base = { shot: 'drive' as const, aimDeg: 0, yLine, handsZ };
    const ts = idealSwingStart(t.samples, base, terminalTime(t))!;
    expect(resolveBall(t, { ...base, ts })).toEqual(resolveBall(t, { ...base, ts, foot: 'front' }));
    expect(contactXFor(undefined)).toBe(BAT.handsX);
  });

  it('going back gives a later look: the ideal swing starts later and contact happens later', () => {
    for (const [id, len] of [['pace', 8], ['offbreak', 5]] as const) {
      const t = deliver(id, len, 0.05), tEnd = terminalTime(t);
      const plan = (foot: Foot) => {
        const input = { shot: 'defend' as const, aimDeg: 0, yLine: lineAt(t, foot), handsZ: handsHeightFor(t.samples, foot), foot };
        const ts = idealSwingStart(t.samples, input, tEnd)!;
        return { ts, c: findContact(t.samples, { ...input, ts }, tEnd)! };
      };
      const f = plan('front'), b = plan('back');
      expect(b.ts).toBeGreaterThan(f.ts);
      expect(b.c.t).toBeGreaterThan(f.c.t + 0.02);
      expect(b.c.c[0]).toBeGreaterThan(f.c.c[0]);
    }
  });

  it('the wrong foot is punished by physics: a front-foot timing played off the back foot misses or mistimes', () => {
    const t = deliver('pace', 8, 0.05), tEnd = terminalTime(t);
    const front = { shot: 'drive' as const, aimDeg: 0, yLine: lineAt(t, 'front'), handsZ: handsHeightFor(t.samples, 'front') };
    const ts = idealSwingStart(t.samples, front, tEnd)!;
    const good = resolveBall(t, { ...front, ts });
    const wrong = resolveBall(t, { ...front, ts, foot: 'back', yLine: lineAt(t, 'back'), handsZ: handsHeightFor(t.samples, 'back') });
    const speed = (r: typeof good) => r.impact ? Math.hypot(...r.impact.v) : 0;
    expect(speed(wrong)).toBeLessThan(speed(good));
  });

  it('the computer batter goes forward to full balls and back to short ones (from its own read)', () => {
    const rng = mulberry32(5);
    const feet = (id: string, len: number) => Array.from({ length: 20 }, () =>
      playBall(deliver(id, len, 0.0), id, PROFILES.pro, { recent: [] }, sit, rng)).filter(d => d.shot).map(d => d.foot);
    const full = feet('pace', 3), short = feet('pace', 9.5);
    expect(full.filter(f => f === 'front').length).toBeGreaterThan(full.length * 0.9);
    expect(short.filter(f => f === 'back').length).toBeGreaterThan(short.length * 0.9);
  });

  it('animation interface: the motion plan carries the authoritative bat frame and ends at the contact position', () => {
    const t = deliver('pace', 8, 0.05), tEnd = terminalTime(t);
    const input = { shot: 'defend' as const, aimDeg: 0, yLine: lineAt(t, 'back'), handsZ: handsHeightFor(t.samples, 'back'), foot: 'back' as const };
    const ts = idealSwingStart(t.samples, input, tEnd)!;
    const c = findContact(t.samples, { ...input, ts }, tEnd)!;
    const m = batterMotion({ ...input, ts }, c.t);
    expect(m.bat.H).toEqual(c.f.H);                   // hands drawn exactly where the contact test put them
    expect(m.stride).toBe(1);                         // the step has landed by contact
    expect(m.stepTo).toBe(contactXFor('back'));
    expect(batterMotion({ ...input, ts }, ts - 0.5).stride).toBe(0);
  });
});

import { PlaySim, RUNNERS } from '../src/sim/play';
import { layoutField, TRAITS, type FielderTraits } from '../src/sim/field';
import { DEFAULT_VENUE } from '../src/sim/adjudicate';
describe('M5 diagnosis: defended balls and who fields them', () => {
  const traitsOf = (p: number): FielderTraits => p === 4 ? TRAITS.keeper : p >= 6 ? TRAITS.bowlerT : p % 2 === 0 ? TRAITS.athlete : TRAITS.regular;
  it('a middled defence goes back down the pitch slowly; a ball that stops in front of the bat is the bowler\'s, not first slip\'s', () => {
    let infront = 0, byBowler = 0;
    for (const len of [4, 6, 8]) for (const foot of ['front', 'back'] as Foot[]) {
      const t = deliver('pace', len, 0.05), tEnd = terminalTime(t);
      const input = { shot: 'defend' as const, aimDeg: 0, yLine: lineAt(t, foot), handsZ: handsHeightFor(t.samples, foot), foot };
      const ts = idealSwingStart(t.samples, input, tEnd)!; const r = resolveBall(t, { ...input, ts });
      expect(r.impact!.v[0]).toBeLessThan(0);                         // back toward the bowler
      expect(Math.hypot(...r.impact!.v)).toBeLessThan(10);              // a defence, not a drive
      const last = r.after!.samples[r.after!.samples.length - 1]!;
      if (last.p[0] > G.batterStumpsX - 1.22) continue;                 // stopped behind the popping crease
      infront++;
      const field = layoutField('standard', 10, 4, traitsOf, { pace: true });
      const ps = new PlaySim({ delivery: t, contactT: r.contact!.t, after: r.after!.samples, fielders: field, names: { fielders: field.map(f => f.role), striker: 'S', nonStriker: 'N' },
        runners: { striker: RUNNERS.average, nonStriker: RUNNERS.average }, venue: DEFAULT_VENUE, runsToWin: null, calls: 'ai', seed: len });
      ps.advanceTo(20);
      if ([...ps.events].reverse().find(e => e.kind === 'collect')?.who === 'bowler') byBowler++;
    }
    expect(infront).toBeGreaterThan(3);
    expect(byBowler).toBe(infront);
  }, 30000);
});

import { applyBall, newMatch, reconstruct, toRecord, SIM_VERSION } from '../src/sim/match';
import { configFor } from '../src/sim/teams';
describe('BAT-004: changes to batting/fielding physics never silently reinterpret history', () => {
  it('a record made under the previous simulation keeps its recorded outcomes and is flagged as not physically replayable', () => {
    const m = newMatch(configFor({ human: 'kites', opponent: 'rams', overs: 1, humanBatsFirst: true }).config);
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: i % 3, bowlerId: 10 }, { mode: 'bat', swing: { shot: 'defend', ts: 0.4, aimDeg: 0, yLine: 0, handsZ: 1 } });
    const old = { ...toRecord(m), simVersion: 'CM-SIM-0.2' };
    const r = reconstruct(old);
    expect(r.innings[0]!.runs).toBe(m.innings[0]!.runs);           // scores come from the record, not re-simulation
    expect(r.physicsReplayable).toBe(false);                         // physics changed since: do not re-simulate it
    expect(reconstruct(toRecord(m)).physicsReplayable).toBe(SIM_VERSION === m.simVersion);
  });
});

describe('BAT-005: the computer never acts before it could know', () => {
  it('late timing adjustments respect the reaction limit of every read they use', () => {
    const rng = mulberry32(11);
    let checked = 0;
    for (const id of ['pace', 'outswinger', 'offbreak', 'slower']) for (const len of [2.5, 4, 6, 8, 10]) for (let k = 0; k < 3; k++) {
      if (!DELIVERIES[id]) continue;
      const d = playBall(deliver(id, len, 0.05), id, PROFILES.pro, { recent: [] }, sit, rng);
      if (!d.shot) continue;
      checked++;
      expect(d.ts).toBeGreaterThanOrEqual(d.earliest! - 1e-9);
    }
    expect(checked).toBeGreaterThan(20);
  }, 30000);
});

import { BAT as BATP, bladePoint, frameAt, lineAt as simLineAt } from '../src/sim/bat';
describe('Power hitting: sixes come from bat speed, not a bonus', () => {
  it('a well-timed loft has a tip speed inside the measured power-hitting range and can clear the rope', () => {
    let six = 0;
    for (const len of [1.5, 2.5, 3.5]) for (const aim of [0, 30, -30]) {
      const t = deliver('pace', len, 0.05), tEnd = terminalTime(t);
      const input = { shot: 'loft' as const, aimDeg: aim, yLine: lineAt(t, 'front'), handsZ: handsHeightFor(t.samples, 'front'), foot: 'front' as const };
      const ts = idealSwingStart(t.samples, input, tEnd)!; const r = resolveBall(t, { ...input, ts });
      const c = r.contact!, f1 = frameAt({ ...input, ts }, c.t - 0.002), f2 = frameAt({ ...input, ts }, c.t + 0.002);
      const tip = Math.hypot(...[0, 1, 2].map(i => (bladePoint(f2, BATP.toe)[i]! - bladePoint(f1, BATP.toe)[i]!) / 0.004));
      expect(tip).toBeGreaterThan(28.4 - 2 * 2.5); expect(tip).toBeLessThan(28.4 + 2 * 2.5);   // SRC-065: 28.4 ± 2.5 m/s
      if (r.kind === 'six') six++;
    }
    expect(six).toBeGreaterThan(0);
  });
});

import { AI, decide, observe, refine, shotInputOf } from '../src/sim/batterAI';
import { FOOTWORK, SHOTS, footworkTimeline, strideAt } from '../src/sim/bat';
describe('BAT-006: footwork follows its decision — no movement before it', () => {
  it('the step never starts before decision + initiation; a late decision plants late, it does not move the past', () => {
    const t = deliver('pace', 3, 0.05);
    const base = { shot: 'drive' as const, aimDeg: 0, yLine: lineAt(t, 'front'), handsZ: handsHeightFor(t.samples, 'front'), foot: 'front' as const };
    const ts = idealSwingStart(t.samples, base, terminalTime(t))!;
    const early = footworkTimeline({ ...base, ts, decidedAt: 0.1 });
    expect(early.late).toBe(false);
    for (const dAt of [ts - 0.05, ts, ts + 0.03]) {
      const inp = { ...base, ts, decidedAt: dAt }, tl = footworkTimeline(inp);
      expect(tl.stepStart).toBeGreaterThanOrEqual(dAt + FOOTWORK.initiate - 1e-9);
      expect(tl.plant).toBeGreaterThan(early.plant);
      for (let tt = ts - 0.3; tt < dAt + FOOTWORK.initiate; tt += 0.005) expect(strideAt(inp, tt)).toBe(0);
      // the bat before the step starts is the stance bat, whatever is decided later
      const tq = dAt + FOOTWORK.initiate - 0.01;
      expect(frameAt(inp, tq).H[0]).toBeCloseTo(frameAt({ ...inp, decidedAt: 99 }, tq).H[0], 12);
    }
  });
  it('the computer batter records when it decided, and its step starts after that', () => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const rng = mulberry32(seed), t = deliver(seed % 2 ? 'pace' : 'offbreak', 2 + (seed % 7), 0.05);
      const d = playBall(t, seed % 2 ? 'pace' : 'offbreak', PROFILES.club, { recent: [] }, sit, rng);
      const si = shotInputOf(d); if (!si) continue; n++;
      expect(si.decidedAt).toBeDefined();
      expect(footworkTimeline(si).stepStart).toBeGreaterThanOrEqual(si.decidedAt! + FOOTWORK.initiate - 1e-9);
    }
    expect(n).toBeGreaterThan(20);
  }, 30000);
});

describe('BAT-007: late line/height corrections act only on future bat movement', () => {
  it('frames up to the moment the correction was seen are identical to the uncorrected plan', () => {
    let steered = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const rng = mulberry32(seed), t = deliver('outswinger', 3 + (seed % 5), 0.1);
      const plan = decide(observe(t, AI.decisionTime, PROFILES.pro, null, rng), PROFILES.pro, sit, rng);
      if (!plan.shot) continue;
      const late = refine(plan, observe(t, plan.ts - AI.lateLag, PROFILES.pro, null, rng), PROFILES.pro, rng);
      const a = shotInputOf({ ...late, steer: undefined })!, b = shotInputOf(late)!;
      if (!b.steer) continue; steered++;
      expect(late.yLine).toBe(plan.yLine); expect(late.handsZ).toBe(plan.handsZ);   // the plan itself is not rewritten
      for (let tt = b.ts - 0.2; tt <= b.steer.t; tt += 0.004) expect(frameAt(b, tt).H).toEqual(frameAt(a, tt).H);
      const after = b.steer.t + 0.2;
      if (Math.abs(b.steer.yLine - b.yLine) > 1e-6) expect(simLineAt(b, after)).toBeCloseTo(b.steer.yLine, 9);   // the hands sit off the line by the angled set-back (M5 slice 4)
    }
    expect(steered).toBeGreaterThan(20);
  }, 30000);
});

describe('BAT-009: the face you see is the face that hits the ball', () => {
  it('perfectly timed shots meet the ball at their planned face angle, and launch follows the face', () => {
    for (const shot of ['drive', 'loft', 'defend'] as const) for (const L of [3, 6]) {
      const t = deliver('pace', L, 0.05), input = { shot, aimDeg: 0, yLine: lineAt(t, 'front'), handsZ: handsHeightFor(t.samples, 'front'), foot: 'front' as const };
      const ts = idealSwingStart(t.samples, input, terminalTime(t))!; const r = resolveBall(t, { ...input, ts });
      const n = r.contact!.f.n0, face = Math.atan2(n[2], Math.hypot(n[0], n[1])) * 180 / Math.PI;
      expect(Math.abs(face - SHOTS[shot].loftDeg)).toBeLessThan(6);   // ideal trades sweet spot vs arc point: loft measured 19-21° of 24°
      const v = r.impact!.v, launch = Math.atan2(v[2], Math.hypot(v[0], v[1])) * 180 / Math.PI;
      if (shot === 'loft') expect(launch).toBeGreaterThan(15);
      if (shot === 'drive') expect(Math.abs(launch)).toBeLessThan(12);
      if (shot === 'defend') expect(launch).toBeLessThan(0);
    }
  });
});

import { loftOf } from '../src/sim/bat';
describe('M5 slice 4: loft intent, hands through the line (RES-003 §3.1-3.2)', () => {
  const setup = (id: string, L: number, aim: number, loftDeg?: number) => {
    const t = deliver(id, L, 0.05), input = { shot: 'loft' as const, aimDeg: aim, yLine: lineAt(t, 'front'), handsZ: handsHeightFor(t.samples, 'front'), foot: 'front' as const, decidedAt: 0.13, ...(loftDeg === undefined ? {} : { loftDeg }) };
    return { t, input, ts: idealSwingStart(t.samples, input, terminalTime(t))! };
  };
  const launch = (v: readonly number[]) => Math.atan2(v[2]!, Math.hypot(v[0]!, v[1]!)) * 180 / Math.PI;
  it('loft intent is clamped to the family range and raises the launch at ideal timing', () => {
    expect(loftOf({ shot: 'loft', aimDeg: 0, yLine: 0, handsZ: 1, ts: 0, loftDeg: 90 })).toBe(SHOTS.loft.loftRange![1]);
    expect(loftOf({ shot: 'defend', aimDeg: 0, yLine: 0, handsZ: 1, ts: 0, loftDeg: 30 })).toBe(SHOTS.defend.loftDeg);
    const ls = [16, 24, 32].map(l => { const x = setup('pace', 3, 0, l); return launch(resolveBall(x.t, { ...x.input, ts: x.ts }).impact!.v); });
    expect(ls[1]!).toBeGreaterThan(ls[0]!); expect(ls[2]!).toBeGreaterThan(ls[1]!);
  });
  it('angled lofts meet the ball in the middle of the blade at ideal timing (set-back along the swing)', () => {
    for (const aim of [-25, 25]) {
      const x = setup('pace', 3, aim, 28), r = resolveBall(x.t, { ...x.input, ts: x.ts });
      expect(Math.abs(r.contact!.w)).toBeLessThan(0.03); expect(r.impact!.edge).toBe(0);
    }
  });
  it('bat-tip and exit speeds stay within SRC-065 (tip 28.4 ± 2.5, launch 33.5 ± 2.6 m/s) for the slower ball', () => {
    const x = setup('slower', 3, 0, 24), inp = { ...x.input, ts: x.ts }, r = resolveBall(x.t, inp), c = r.contact!;
    const a = bladePoint(frameAt(inp, c.t - 0.002), BATP.toe), b = bladePoint(frameAt(inp, c.t + 0.002), BATP.toe);
    const tip = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.004, exit = Math.hypot(...r.impact!.v);
    expect(tip).toBeGreaterThan(28.4 - 2.5); expect(tip).toBeLessThan(28.4 + 2.5);
    expect(exit).toBeGreaterThan(33.5 - 2.6); expect(exit).toBeLessThan(33.5 + 2.6);
  });
  it('a well-chosen loft against pace clears the rope within ±8 ms, not only at perfect timing', () => {
    for (const dt of [-0.008, 0, 0.008]) {
      const loft = dt < 0 ? 20 : 30, x = setup('pace', 3, 0, loft);
      expect(resolveBall(x.t, { ...x.input, ts: x.ts + dt }).kind).toBe('six');
    }
  });
});
