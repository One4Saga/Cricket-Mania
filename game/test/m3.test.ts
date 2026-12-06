import { describe, expect, it } from 'vitest';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY as G } from '../src/sim/params';
import { DEFAULT_VENUE, outcomeFromPlay, resolveBall, type Resolution } from '../src/sim/adjudicate';
import { handsHeightFor, idealSwingStart, type ShotId } from '../src/sim/bat';
import { FIELD_PRESETS, TRAITS, layoutField, placement, type Fielder, type FielderTraits } from '../src/sim/field';
import { PlaySim, RUNNERS, chooseRunOutEnd, type PlayInput } from '../src/sim/play';
import { OUTFIELD_DEFAULT, simulateFree } from '../src/sim/ball';
import { applyBall, newMatch } from '../src/sim/match';

const d = DELIVERIES.pace!;
function shot(L: number, y: number, s: ShotId | null, aim = 0, late = 0) {
  const tr = bowl(d, solveAim(d, G.batterStumpsX - L, y).aim);
  const yLine = tr.samples.find(q => q.p[0] >= 17.35)!.p[1], handsZ = handsHeightFor(tr.samples);
  const inp = s ? { shot: s, aimDeg: aim, yLine, handsZ } : null;
  const r = resolveBall(tr, inp ? { ...inp, ts: idealSwingStart(tr.samples, inp)! + late } : null);
  return { tr, r };
}
function play(tr: ReturnType<typeof shot>['tr'], r: Resolution, fielders: Fielder[], over: Partial<PlayInput> = {}) {
  return new PlaySim({ delivery: tr, contactT: r.after ? r.contact!.t : null, after: r.after?.samples ?? null, fielders,
    names: { fielders: fielders.map(f => String(f.role)), striker: 'S1', nonStriker: 'N1' }, runners: { striker: RUNNERS.average, nonStriker: RUNNERS.average },
    venue: DEFAULT_VENUE, runsToWin: null, calls: 'ai', seed: 1, ...over });
}
const std = (t: FielderTraits = TRAITS.regular) => layoutField('standard', 10, 4, () => t);

describe('field placement', () => {
  it('positions are polar placements mirrored for a left-hander; presets place nine fielders', () => {
    const p = placement('point', 'R'), q = placement('point', 'L');
    expect(p[1]).toBeGreaterThan(20); expect(q[1]).toBeCloseTo(-p[1], 6); expect(p[0]).toBeCloseTo(q[0], 6);
    for (const k of Object.keys(FIELD_PRESETS)) expect(layoutField(k, 10, 4, () => TRAITS.regular)).toHaveLength(11);
    expect(() => layoutField({ positions: ['point'] }, 10, 4, () => TRAITS.regular)).toThrow();
  });
});

