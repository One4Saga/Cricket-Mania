/**
 * Scorecards derived from the match event log (M4). Pure: the log is the source of truth, so the card always agrees
 * with what was adjudicated, and a reconstructed match produces the same card.
 */
import type { MatchState } from './match';
import { oversString } from './match';

export interface BattingLine { slot: number; name: string; howOut: string; runs: number; balls: number; fours: number; sixes: number; batted: boolean; notOut: boolean }
export interface BowlingLine { slot: number; name: string; overs: string; maidens: number; runs: number; wickets: number; wides: number; noBalls: number }
export interface InningsCard {
  team: string; runs: number; wickets: number; overs: string; extras: { wides: number; noBalls: number; byes: number; legByes: number; total: number };
  batting: BattingLine[]; bowling: BowlingLine[]; fallOfWickets: string[]; complete: boolean;
}
export interface Scorecard { innings: InningsCard[]; target: number | null; result: string | null }

const surname = (n: string) => n.replace(/^[A-Z]\.\s*/, '');

export function scorecard(m: MatchState): Scorecard {
  const cfg = m.config, bpo = cfg.ballsPerOver;
  const cards = m.innings.map((inn, ii): InningsCard => {
    const bat = cfg.teams[inn.battingTeam].players, bowl = cfg.teams[(1 - inn.battingTeam) as 0 | 1].players;
    const evs = m.events.filter(e => e.innings === ii);
    const fours = bat.map(() => 0), sixes = bat.map(() => 0), howOut = bat.map(() => '');
    const wides = bowl.map(() => 0), noBalls = bowl.map(() => 0);
    const ex = { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: inn.extras };
    const fow: string[] = []; let runs = 0, wkts = 0;
    const overRuns = new Map<string, { bowler: number; runs: number; legal: number }>();
    for (const e of evs) {
      const o = e.outcome, s = e.atDelivery.striker;
      if (o.boundary === 4) fours[s]! += 1; if (o.boundary === 6) sixes[s]! += 1;
      if (o.wide !== undefined) { ex.wides += o.wide; wides[o.bowlerId]! += 1; }
      if (o.noBall) { ex.noBalls += 1; noBalls[o.bowlerId]! += 1; }
      ex.byes += o.byes ?? 0; ex.legByes += o.legByes ?? 0;
      runs += o.batRuns + (o.noBall ? 1 : 0) + (o.wide ?? 0) + (o.byes ?? 0) + (o.legByes ?? 0);
      const key = `${e.over}`, cur = overRuns.get(key) ?? { bowler: o.bowlerId, runs: 0, legal: 0 };
      cur.runs += o.batRuns + (o.noBall ? 1 : 0) + (o.wide ?? 0);
      if (o.wide === undefined && !o.noBall) cur.legal += 1;
      overRuns.set(key, cur);
      if (e.dismissed !== undefined && o.dismissal) {
        wkts += 1;
        const b = surname(bowl[o.bowlerId]!.name), f = o.dismissal.fielder ? surname(o.dismissal.fielder.replace(/\s*\(.*\)$/, '')) : '';
        howOut[e.dismissed] = o.dismissal.kind === 'bowled' ? `b ${b}` : o.dismissal.kind === 'caught' ? (f && f === b ? `c & b ${b}` : `c ${f || 'sub'} b ${b}`)
          : o.dismissal.kind === 'lbw' ? `lbw b ${b}` : o.dismissal.kind === 'stumped' ? `st ${f} b ${b}` : o.dismissal.kind === 'hit wicket' ? `hit wicket b ${b}`
          : o.dismissal.kind === 'run out' ? `run out${f ? ` (${f})` : ''}` : o.dismissal.kind;
        fow.push(`${wkts}-${runs} (${surname(bat[e.dismissed]!.name)}, ${oversString(e.over * bpo + e.ball - (o.wide === undefined && !o.noBall ? 0 : 1), bpo)})`);
      }
    }
    const batted = bat.map((_, i) => inn.batterBalls[i]! > 0 || !!inn.out[i] || i === inn.striker || i === inn.nonStriker);
    const batting = bat.map((p, i) => ({ slot: i, name: p.name, howOut: inn.out[i] ? howOut[i]! : batted[i] ? 'not out' : '', runs: inn.batterRuns[i]!,
      balls: inn.batterBalls[i]!, fours: fours[i]!, sixes: sixes[i]!, batted: batted[i]!, notOut: batted[i]! && !inn.out[i] }));
    const maidens = bowl.map(() => 0);
    for (const o of overRuns.values()) if (o.legal === bpo && o.runs === 0) maidens[o.bowler]! += 1;
    const bowling = bowl.map((p, i) => ({ slot: i, name: p.name, overs: oversString(inn.bowlerBalls[i]!, bpo), maidens: maidens[i]!, runs: inn.bowlerRuns[i]!,
      wickets: inn.bowlerWickets[i]!, wides: wides[i]!, noBalls: noBalls[i]! }))
      .filter(b => inn.bowlerBalls[b.slot]! > 0 || b.wides > 0 || b.noBalls > 0);
    return { team: cfg.teams[inn.battingTeam].name, runs: inn.runs, wickets: inn.wickets, overs: oversString(inn.legalBalls, bpo),
      extras: ex, batting, bowling, fallOfWickets: fow, complete: inn.complete };
  });
  return { innings: cards, target: m.target, result: m.result };
}
