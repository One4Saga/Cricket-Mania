/**
 * Match engine — scoring, overs, innings and results as a pure state machine with an append-only event log
 * (the foundation for replays, scorecards and analytics: CM-000I, REQ-074).
 * Law references paraphrase the 2017 Code 4th Ed. (2026) — see CMKB-01. Simplifications are marked SIMPLIFIED.
 */

export interface MatchConfig {
  oversPerInnings: number;     // e.g. 5 for a quick match, 20 for T20
  playersPerSide: number;      // 11; innings ends at playersPerSide - 1 wickets (Law 12/13)
  ballsPerOver: number;        // 6 (Law 17)
  maxOversPerBowler: number;   // format playing condition, e.g. 4 in a 20-over innings (CMKB-12)
  teams: [TeamSheet, TeamSheet];
}
export interface TeamSheet { name: string; players: string[] }

export type DismissalKind = 'bowled' | 'caught' | 'lbw' | 'run out' | 'stumped' | 'hit wicket';
export interface BallOutcome {
  batRuns: number;             // runs completed or boundary allowance credited to the batter
  boundary?: 4 | 6;            // Law 19: boundary allowance (SIMPLIFIED: replaces runs completed)
  wide?: number;               // runs scored as wides, including the 1-run penalty (Law 22)
  noBall?: boolean;            // 1-run penalty (Law 21); bat runs still count
  byes?: number; legByes?: number;
  dismissal?: { kind: DismissalKind; who: 'striker' | 'nonStriker'; fielder?: string };
  bowlerId: number;            // index into the fielding side
}

export interface InningsState {
  battingTeam: 0 | 1; runs: number; wickets: number; legalBalls: number; extras: number;
  striker: number; nonStriker: number; nextBatter: number;
  batterRuns: number[]; batterBalls: number[]; out: (DismissalKind | null)[];
  bowlerBalls: number[]; bowlerRuns: number[]; bowlerWickets: number[];
  currentBowler: number | null; lastOverBowler: number | null;
  freeHit: boolean; complete: boolean;
}
export interface MatchEvent { seq: number; innings: number; over: number; ball: number; outcome: BallOutcome; scoreAfter: string; note?: string }
export interface MatchState { config: MatchConfig; innings: InningsState[]; current: number; target: number | null; events: MatchEvent[]; result: string | null }

function newInnings(cfg: MatchConfig, battingTeam: 0 | 1): InningsState {
  const n = cfg.playersPerSide, z = () => Array(n).fill(0);
  return { battingTeam, runs: 0, wickets: 0, legalBalls: 0, extras: 0, striker: 0, nonStriker: 1, nextBatter: 2,
    batterRuns: z(), batterBalls: z(), out: Array(n).fill(null), bowlerBalls: z(), bowlerRuns: z(), bowlerWickets: z(),
    currentBowler: null, lastOverBowler: null, freeHit: false, complete: false };
}

export function newMatch(config: MatchConfig): MatchState {
  return { config, innings: [newInnings(config, 0)], current: 0, target: null, events: [], result: null };
}

export const oversString = (legalBalls: number, bpo = 6) => `${Math.floor(legalBalls / bpo)}.${legalBalls % bpo}`;

/** Bowlers who may bowl the next over: not the previous over's bowler (Law 17.8) and within the format quota. */
export function eligibleBowlers(m: MatchState): number[] {
  const inn = m.innings[m.current]!, cfg = m.config, out: number[] = [];
  for (let i = 0; i < cfg.playersPerSide; i++) {
    const overs = Math.floor(inn.bowlerBalls[i]! / cfg.ballsPerOver);
    if (i !== inn.lastOverBowler && overs < cfg.maxOversPerBowler) out.push(i);
  }
  return out;
}