describe('fielding play (M3)', () => {
  it('is deterministic and chronological', () => {
    const { tr, r } = shot(3, 0.05, 'drive', 40);
    const a = play(tr, r, std()).runToEnd(), b = play(tr, r, std()).runToEnd();
    expect(a).toEqual(b);
    for (let i = 1; i < a.events.length; i++) expect(a.events[i]!.t).toBeGreaterThanOrEqual(a.events[i - 1]!.t);
    expect(a.events[0]!.kind).toBe('contact'); expect(a.events.at(-1)!.kind).toBe('dead');
  });
  it('a fielder under a lofted shot attempts the catch; good hands usually hold it', () => {
    // a loft that comes down inside the field (since M5's calibrated power swing, the cleanest ones clear the rope)
    let pick: ReturnType<typeof shot> | null = null;
    for (const late of [0.012, 0.016, 0.02, 0.008, 0.024]) for (const L of [2.5, 3.5]) {
      const x = shot(L, 0.05, 'loft', 0, late);
      const s = x.r.after?.samples ?? [], peak = Math.max(0, ...s.map(q => q.p[2]));
      const l = s.find(q => q.p[2] < 1.6 && q.t > 0.5), inField = l && Math.hypot(l.p[0] - (G.bowlerStumpsX + G.batterStumpsX) / 2, l.p[1]) < 60;
      if (!pick && peak > 3 && inField) pick = x;
    }
    const { tr, r } = pick!;
    const land = r.after!.samples.find(s => s.p[2] < 1.6 && s.t > 0.5)!.p;
    expect(r.kind === 'runs' || r.kind === 'four').toBe(true);
    let caught = 0, tries = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const f = std(TRAITS.athlete); f[2] = { ...f[2]!, home: [land[0], land[1], 0] };
      const res = play(tr, r, f, { seed }).runToEnd();
      if (res.events.some(e => e.kind === 'catch' || e.kind === 'drop')) tries++;
      if (res.dismissal?.kind === 'caught') caught++;
    }
    expect(tries).toBe(20); expect(caught).toBeGreaterThan(12);
  });
  it('on a no-ball or free hit a catch is possession, not a dismissal: play stays live (Law 21.17; free-hit PC 21.18.2; Codex PR #17)', () => {
    let pick: ReturnType<typeof shot> | null = null;
    for (const late of [0.012, 0.016, 0.02, 0.008, 0.024]) for (const L of [2.5, 3.5]) {
      const x = shot(L, 0.05, 'loft', 0, late);
      const s = x.r.after?.samples ?? [], peak = Math.max(0, ...s.map(q => q.p[2]));
      const l = s.find(q => q.p[2] < 1.6 && q.t > 0.5), inField = l && Math.hypot(l.p[0] - (G.bowlerStumpsX + G.batterStumpsX) / 2, l.p[1]) < 60;
      if (!pick && peak > 3 && inField) pick = x;
    }
    const { tr, r } = pick!;
    const land = r.after!.samples.find(s => s.p[2] < 1.6 && s.t > 0.5)!.p;
    let held = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const f = std(TRAITS.athlete); f[2] = { ...f[2]!, home: [land[0], land[1], 0] };
      const legal = play(tr, r, f, { seed }).runToEnd();
      const nb = play(tr, r, f, { seed, catchDismisses: false }).runToEnd();
      expect(nb.dismissal?.kind).not.toBe('caught');
      if (legal.dismissal?.kind === 'caught') {
        held++;
        const c = nb.events.find(e => e.kind === 'catch')!;
        expect(c.detail).toContain('not out');
        expect(nb.events.at(-1)!.t).toBeGreaterThan(c.t);          // the ball did not die at the catch
      }
    }
    expect(held).toBeGreaterThan(10);
  });
  const findFour = () => {
    // angled first: a straight drive goes at the bowler, who stays in the 'empty' field below
    for (const sh of ['drive', 'loft'] as const) for (const L of [2.5, 3, 4]) for (const a of [20, 40, -20, -40, 0]) { const x = shot(L, 0.05, sh, a); if (x.r.kind === 'four') return x; }
    throw new Error('no four found');
  };
  it('a ball along the ground through an empty region reaches the boundary for four', () => {
    const { tr, r } = findFour();
    const empty = std().map(f => (f.role === 'keeper' || f.role === 'bowler' ? f : { ...f, home: [G.batterStumpsX + 40, -40, 0] as [number, number, number] }));
    const res = play(tr, r, empty).runToEnd();
    expect(res.boundary).toBe(4); expect(res.runs).toBe(4);
  });
  it('better fielders concede fewer runs over the same shots (execution, not dice)', () => {
    const shots = [[3, 0.05, 'drive', 40], [3, 0.05, 'drive', -40], [6, 0.2, 'drive', 20], [4, 0.1, 'drive', 60], [3, -0.1, 'drive', -70], [2.5, 0.1, 'drive', 10]] as const;
    const total = (t: FielderTraits) => shots.reduce((sum, [L, y, s, a]) => { const x = shot(L, y, s, a); return sum + (x.r.after ? play(x.tr, x.r, std(t)).runToEnd().runs : 0); }, 0);
    expect(total(TRAITS.athlete)).toBeLessThanOrEqual(total(TRAITS.bowlerT));
  });
  it('a reckless second run can be run out; the record names the batter and whether they had crossed', () => {
    const { tr, r } = shot(5, 0.15, 'defend');
    let outs = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const sim = play(tr, r, std(TRAITS.athlete), { calls: 'human', seed, runners: { striker: RUNNERS.slow, nonStriker: RUNNERS.slow } });
      for (let k = 0; k < 40 && !sim.done; k++) { sim.call('run'); sim.advanceTo(sim.t + 0.25); }   // keeps calling for runs
      const res = sim.runToEnd();
      if (res.dismissal?.kind === 'run out') { outs++; expect(['striker', 'nonStriker']).toContain(res.dismissal.who); expect(typeof res.dismissal.crossed).toBe('boolean'); }
    }
    expect(outs).toBeGreaterThan(0);
  });
  it('the play ends the moment the winning run is completed (Law 16.6.1)', () => {
    const { tr, r } = shot(3, 0.05, 'drive', 40);
    const empty = std().map(f => (f.role === 'keeper' || f.role === 'bowler' ? f : { ...f, home: [G.batterStumpsX + 40, -40, 0] as [number, number, number] }));
    expect(play(tr, r, empty).runToEnd().runs).toBeGreaterThanOrEqual(2);
    const res = play(tr, r, empty, { runsToWin: 1 }).runToEnd();
    expect(res.runs).toBe(1); expect(res.events.some(e => e.kind === 'won')).toBe(true);
  });
  it('an unplayed ball is taken by the keeper; no runs', () => {
    const { tr, r } = shot(6, 0.3, null);
    const res = play(tr, r, std()).runToEnd();
    expect(res.contact).toBe(false); expect(res.events.some(e => e.kind === 'take')).toBe(true); expect(res.runs).toBe(0);
  });
});

