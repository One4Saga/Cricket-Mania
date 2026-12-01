import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { DISMISSAL_KINDS, IncompatibleRecord, InvalidInput, applyBall, eligibleBowlers, newMatch, reconstruct, toRecord, type BallOutcome, type MatchConfig, type MatchState } from '../src/sim/match';

const players = (p: string, n = 11) => Array.from({ length: n }, (_, i) => ({ id: `${p}-${i + 1}`, name: `${p}${i + 1}` }));
const cfg = (overs = 2, over: Partial<MatchConfig> = {}): MatchConfig => ({ oversPerInnings: overs, playersPerSide: 11, ballsPerOver: 6,
  maxOversPerBowler: 1, freeHit: true, teams: [{ name: 'Harbour Kites', players: players('K') }, { name: 'Highveld Rams', players: players('R') }], ...over });
const dot = (bowlerId = 10): BallOutcome => ({ batRuns: 0, bowlerId });
const snapshot = (m: MatchState) => { const { physicsReplayable: _p, ...rest } = m as MatchState & { physicsReplayable?: boolean }; return JSON.stringify(rest); };

describe('overs, strike and extras', () => {
  it('an over is six legal balls; wides and no-balls do not count (Laws 17.3, 21.16, 22.8)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 });
    applyBall(m, { batRuns: 2, noBall: true, bowlerId: 10 });
    for (let i = 0; i < 6; i++) applyBall(m, dot());
    expect(m.innings[0]!.legalBalls).toBe(6);
    expect(m.innings[0]!.runs).toBe(4); expect(m.innings[0]!.extras).toBe(2);
  });
  it('odd runs change the strike; the strike also changes at the end of the over (Laws 17.6, 18)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 1, bowlerId: 10 }); expect(m.innings[0]!.striker).toBe(1);
    for (let i = 0; i < 5; i++) applyBall(m, dot());
    expect(m.innings[0]!.striker).toBe(0);
  });
  it('the same bowler cannot bowl consecutive overs; quota enforced (Law 17.8)', () => {
    const m = newMatch(cfg(3));
    for (let i = 0; i < 6; i++) applyBall(m, dot());
    expect(eligibleBowlers(m)).not.toContain(10);
    expect(() => applyBall(m, dot(10))).toThrow(InvalidInput);
  });
  it('byes from an unstruck no-ball are byes, not bat runs (Law 21.15)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, noBall: true, byes: 2, bowlerId: 10 });
    const inn = m.innings[0]!;
    expect(inn.runs).toBe(3); expect(inn.batterRuns[0]).toBe(0); expect(inn.bowlerRuns[10]).toBe(1);
  });
});

describe('free hit (FPC 21.18) — review 12 MCH-001', () => {
  const fh = (m: MatchState) => m.innings[0]!.freeHit;
  it('no-ball -> legal ball: free hit consumed', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 }); expect(fh(m)).toBe(true);
    applyBall(m, dot()); expect(fh(m)).toBe(false);
  });
  it('no-ball -> wide: free hit remains', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 });
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 }); expect(fh(m)).toBe(true);
  });
  it('no-ball -> no-ball: free hit remains', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 });
    applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 }); expect(fh(m)).toBe(true);
  });
  it('no-ball -> wide -> legal: consumed on the final delivery', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 });
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 }); expect(fh(m)).toBe(true);
    applyBall(m, dot()); expect(fh(m)).toBe(false);
  });
  it('a wide with no free hit active does not create one', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 }); expect(fh(m)).toBe(false);
  });
  it('no free hits when the format does not use them (plain Laws)', () => {
    const m = newMatch(cfg(2, { freeHit: false })); applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 }); expect(fh(m)).toBe(false);
  });
});

