import { describe, expect, it } from 'vitest';
import { applyBall, eligibleBowlers, newMatch, type MatchConfig } from '../src/sim/match';

const players = (p: string) => Array.from({ length: 11 }, (_, i) => `${p}${i + 1}`);
const cfg = (overs = 2): MatchConfig => ({ oversPerInnings: overs, playersPerSide: 11, ballsPerOver: 6, maxOversPerBowler: 1,
  teams: [{ name: 'Harbour Kites', players: players('K') }, { name: 'Highveld Rams', players: players('R') }] });

describe('match engine', () => {
  it('an over is six legal balls; wides and no-balls do not count (Laws 17, 21, 22)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 10 });
    applyBall(m, { batRuns: 2, noBall: true, bowlerId: 10 });
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 0, bowlerId: 10 });
    expect(m.innings[0]!.legalBalls).toBe(6);
    expect(m.innings[0]!.runs).toBe(4);       // 1 wide + 1 no-ball penalty + 2 bat runs
    expect(m.innings[0]!.extras).toBe(2);
  });
  it('odd runs change the strike; the strike also changes at the end of the over (Laws 17, 18)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.innings[0]!.striker).toBe(1);
    for (let i = 0; i < 5; i++) applyBall(m, { batRuns: 0, bowlerId: 10 });
    expect(m.innings[0]!.striker).toBe(0);
  });
  it('the same bowler cannot bowl consecutive overs, and the quota is enforced (Law 17.8; format quota)', () => {
    const m = newMatch(cfg(3));
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 0, bowlerId: 10 });
    expect(eligibleBowlers(m)).not.toContain(10);
    expect(() => applyBall(m, { batRuns: 0, bowlerId: 10 })).toThrow();
  });
  it('a boundary does not change the strike (simplified Law 19)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 4, boundary: 4, bowlerId: 10 });
    expect(m.innings[0]!.striker).toBe(0);
    expect(m.innings[0]!.batterRuns[0]).toBe(4);
  });
  it('a dismissal brings in the next batter, credits the bowler, and is logged', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'bowled', who: 'striker' } });
    const inn = m.innings[0]!;
    expect(inn.wickets).toBe(1); expect(inn.striker).toBe(2); expect(inn.bowlerWickets[10]).toBe(1);
    expect(m.events.at(-1)!.note).toBe('K1 bowled');
  });
  it('a run out is not credited to the bowler (Law 38)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'run out', who: 'nonStriker' } });
    expect(m.innings[0]!.bowlerWickets[10]).toBe(0);
  });
  it('only run-outs are possible on a free hit (FPC 21.18, simplified)', () => {
    const m = newMatch(cfg());
    applyBall(m, { batRuns: 0, noBall: true, bowlerId: 10 });
    expect(() => applyBall(m, { batRuns: 0, bowlerId: 10, dismissal: { kind: 'bowled', who: 'striker' } })).toThrow();
  });
  it('innings ends when overs are up; the chase ends when the target is reached; the result is named', () => {
    const m = newMatch({ ...cfg(1), maxOversPerBowler: 1 });
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.current).toBe(1); expect(m.target).toBe(7);
    applyBall(m, { batRuns: 6, boundary: 6, bowlerId: 10 });
    applyBall(m, { batRuns: 1, bowlerId: 10 });
    expect(m.result).toBe('Highveld Rams won by 10 wickets');
  });
  it('innings ends at ten wickets with eleven players (all out)', () => {
    const m = newMatch({ ...cfg(5), maxOversPerBowler: 5 });
    for (let i = 0; i < 10; i++) applyBall(m, { batRuns: 0, bowlerId: i < 6 ? 10 : 9, dismissal: { kind: 'bowled', who: 'striker' } }); // new bowler after the over (Law 17.8)
    expect(m.innings[0]!.complete).toBe(true); expect(m.current).toBe(1);
  });
});