describe('outcome mapping and ends (Laws 18, 21, 22, 23)', () => {
  const r = { kind: 'runs', runs: 0, aerialChance: false, edge: 0, contact: null, impact: null, after: null, label: '' } as Resolution;
  const base = { contact: true, deadAt: 3, reason: '', events: [] };
  it('runs from a wide are wides; unstruck runs are byes', () => {
    expect(outcomeFromPlay(r, { ...base, contact: false, runs: 2 }, 10, { noBall: false, wide: true }, false).outcome).toEqual({ batRuns: 0, wide: 3, bowlerId: 10 });
    expect(outcomeFromPlay(r, { ...base, contact: false, runs: 1 }, 10, { noBall: false, wide: false }, false).outcome).toEqual({ batRuns: 0, byes: 1, bowlerId: 10 });
  });
  it('caught off a no-ball is not out', () => {
    const m = outcomeFromPlay(r, { ...base, runs: 0, dismissal: { kind: 'caught', fielder: 'cover' } }, 10, { noBall: true, wide: false }, false);
    expect(m.outcome.dismissal).toBeUndefined(); expect(m.note).toMatch(/21\.17/);
  });
  it('run out after crossing: the not-out batter keeps the end they reached; the new batter takes the other (Law 18.12.1)', () => {
    const players = (p: string) => Array.from({ length: 11 }, (_, i) => ({ id: `${p}${i}`, name: `${p}${i}` }));
    const m = newMatch({ oversPerInnings: 2, playersPerSide: 11, ballsPerOver: 6, maxOversPerBowler: 1, freeHit: true, teams: [{ name: 'A', players: players('a') }, { name: 'B', players: players('b') }] });
    // striker 0 and non-striker 1 cross on the first run; 1 is run out at the striker's end
    applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker', crossed: true } });
    expect(m.innings[0]!.nonStriker).toBe(0); expect(m.innings[0]!.striker).toBe(2);
    const m2 = newMatch(m.config as never);
    applyBall(m2, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker', crossed: false } });
    expect(m2.innings[0]!.striker).toBe(0); expect(m2.innings[0]!.nonStriker).toBe(2);
  });
});

import { chooseGap } from '../src/sim/batterAI';
describe('batting into gaps', () => {
  it('the computer batter aims away from the visible fielders', () => {
    const field = layoutField('standard', 10, 4, () => TRAITS.regular).map(f => f.home);
    const a = chooseGap(field, 10, 70);
    const angles = field.map(f => Math.atan2(f[1], G.batterStumpsX - f[0]) * 180 / Math.PI).filter(x => x > 0 && x < 80);
    expect(Math.min(...angles.map(x => Math.abs(x - a)))).toBeGreaterThan(8);
  });
});

describe('boundary completion (Law 19; review 14 PHY-012)', () => {
  it('a six is scored when the ball lands beyond the rope, not when it passes over the rope line', () => {
    // The current shot set cannot clear the rope (an M5 power-hitting item), so construct a big hit: 40 m/s at 32 deg.
    const { tr, r } = shot(3, 0.05, 'drive', 0);
    const c = r.contact!, v = 40, a = 32 * Math.PI / 180;
    const fr = simulateFree({ p: c.c, v: [-v * Math.cos(a), 0, v * Math.sin(a)], w: [0, 0, 0] }, { cs: 0, cl: 0, rho: 1.2 }, OUTFIELD_DEFAULT,
      p => Math.hypot(p[0] - DEFAULT_VENUE.centre[0], p[1] - DEFAULT_VENUE.centre[1]) >= DEFAULT_VENUE.boundaryRadius);
    const big = { ...r, after: fr } as Resolution;
    const crossing = fr.samples[fr.samples.length - 1]!;
    expect(crossing.p[2]).toBeGreaterThan(1);                         // airborne at the rope line
    const empty = std().map(x => (x.role === 'keeper' || x.role === 'bowler' ? x : { ...x, home: [G.batterStumpsX + 40, -40, 0] as [number, number, number] }));
    const res = play(tr, big, empty).runToEnd();
    expect(res.boundary).toBe(6);
    const ev = res.events.find(e => e.kind === 'boundary')!;
    expect(ev.t).toBeGreaterThan(c.t + crossing.t + 0.05);             // the six is scored at the landing beyond, later
  });
});

describe('run-out end choice (Codex PR #17)', () => {
  it('throws to the end with the larger margin: the batter more likely to be run out', () => {
    expect(chooseRunOutEnd([{ end: 'S', margin: 2 }, { end: 'B', margin: -1 }])).toBe('S');
    expect(chooseRunOutEnd([{ end: 'S', margin: -0.5 }, { end: 'B', margin: 0.3 }])).toBe('B');
    expect(chooseRunOutEnd([])).toBeNull();
  });
});