describe('permitted dismissals — review 12 MCH-002', () => {
  const tryOut = (setup: (m: MatchState) => void, o: BallOutcome) => { const m = newMatch(cfg()); setup(m); return () => applyBall(m, o); };
  const none = () => {};
  const nb = (m: MatchState) => applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 });
  it('bowled/caught/lbw/stumped/hit wicket are impossible from a no-ball (Law 21.17)', () => {
    for (const kind of ['bowled', 'caught', 'lbw', 'stumped', 'hit wicket'] as const)
      expect(tryOut(none, { batRuns: 0, noBall: true, bowlerId: 10, dismissal: { kind, who: 'striker' } })).toThrow(InvalidInput);
  });
  it('run out is possible from a no-ball', () => {
    expect(tryOut(none, { batRuns: 0, noBall: true, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker' } })).not.toThrow();
  });
  it('bowled/caught/lbw are impossible from a wide; stumped and hit wicket are possible (Law 22.9)', () => {
    for (const kind of ['bowled', 'caught', 'lbw'] as const)
      expect(tryOut(none, { batRuns: 0, wide: 1, bowlerId: 10, dismissal: { kind, who: 'striker' } })).toThrow(InvalidInput);
    for (const kind of ['stumped', 'hit wicket'] as const)
      expect(tryOut(none, { batRuns: 0, wide: 1, bowlerId: 10, dismissal: { kind, who: 'striker' } })).not.toThrow();
  });
  it('on a free hit only no-ball dismissals apply, even if the free hit is wide (FPC 21.18.2)', () => {
    expect(tryOut(nb, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'bowled', who: 'striker' } })).toThrow(InvalidInput);
    expect(tryOut(nb, { batRuns: 0, wide: 1, bowlerId: 10, dismissal: { kind: 'stumped', who: 'striker' } })).toThrow(InvalidInput);
    expect(tryOut(nb, { batRuns: 1, bowlerId: 10, dismissal: { kind: 'run out', who: 'striker' } })).not.toThrow();
  });
  it('striker-only dismissals cannot be applied to the non-striker', () => {
    expect(tryOut(none, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'bowled', who: 'nonStriker' } })).toThrow(InvalidInput);
  });
});

describe('dismissal identity — review 12 MCH-003', () => {
  it('a run out after one completed run dismisses the batter named at delivery, not the new striker', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 1, bowlerId: 10, dismissal: { kind: 'run out', who: 'striker' } });   // K1 struck, ran 1, then out
    const inn = m.innings[0]!;
    expect(inn.out[0]).toBe('run out'); expect(inn.out[1]).toBeNull();
    expect(m.events.at(-1)!.dismissed).toBe(0);
    expect(inn.batterRuns[0]).toBe(1);
    // K1 had reached the non-striker's end after the completed run; the incoming batter (K3) takes that place
    expect(inn.striker).toBe(1); expect(inn.nonStriker).toBe(2);
  });
  it('a bowler gets no credit for a run out (Law 38)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker' } });
    expect(m.innings[0]!.bowlerWickets[10]).toBe(0);
  });
  it('a last-ball-of-the-over dismissal brings the new batter in, then ends change', () => {
    const m = newMatch(cfg());
    for (let i = 0; i < 5; i++) applyBall(m, dot());
    applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'bowled', who: 'striker' } });
    const inn = m.innings[0]!; expect(inn.nonStriker).toBe(2); expect(inn.striker).toBe(1);
  });
});

describe('input validation — review 12 MCH-004', () => {
  const invalid: [string, BallOutcome][] = [
    ['negative runs', { batRuns: -1, bowlerId: 10 }],
    ['fractional runs', { batRuns: 1.5, bowlerId: 10 }],
    ['wide and no-ball', { batRuns: 0, wide: 1, noBall: true, bowlerId: 10 }],
    ['wide with bat runs', { batRuns: 2, wide: 1, bowlerId: 10 }],
    ['wide with byes', { batRuns: 0, wide: 1, byes: 1, bowlerId: 10 }],
    ['zero wide', { batRuns: 0, wide: 0, bowlerId: 10 }],
    ['bat runs and byes', { batRuns: 1, byes: 1, bowlerId: 10 }],
    ['byes and leg byes', { batRuns: 0, byes: 1, legByes: 1, bowlerId: 10 }],
    ['boundary not matching runs', { batRuns: 2, boundary: 4, bowlerId: 10 }],
    ['invalid bowler id', { batRuns: 0, bowlerId: 11 }],
    ['non-integer bowler id', { batRuns: 0, bowlerId: 1.5 }],
  ];
  for (const [name, o] of invalid) it(`rejects ${name} and leaves the state unchanged`, () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 1, bowlerId: 10 });
    const before = snapshot(m);
    expect(() => applyBall(m, o)).toThrow(InvalidInput);
    expect(snapshot(m)).toBe(before);
  });
  it('rejects invalid configurations', () => {
    expect(() => newMatch(cfg(0))).toThrow(InvalidInput);
    expect(() => newMatch(cfg(2, { playersPerSide: 12 }))).toThrow(InvalidInput);
    expect(() => newMatch(cfg(20, { maxOversPerBowler: 1 }))).toThrow(InvalidInput);   // 11 x 1 < 20
    expect(() => newMatch({ ...cfg(), teams: [{ name: 'A', players: players('A', 10) }, { name: 'B', players: players('B') }] })).toThrow(InvalidInput);
  });
  it('a completed match accepts no further deliveries', () => {
    const m = newMatch(cfg(1));
    for (let i = 0; i < 6; i++) applyBall(m, dot());
    applyBall(m, { batRuns: 4, boundary: 4, bowlerId: 9 });   // target 1 reached
    expect(m.result).not.toBeNull();
    expect(() => applyBall(m, dot(8))).toThrow(InvalidInput);
  });
});

