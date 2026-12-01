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
