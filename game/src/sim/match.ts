/**
 * Match engine — scoring, overs, innings and results as a pure state machine with an append-only, immutable event log
 * (the foundation for replays, scorecards and analytics: CM-000I, REQ-074).
 *
 * Every input is VALIDATED BEFORE ANY MUTATION (review 12 MCH-004); a rejected ball leaves the state unchanged.
 * Law references paraphrase the 2017 Code 4th Ed. (2026) (CMKB-01); "FPC" = ICC men's T20I/ODI playing conditions
 * (SRC-032/034). Simplifications are marked SIMPLIFIED.
 */

export const RULES_VERSION = 'CM-RULES-0.2';   // bump when adjudication or scoring semantics change
export const SIM_VERSION = 'CM-SIM-0.2';

export interface MatchConfig {
  oversPerInnings: number;     // e.g. 2 for a quick match, 20 for T20
  playersPerSide: number;      // 11; innings ends at playersPerSide - 1 wickets (Laws 12-13)
  ballsPerOver: number;        // 6 (Law 17)
  maxOversPerBowler: number;   // format playing condition (CMKB-12)
  freeHit: boolean;            // FPC 21.18 (limited-overs internationals); false under the plain Laws
  teams: [TeamSheet, TeamSheet];
}
export interface TeamSheet { name: string; players: string[] }

export type DismissalKind = 'bowled' | 'caught' | 'lbw' | 'stumped' | 'hit wicket' | 'run out' | 'hit the ball twice' | 'obstructing the field';
const STRIKER_ONLY: ReadonlySet<DismissalKind> = new Set(['bowled', 'caught', 'lbw', 'stumped', 'hit wicket', 'hit the ball twice']);
const BOWLER_CREDIT: ReadonlySet<DismissalKind> = new Set(['bowled', 'caught', 'lbw', 'stumped', 'hit wicket']);   // Laws 32-39
const ALLOWED_ON_NO_BALL: ReadonlySet<DismissalKind> = new Set(['hit the ball twice', 'obstructing the field', 'run out']);  // Law 21.17
const ALLOWED_ON_WIDE: ReadonlySet<DismissalKind> = new Set(['hit wicket', 'obstructing the field', 'run out', 'stumped']);  // Law 22.9

export interface BallOutcome {
  batRuns: number;             // runs completed off the bat, or the boundary allowance (Law 19)
  boundary?: 4 | 6;            // when set, batRuns must equal it (SIMPLIFIED: boundary off the bat only)
  wide?: number;               // total runs scored as wides, including the 1-run penalty (Law 22.7); >= 1
  noBall?: boolean;            // 1-run penalty (Law 21.15). A no-ball overrides a wide (Law 21.12): never both
  byes?: number; legByes?: number;   // Law 23; not with bat runs, not with a wide (Law 22.7)
  /** `who` is the batter's role AT THE MOMENT OF DELIVERY (review 12 MCH-003), not after any runs. */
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
export interface MatchEvent {
  readonly seq: number; readonly innings: number; readonly over: number; readonly ball: number;
  readonly outcome: Readonly<BallOutcome>;
  readonly atDelivery: { readonly striker: number; readonly nonStriker: number; readonly freeHit: boolean };
  readonly dismissed?: number;          // player index of the batter out, if any
  readonly scoreAfter: string; readonly note?: string;
}
export interface MatchState {
  readonly config: Readonly<MatchConfig>; readonly rulesVersion: string; readonly simVersion: string;
  innings: InningsState[]; current: number; target: number | null; events: readonly MatchEvent[]; result: string | null;
}

export class InvalidInput extends Error { constructor(msg: string) { super(msg); this.name = 'InvalidInput'; } }
const bad = (m: string): never => { throw new InvalidInput(m); };
const isCount = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0;

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o as object)) deepFreeze(v); }
  return o;
}

export function validateConfig(c: MatchConfig): void {
  if (!Number.isInteger(c.oversPerInnings) || c.oversPerInnings < 1) bad('oversPerInnings must be a positive integer');
  if (!Number.isInteger(c.playersPerSide) || c.playersPerSide < 2 || c.playersPerSide > 11) bad('playersPerSide must be 2-11');
  if (!Number.isInteger(c.ballsPerOver) || c.ballsPerOver < 1) bad('ballsPerOver must be a positive integer');
  if (!Number.isInteger(c.maxOversPerBowler) || c.maxOversPerBowler < 1) bad('maxOversPerBowler must be a positive integer');
  if (c.teams.length !== 2) bad('two teams required');
  for (const t of c.teams) {
    if (!t.name) bad('team name required');
    if (t.players.length !== c.playersPerSide) bad(`${t.name} needs exactly ${c.playersPerSide} players`);
  }
  // feasibility: the quota and the no-consecutive-overs rule (Law 17.8) must allow a full innings
  if (c.maxOversPerBowler * c.playersPerSide < c.oversPerInnings) bad('bowling quotas cannot cover the innings');
  if (c.oversPerInnings > 1 && c.playersPerSide < 2) bad('at least two bowlers needed (Law 17.8)');
}