describe('innings and results', () => {
  it('innings ends when overs are up; the chase ends when the target is reached', () => {
    const m = newMatch(cfg(1));
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.current).toBe(1); expect(m.target).toBe(7);
    applyBall(m, { batRuns: 6, boundary: 6, bowlerId: 10 }); applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.result).toBe('Highveld Rams won by 10 wickets');
  });
  it('the target can be reached through extras', () => {
    const m = newMatch(cfg(1));
    for (let i = 0; i < 6; i++) applyBall(m, dot());
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 });
    expect(m.result).toBe('Highveld Rams won by 10 wickets');
  });
  it('all out at ten wickets with eleven players', () => {
    const m = newMatch(cfg(5, { maxOversPerBowler: 5 }));
    for (let i = 0; i < 10; i++) applyBall(m, { batRuns: 0, bowlerId: i < 6 ? 10 : 9, dismissal: { kind: 'bowled', who: 'striker' } });
    expect(m.innings[0]!.complete).toBe(true); expect(m.current).toBe(1);
  });
  it('a tie is named', () => {
    const m = newMatch(cfg(1));
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 1, bowlerId: 10 });
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.result).toBe('Match tied');
  });
});

describe('event log — review 12 MCH-005', () => {
  it('recorded outcomes cannot be altered through the caller\'s object', () => {
    const m = newMatch(cfg()); const o: BallOutcome = { batRuns: 2, bowlerId: 10 };
    applyBall(m, o); o.batRuns = 6;
    expect(m.events[0]!.outcome.batRuns).toBe(2);
    expect(Object.isFrozen(m.events[0])).toBe(true);
    expect(() => { (m.events[0]!.outcome as BallOutcome).batRuns = 9; }).toThrow();
  });
  it('carries the rules and simulation versions and a frozen config', () => {
    const m = newMatch(cfg());
    expect(m.rulesVersion).toMatch(/^CM-RULES-/); expect(Object.isFrozen(m.config)).toBe(true);
  });
  it('reconstructs the same state from config + events', () => {
    const m = newMatch(cfg());
    for (const o of [{ batRuns: 1, bowlerId: 10 }, { batRuns: 0, wide: 2, bowlerId: 10 }, { batRuns: 4, boundary: 4 as const, bowlerId: 10 },
      { batRuns: 0, bowlerId: 10, dismissal: { kind: 'caught' as const, who: 'striker' as const } }]) applyBall(m, o);
    expect(snapshot(reconstruct(toRecord(m)))).toBe(snapshot(m));
  });
});

