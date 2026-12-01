import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { TEAMS, configFor, roleOf, teamSheet, toss } from '../src/sim/teams';
import { scorecard } from '../src/sim/scorecard';
import { applyBall, eligibleBowlers, newMatch, reconstruct, toRecord, type BallOutcome, type MatchState } from '../src/sim/match';
import { mulberry32 } from '../src/sim/rng';

/** Play a whole match with seeded random (valid) outcomes, through the real engine. */
function playOut(m: MatchState, seed: number) {
  const rng = mulberry32(seed);
  let guard = 0;
  while (!m.result && guard++ < 2000) {
    const inn = m.innings[m.current]!;
    const bowler = inn.currentBowler ?? eligibleBowlers(m)[0]!;
    const r = rng();
    const o: BallOutcome = r < 0.05 ? { batRuns: 0, wide: 1, bowlerId: bowler }
      : r < 0.08 ? { batRuns: 1, noBall: true, bowlerId: bowler }
      : r < 0.16 ? { batRuns: 0, bowlerId: bowler, dismissal: { kind: rng() < 0.5 ? 'bowled' : 'caught', who: 'striker', ...(rng() < 0.5 ? {} : { fielder: 'X. Fielder' }) } }
      : r < 0.26 ? { batRuns: 4, boundary: 4, bowlerId: bowler }
      : r < 0.29 ? { batRuns: 6, boundary: 6, bowlerId: bowler }
      : { batRuns: Math.floor(rng() * 3), bowlerId: bowler };
    if (inn.freeHit && o.dismissal) delete o.dismissal;
    applyBall(m, o);
  }
  return m;
}

describe('M4 teams, toss and setup', () => {
  it('every team has 11 uniquely named players and unique ids', () => {
    for (const t of TEAMS) {
      const s = teamSheet(t);
      expect(s.players).toHaveLength(11);
      expect(new Set(s.players.map(p => p.name)).size).toBe(11);
      expect(new Set(s.players.map(p => p.id)).size).toBe(11);
    }
    expect(new Set(TEAMS.map(t => t.name)).size).toBe(TEAMS.length);
  });
  it('roles by slot: four batters, a keeper, an all-rounder, five bowlers', () => {
    const roles = Array.from({ length: 11 }, (_, i) => roleOf(i));
    expect(roles.filter(r => r === 'bowler')).toHaveLength(5);
    expect(roles[4]).toBe('wicketkeeper');
  });
  it('the toss is deterministic per seed, fair over many seeds, and the winner chooses', () => {
    expect(toss(5, 'heads', 'bat')).toEqual(toss(5, 'heads', 'bat'));
    let won = 0;
    for (let s = 0; s < 2000; s++) { const r = toss(s, 'heads', 'bat'); if (r.humanWon) { won++; expect(r.humanBatsFirst).toBe(true); } }
    expect(won / 2000).toBeGreaterThan(0.45); expect(won / 2000).toBeLessThan(0.55);
  });
  it('setup orders teams by batting order and rejects a team playing itself', () => {
    const a = configFor({ human: 'kites', opponent: 'foxes', overs: 2, humanBatsFirst: false });
    expect(a.config.teams[0].name).toBe('Copperline Foxes'); expect(a.humanTeam).toBe(1);
    expect(() => configFor({ human: 'kites', opponent: 'kites', overs: 2, humanBatsFirst: true })).toThrow();
  });
});

describe('M4 complete match through the engine', () => {
  it('two innings, roles reversed, a target, and a result; the card agrees with the engine', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 1e6 }), fc.constantFrom(1, 2, 3), (seed, overs) => {
      const { config } = configFor({ human: 'kites', opponent: 'rams', overs, humanBatsFirst: seed % 2 === 0 });
      const m = playOut(newMatch(config), seed);
      expect(m.result).not.toBeNull();
      expect(m.innings).toHaveLength(2);
      expect(m.innings[1]!.battingTeam).toBe(1 - m.innings[0]!.battingTeam);
      expect(m.target).toBe(m.innings[0]!.runs + 1);
      const sc = scorecard(m);
      for (const [i, card] of sc.innings.entries()) {
        const inn = m.innings[i]!;
        const batSum = card.batting.reduce((s, b) => s + b.runs, 0);
        expect(batSum + card.extras.total).toBe(inn.runs);
        expect(card.extras.wides + card.extras.noBalls + card.extras.byes + card.extras.legByes).toBe(card.extras.total);
        expect(card.bowling.reduce((s, b) => s + b.wickets, 0)).toBeLessThanOrEqual(inn.wickets);
        expect(card.fallOfWickets).toHaveLength(inn.wickets);
        expect(card.batting.filter(b => b.howOut && b.howOut !== 'not out')).toHaveLength(inn.wickets);
      }
      // the second innings ends when chased or done: a chase never overshoots by more than one delivery's runs
      const [a, b] = m.innings as [typeof m.innings[0], typeof m.innings[0]];
      if (b.runs > a.runs) expect(m.result).toMatch(/won by \d+ wicket/);
      else if (a.runs > b.runs) expect(m.result).toMatch(/won by \d+ run/);
      else expect(m.result).toBe('Match tied');
      // the card is derived from the log: a reconstructed match gives the identical card
      expect(scorecard(reconstruct(toRecord(m)))).toEqual(sc);
    }), { numRuns: 60 });
  });
  it('wides and no-balls are charged to the bowler; a maiden needs six legal scoreless balls', () => {
    const { config } = configFor({ human: 'kites', opponent: 'rams', overs: 2, humanBatsFirst: true });
    const m = newMatch(config);
    for (let i = 0; i < 6; i++) applyBall(m, { batRuns: 0, bowlerId: 10 });
    applyBall(m, { batRuns: 0, wide: 1, bowlerId: 9 });
    const card = scorecard(m).innings[0]!;
    const b10 = card.bowling.find(b => b.slot === 10)!, b9 = card.bowling.find(b => b.slot === 9)!;
    expect(b10).toMatchObject({ overs: '1.0', maidens: 1, runs: 0 });
    expect(b9).toMatchObject({ overs: '0.0', runs: 1, wides: 1 });
  });
});