/** Apply one delivery's adjudicated outcome. Throws on illegal inputs (callers must adjudicate first). */
export function applyBall(m: MatchState, o: BallOutcome): MatchState {
  if (m.result) throw new Error('match is over');
  const cfg = m.config, inn = m.innings[m.current]!;
  if (inn.currentBowler === null) {
    if (!eligibleBowlers(m).includes(o.bowlerId)) throw new Error(`bowler ${o.bowlerId} not eligible for this over`);
    inn.currentBowler = o.bowlerId;
  } else if (o.bowlerId !== inn.currentBowler) throw new Error('bowler cannot change mid-over (SIMPLIFIED: no injury replacement)');

  const legal = !o.wide && !o.noBall;                       // Laws 21-22: wides and no-balls are not legal balls
  const penalty = (o.noBall ? 1 : 0);
  const wides = o.wide ?? 0;
  const byes = (o.byes ?? 0) + (o.legByes ?? 0);
  const total = o.batRuns + penalty + wides + byes;
  if (inn.freeHit && o.dismissal && !['run out'].includes(o.dismissal.kind))
    throw new Error('on a free hit only dismissals possible from a no-ball apply (SIMPLIFIED: run out)'); // FPC 21.18

  inn.runs += total; inn.extras += penalty + wides + byes;
  inn.batterRuns[inn.striker]! += o.batRuns;
  if (!o.wide) inn.batterBalls[inn.striker]! += 1;          // a wide is not a ball faced
  inn.bowlerRuns[o.bowlerId]! += o.batRuns + penalty + wides; // byes/leg-byes not charged to the bowler
  if (legal) { inn.legalBalls += 1; inn.bowlerBalls[o.bowlerId]! += 1; }

  // Runs actually run change ends (Law 18). SIMPLIFIED: boundaries do not change ends; wides change ends on (wide-1) odd.
  const ran = o.boundary ? 0 : (o.batRuns + byes + (o.wide ? Math.max(0, wides - 1) : 0));
  if (ran % 2 === 1) [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];

  let note: string | undefined;
  if (o.dismissal) {
    const outIdx = o.dismissal.who === 'striker' ? inn.striker : inn.nonStriker;
    inn.out[outIdx] = o.dismissal.kind; inn.wickets += 1;
    if (['bowled', 'caught', 'lbw', 'stumped', 'hit wicket'].includes(o.dismissal.kind)) inn.bowlerWickets[o.bowlerId]! += 1;
    note = `${cfg.teams[inn.battingTeam].players[outIdx]} ${o.dismissal.kind}`;
    if (inn.wickets < cfg.playersPerSide - 1) {
      const incoming = inn.nextBatter++;
      if (o.dismissal.who === 'striker') inn.striker = incoming; else inn.nonStriker = incoming;
    }
  }
  inn.freeHit = !!o.noBall;                                  // FPC 21.18: free hit after any no-ball (limited overs)

  const overDone = legal && inn.legalBalls % cfg.ballsPerOver === 0;
  if (overDone) {                                            // Law 17: ends change at the end of the over
    [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];
    inn.lastOverBowler = inn.currentBowler; inn.currentBowler = null;
  }
  const evOver = Math.floor((inn.legalBalls - (legal ? 1 : 0)) / cfg.ballsPerOver);
  const evBall = ((inn.legalBalls - (legal ? 1 : 0)) % cfg.ballsPerOver) + 1;
  m.events.push({ seq: m.events.length, innings: m.current, over: evOver, ball: evBall, outcome: o,
    scoreAfter: `${inn.runs}/${inn.wickets} (${oversString(inn.legalBalls, cfg.ballsPerOver)})`, note });

  // innings / match end
  const allOut = inn.wickets >= cfg.playersPerSide - 1;
  const oversUp = inn.legalBalls >= cfg.oversPerInnings * cfg.ballsPerOver;
  const chased = m.target !== null && inn.runs >= m.target;
  if (allOut || oversUp || chased) {
    inn.complete = true;
    if (m.current === 0) {
      m.target = inn.runs + 1;
      m.innings.push(newInnings(cfg, 1)); m.current = 1;
    } else m.result = resultOf(m);
  }
  return m;
}

function resultOf(m: MatchState): string {
  const [a, b] = m.innings as [InningsState, InningsState], cfg = m.config;
  const nameA = cfg.teams[a.battingTeam].name, nameB = cfg.teams[b.battingTeam].name;
  if (b.runs > a.runs) return `${nameB} won by ${cfg.playersPerSide - 1 - b.wickets} wicket${cfg.playersPerSide - 1 - b.wickets === 1 ? '' : 's'}`;
  if (a.runs > b.runs) return `${nameA} won by ${a.runs - b.runs} run${a.runs - b.runs === 1 ? '' : 's'}`;
  return 'Match tied';   // Super Over: CMKB-12 App. F — not in the vertical slice yet
}
