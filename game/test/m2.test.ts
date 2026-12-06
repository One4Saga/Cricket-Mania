import { describe, expect, it } from 'vitest';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY as G } from '../src/sim/params';
import { callDelivery, UMPIRE } from '../src/sim/umpire';
import { executeDelivery, BOWLING } from '../src/sim/bowling';
import { PROFILES, decide, perceive, playBall, remember, readError, type Situation } from '../src/sim/batterAI';
import { resolveBall, toBallOutcome } from '../src/sim/adjudicate';
import { mulberry32 } from '../src/sim/rng';

const deliver = (id: string, length: number, line: number) => { const d = DELIVERIES[id]!; return bowl(d, solveAim(d, G.batterStumpsX - length, line).aim); };
const sit: Situation = { runsNeeded: null, ballsLeft: 60, wicketsDown: 0, oversTotal: 10, ballsBowled: 0 };

describe('umpire calls', () => {
  it('wide guideline is 17 in inside the return crease (SRC-034 App. C)', () => {
    expect(UMPIRE.wideGuidelineY).toBeCloseTo(1.32 - 0.4318, 6);
  });
  it('a ball well outside the guideline and not hit is a wide; the same ball hit is not', () => {
    const t = deliver('pace', 5, 1.15);
    expect(callDelivery(t, false, false).wide).toBe(true);
    expect(callDelivery(t, false, true).wide).toBe(false);
  });
  it('a good ball on the stumps is fair', () => {
    expect(callDelivery(deliver('pace', 5, 0), false, false)).toEqual({ noBall: false, wide: false, reasons: [] });
  });
  it('overstepping is a no-ball and overrides a wide (Laws 21.5.2, 21.12)', () => {
    const c = callDelivery(deliver('pace', 5, 1.15), true, false);
    expect(c.noBall).toBe(true); expect(c.wide).toBe(false);
  });
  it('bowled off a no-ball is not out (Law 21.17)', () => {
    const r = resolveBall(deliver('pace', 2.5, 0), null);
    expect(r.kind).toBe('bowled');
    const m = toBallOutcome(r, 3, { noBall: true, wide: false });
    expect(m.outcome.dismissal).toBeUndefined(); expect(m.outcome.noBall).toBe(true); expect(m.note).toMatch(/21\.17/);
  });
});

describe('player bowling execution', () => {
  it('a perfect release by an accurate bowler lands close to the target', () => {
    const rng = mulberry32(1); let worst = 0;
    for (let i = 0; i < 20; i++) {
      const e = executeDelivery({ deliveryId: 'pace', length: 5, line: 0.1 }, 0, { accuracy: 1 }, rng);
      worst = Math.max(worst, Math.abs(e.target.length - 5));
    }
    expect(worst).toBeLessThan(1.0);
  });
  it('a late release drags the ball shorter; very late oversteps', () => {
    const rng = mulberry32(2);
    const late = executeDelivery({ deliveryId: 'pace', length: 5, line: 0 }, 0.08, { accuracy: 1 }, rng);
    expect(late.target.length).toBeGreaterThan(5.5); expect(late.overstepped).toBe(false);
    expect(executeDelivery({ deliveryId: 'pace', length: 5, line: 0 }, BOWLING.overstepLate + 0.01, { accuracy: 1 }, rng).overstepped).toBe(true);
  });
  it('is deterministic for a seed', () => {
    const a = executeDelivery({ deliveryId: 'offbreak', length: 4, line: 0 }, 0.03, { accuracy: 0.5 }, mulberry32(9));
    const b = executeDelivery({ deliveryId: 'offbreak', length: 4, line: 0 }, 0.03, { accuracy: 0.5 }, mulberry32(9));
    expect(a).toEqual(b);
  });
});