// Property-based: random sequences of candidate outcomes (valid and invalid). Rejected ones must not change state;
// accepted ones must preserve the scoring invariants.
describe('match invariants (property-based)', () => {
  const kinds = DISMISSAL_KINDS;
  const outcomeArb = fc.record({
    batRuns: fc.integer({ min: -1, max: 7 }), wide: fc.option(fc.integer({ min: 0, max: 5 }), { nil: undefined }),
    noBall: fc.option(fc.boolean(), { nil: undefined }), byes: fc.option(fc.integer({ min: 0, max: 4 }), { nil: undefined }),
    boundary: fc.option(fc.constantFrom(4 as const, 6 as const), { nil: undefined }),
    dismissal: fc.option(fc.record({ kind: fc.constantFrom(...kinds), who: fc.constantFrom('striker' as const, 'nonStriker' as const) }), { nil: undefined }),
    bowlerPick: fc.integer({ min: 0, max: 12 }),
  });
  it('holds for random sequences', () => {
    fc.assert(fc.property(fc.array(outcomeArb, { maxLength: 80 }), (seq) => {
      const m = newMatch(cfg(3, { maxOversPerBowler: 2 }));
      for (const r of seq) {
        if (m.result) break;
        const el = eligibleBowlers(m), inn0 = m.innings[m.current]!;
        const bowlerId = inn0.currentBowler ?? (r.bowlerPick < el.length ? el[r.bowlerPick]! : r.bowlerPick);
        const o: BallOutcome = { batRuns: r.batRuns, bowlerId,
          ...(r.wide !== undefined ? { wide: r.wide } : {}), ...(r.noBall ? { noBall: true } : {}),
          ...(r.byes ? { byes: r.byes } : {}), ...(r.boundary ? { boundary: r.boundary } : {}), ...(r.dismissal ? { dismissal: r.dismissal } : {}) };
        const before = snapshot(m);
        try { applyBall(m, o); } catch (e) { expect(e).toBeInstanceOf(InvalidInput); expect(snapshot(m)).toBe(before); continue; }
        for (const inn of m.innings) {
          expect(inn.runs).toBe(inn.batterRuns.reduce((a, b) => a + b, 0) + inn.extras);
          expect(inn.wickets).toBeLessThanOrEqual(10);
          expect(inn.legalBalls).toBeLessThanOrEqual(3 * 6);
          expect(inn.out.filter(Boolean).length).toBe(inn.wickets);
          expect(inn.striker).not.toBe(inn.nonStriker);
        }
      }
      expect(snapshot(reconstruct(toRecord(m)))).toBe(snapshot(m));   // same valid events -> same state
    }), { numRuns: 300, seed: 2026 });
  });
});

describe('review 13 residuals', () => {
  it('MCH-006: rejects unknown dismissal kinds, non-boolean flags, unknown fields and duplicate player ids', () => {
    const m = newMatch(cfg()); const before = snapshot(m);
    const bads = [
      { batRuns: 0, bowlerId: 10, dismissal: { kind: 'retired', who: 'striker' } },
      { batRuns: 0, bowlerId: 10, noBall: 'yes' },
      { batRuns: 0, bowlerId: 10, extra: 1 },
      { batRuns: Number.MAX_SAFE_INTEGER + 2, bowlerId: 10 },
      { batRuns: 2, bowlerId: 10, dismissal: { kind: 'caught', who: 'striker' } },
    ] as unknown as BallOutcome[];
    for (const o of bads) expect(() => applyBall(m, o)).toThrow(InvalidInput);
    expect(snapshot(m)).toBe(before);
    const dup = cfg(); dup.teams[1].players[0] = { id: 'K-1', name: 'Clash' };
    expect(() => newMatch(dup)).toThrow(InvalidInput);
    expect(() => newMatch({ ...cfg(), freeHit: 'true' as unknown as boolean })).toThrow(InvalidInput);
  });
  it('MCH-007: a run out after the winning run is completed is disregarded (Law 16.6.1)', () => {
    const m = newMatch(cfg(1));
    for (let i = 0; i < 6; i++) applyBall(m, dot());
    applyBall(m, { batRuns: 1, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker' } });   // target 1
    expect(m.result).toBe('Highveld Rams won by 10 wickets');
    expect(m.innings[1]!.wickets).toBe(0);
    expect(m.events.at(-1)!.note).toMatch(/16\.6\.1/);
  });
  it('MCH-008: reconstruction refuses records made under other rules', () => {
    const m = newMatch(cfg()); applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(() => reconstruct({ ...toRecord(m), rulesVersion: 'CM-RULES-0.1' })).toThrow(IncompatibleRecord);
  });
  it('MCH-009: physical traces are kept, frozen, and decide replayability', () => {
    const m = newMatch(cfg());
    const trace = { delivery: 'pace', release: { p: [0, 0, 2.2], v: [38, 0, -1] } };
    applyBall(m, { batRuns: 0, bowlerId: 10 }, trace);
    trace.delivery = 'changed';
    expect(m.events[0]!.trace!.delivery).toBe('pace');
    expect(reconstruct(toRecord(m)).physicsReplayable).toBe(true);
    applyBall(m, dot());
    expect(reconstruct(toRecord(m)).physicsReplayable).toBe(false);
  });
});