function newInnings(cfg: MatchConfig, battingTeam: 0 | 1): InningsState {
  const n = cfg.playersPerSide, z = () => Array<number>(n).fill(0);
  return { battingTeam, runs: 0, wickets: 0, legalBalls: 0, extras: 0, striker: 0, nonStriker: 1, nextBatter: 2,
    batterRuns: z(), batterBalls: z(), out: Array<DismissalKind | null>(n).fill(null), bowlerBalls: z(), bowlerRuns: z(), bowlerWickets: z(),
    currentBowler: null, lastOverBowler: null, freeHit: false, complete: false };
}

export function newMatch(config: MatchConfig): MatchState {
  validateConfig(config);
  return { config: deepFreeze(structuredClone(config)), rulesVersion: RULES_VERSION, simVersion: SIM_VERSION,
    innings: [newInnings(config, 0)], current: 0, target: null, events: [], result: null };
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

/** All validation, against the current state, with no mutation. Throws InvalidInput. */
export function validateOutcome(m: MatchState, o: BallOutcome): void {
  if (m.result) bad('match is over');
  const inn = m.innings[m.current]!, cfg = m.config;
  if (inn.complete) bad('innings is complete');
  for (const [k, v] of [['batRuns', o.batRuns], ['byes', o.byes ?? 0], ['legByes', o.legByes ?? 0]] as const)
    if (!isCount(v)) bad(`${k} must be a non-negative integer`);
  if (o.wide !== undefined && (!Number.isInteger(o.wide) || o.wide < 1)) bad('wide must be an integer >= 1 (includes the penalty)');
  if (o.wide !== undefined && o.noBall) bad('a delivery cannot be both a wide and a no-ball (Law 21.12: no-ball overrides wide)');
  if (o.wide !== undefined && (o.batRuns > 0 || (o.byes ?? 0) > 0 || (o.legByes ?? 0) > 0)) bad('all runs from a wide are wides (Law 22.7)');
  if (o.batRuns > 0 && ((o.byes ?? 0) > 0 || (o.legByes ?? 0) > 0)) bad('bat runs and byes/leg byes cannot both be scored');
  if ((o.byes ?? 0) > 0 && (o.legByes ?? 0) > 0) bad('byes and leg byes cannot both be scored');
  if (o.boundary !== undefined && ![4, 6].includes(o.boundary)) bad('boundary must be 4 or 6');
  if (o.boundary !== undefined && o.batRuns !== o.boundary) bad('boundary allowance must equal the credited bat runs (SIMPLIFIED)');
  if (o.boundary === undefined && o.batRuns > 7) bad('implausible runs completed');
  if (!Number.isInteger(o.bowlerId) || o.bowlerId < 0 || o.bowlerId >= cfg.playersPerSide) bad('invalid bowler id');
  if (inn.currentBowler === null) { if (!eligibleBowlers(m).includes(o.bowlerId)) bad(`bowler ${o.bowlerId} not eligible for this over (Law 17.8 / quota)`); }
  else if (o.bowlerId !== inn.currentBowler) bad('bowler cannot change mid-over (SIMPLIFIED: no injury replacement)');
  if (o.dismissal) {
    const k = o.dismissal.kind;
    if (o.dismissal.who !== 'striker' && o.dismissal.who !== 'nonStriker') bad('dismissal.who must be striker or nonStriker');
    if (STRIKER_ONLY.has(k) && o.dismissal.who !== 'striker') bad(`${k} applies only to the striker`);
    if (o.noBall && !ALLOWED_ON_NO_BALL.has(k)) bad(`${k} is not possible from a no-ball (Law 21.17)`);
    if (o.wide !== undefined && !ALLOWED_ON_WIDE.has(k)) bad(`${k} is not possible from a wide (Law 22.9)`);
    if (inn.freeHit && cfg.freeHit && !ALLOWED_ON_NO_BALL.has(k)) bad(`${k} is not possible on a free hit, even if wide (FPC 21.18.2)`);
    if (o.boundary !== undefined && k === 'run out') bad('SIMPLIFIED: run out with a boundary allowance not modelled');
  }
}

/** Apply one delivery's adjudicated outcome. Validates first; a rejected ball leaves `m` unchanged. */
export function applyBall(m: MatchState, input: BallOutcome): MatchState {
  validateOutcome(m, input);
  const o = deepFreeze(structuredClone(input));            // immutable snapshot (MCH-005): later caller edits can't reach the log
  const cfg = m.config, inn = m.innings[m.current]!;
  const atDelivery = { striker: inn.striker, nonStriker: inn.nonStriker, freeHit: inn.freeHit };
  if (inn.currentBowler === null) inn.currentBowler = o.bowlerId;

  const legal = o.wide === undefined && !o.noBall;          // Laws 21.16, 22.8
  const penalty = o.noBall ? 1 : 0, wides = o.wide ?? 0, byes = (o.byes ?? 0) + (o.legByes ?? 0);
  inn.runs += o.batRuns + penalty + wides + byes; inn.extras += penalty + wides + byes;
  inn.batterRuns[inn.striker]! += o.batRuns;
  if (o.wide === undefined) inn.batterBalls[inn.striker]! += 1;         // a wide is not a ball faced
  inn.bowlerRuns[o.bowlerId]! += o.batRuns + penalty + wides;         // byes/leg byes not charged to the bowler
  if (legal) { inn.legalBalls += 1; inn.bowlerBalls[o.bowlerId]! += 1; }

  // Identity of the dismissed batter is fixed at delivery (MCH-003), BEFORE any change of ends.
  const dismissed = o.dismissal ? (o.dismissal.who === 'striker' ? atDelivery.striker : atDelivery.nonStriker) : undefined;

  // Runs actually run change ends (Law 18). SIMPLIFIED: boundaries don't; wides change ends on (wides - 1) odd.
  const ran = o.boundary ? 0 : (o.batRuns + byes + (o.wide !== undefined ? wides - 1 : 0));
  if (ran % 2 === 1) [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];

  let note: string | undefined;
  if (dismissed !== undefined && o.dismissal) {
    inn.out[dismissed] = o.dismissal.kind; inn.wickets += 1;
    if (BOWLER_CREDIT.has(o.dismissal.kind)) inn.bowlerWickets[o.bowlerId]! += 1;
    note = `${cfg.teams[inn.battingTeam].players[dismissed]} ${o.dismissal.kind}`;
    if (inn.wickets < cfg.playersPerSide - 1) {
      // The incoming batter takes the dismissed batter's position after the runs completed.
      // SIMPLIFIED (M3 refines): the end of a run out mid-run depends on crossing (Law 38.2).
      const incoming = inn.nextBatter++;
      if (inn.striker === dismissed) inn.striker = incoming; else inn.nonStriker = incoming;
    }
  }
  // Free hit (FPC 21.18.1): after any no-ball; carries over while the free-hit delivery is a wide or no-ball.
  inn.freeHit = cfg.freeHit && (!!o.noBall || (atDelivery.freeHit && o.wide !== undefined));

  const overDone = legal && inn.legalBalls % cfg.ballsPerOver === 0;
  if (overDone) { [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker]; inn.lastOverBowler = inn.currentBowler; inn.currentBowler = null; }

  const n = inn.legalBalls - (legal ? 1 : 0);
  const ev: MatchEvent = { seq: m.events.length, innings: m.current, over: Math.floor(n / cfg.ballsPerOver), ball: (n % cfg.ballsPerOver) + 1,
    outcome: o, atDelivery, scoreAfter: `${inn.runs}/${inn.wickets} (${oversString(inn.legalBalls, cfg.ballsPerOver)})`,
    ...(dismissed !== undefined ? { dismissed } : {}), ...(note ? { note } : {}) };
  m.events = [...m.events, deepFreeze(ev)];

  const allOut = inn.wickets >= cfg.playersPerSide - 1;
  const oversUp = inn.legalBalls >= cfg.oversPerInnings * cfg.ballsPerOver;
  const chased = m.target !== null && inn.runs >= m.target;
  if (allOut || oversUp || chased) {
    inn.complete = true;
    if (m.current === 0) { m.target = inn.runs + 1; m.innings.push(newInnings(cfg, 1)); m.current = 1; }
    else m.result = resultOf(m);
  }
  return m;
}

/** Rebuild a match from its configuration and event log (replays, verification, recovery). */
export function reconstruct(config: MatchConfig, events: readonly MatchEvent[]): MatchState {
  const m = newMatch(config);
  for (const e of events) applyBall(m, e.outcome as BallOutcome);
  return m;
}

function resultOf(m: MatchState): string {
  const [a, b] = m.innings as [InningsState, InningsState], cfg = m.config;
  const nameA = cfg.teams[a.battingTeam].name, nameB = cfg.teams[b.battingTeam].name;
  const wl = cfg.playersPerSide - 1 - b.wickets;
  if (b.runs > a.runs) return `${nameB} won by ${wl} wicket${wl === 1 ? '' : 's'}`;
  if (a.runs > b.runs) return `${nameA} won by ${a.runs - b.runs} run${a.runs - b.runs === 1 ? '' : 's'}`;
  return 'Match tied';   // Super Over (CMKB-12 App. F) not in the vertical slice yet
}