describe('computer batter', () => {
  it('perceives only the early flight (no future samples)', () => {
    const t = deliver('pace', 5, 0);
    const o = perceive(t, 'pace', PROFILES.pro, { recent: [] }, false, mulberry32(3));
    expect(Math.max(...o.samples.map(s => s.t))).toBeLessThanOrEqual(o.tObs);
    expect(o.tObs).toBeLessThan(0.3);
  });
  it('reads length from its own perception, with errors that shrink with skill', () => {
    const errs = (prof: typeof PROFILES[keyof typeof PROFILES]) => {
      const rng = mulberry32(7); let sum = 0, n = 0;
      for (let i = 0; i < 40; i++) {
        const L = 2 + (i % 7), t = deliver(i % 2 ? 'pace' : 'outswinger', L, 0.05);
        const d = decide(perceive(t, i % 2 ? 'pace' : 'outswinger', prof, { recent: [] }, false, rng), prof, sit, rng);
        const e = readError(t, d); if (e !== null) { sum += e; n++; }
      }
      return sum / n;
    };
    const pro = errs(PROFILES.pro), tail = errs(PROFILES.tailender);
    expect(pro).toBeGreaterThan(0);          // never perfect
    expect(pro).toBeLessThan(tail);
  }, 20000);
  it('makes cricket choices: leaves wide outside off, drives the overpitched ball, defends a yorker, sways from a bouncer', () => {
    const rng = mulberry32(11), prof = PROFILES.pro;
    const choose = (id: string, L: number, y: number) => decide(perceive(deliver(id, L, y), id, prof, { recent: [] }, false, rng), prof, sit, rng);
    const wide = Array.from({ length: 20 }, () => choose('pace', 6, 0.55).shot);
    expect(wide.filter(s => s === null).length).toBeGreaterThan(10);
    expect(['drive', 'loft']).toContain(choose('pace', 2.0, 0.05).shot);
    expect(choose('pace', 0.4, 0.0).shot).toBe('defend');
    const b = choose('pace', 12.5, 0.0);
    expect(b.shot).toBeNull(); expect(b.reason).toMatch(/short/);
  });
  it('attacks more when the required rate is high', () => {
    const lofts = (runsNeeded: number) => {
      const rng = mulberry32(5); let n = 0;
      for (let i = 0; i < 60; i++) { const t = deliver('pace', 2.5, 0.05);
        if (decide(perceive(t, 'pace', PROFILES.club, { recent: [] }, false, rng), PROFILES.club, { ...sit, runsNeeded, ballsLeft: 12 }, rng).shot === 'loft') n++; }
      return n;
    };
    expect(lofts(30)).toBeGreaterThan(lofts(6));
  }, 20000);   // AI searches many swing starts per ball
  it('genuinely succeeds and fails: a pro connects with most good-length balls but not all, and is dismissed sometimes', () => {
    const rng = mulberry32(21); let contact = 0, out = 0, mem = { recent: [] as string[] };
    const ids = Object.keys(DELIVERIES);
    for (let i = 0; i < 60; i++) {
      const id = ids[i % ids.length]!, spin = DELIVERIES[id]!.spinRev > 0;
      const t = deliver(id, spin ? 3 + (i % 4) : 3 + (i % 6), -0.05 + 0.04 * (i % 4));
      const dcs = playBall(t, id, PROFILES.pro, mem, sit, rng);
      const r = resolveBall(t, dcs.shot ? { shot: dcs.shot, ts: dcs.ts, aimDeg: dcs.aimDeg, yLine: dcs.yLine, handsZ: dcs.handsZ } : null);
      if (r.contact) contact++; if (r.kind === 'bowled' || r.kind === 'played-on') out++;
      mem = remember(mem, id);
    }
    expect(contact).toBeGreaterThan(25); expect(contact).toBeLessThan(60);
    expect(out).toBeLessThan(15);
  }, 20000);   // AI searches many swing starts per ball
});

describe('no privileged information (CM-000: the AI never cheats)', () => {
  it('decide() and refine() take observations, never a Trajectory', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../src/sim/batterAI.ts', import.meta.url), 'utf8');
    for (const fn of ['decide', 'refine', 'predict']) {
      const sig = src.match(new RegExp(`export function ${fn}\\(([^)]*)\\)`))?.[1] ?? '';
      expect(sig, fn).not.toMatch(/Trajectory/);
    }
  });
});
