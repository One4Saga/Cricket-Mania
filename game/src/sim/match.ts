/**
 * Match engine — scoring, overs, innings and results as a pure state machine with an append-only, immutable event log
 * (the foundation for replays, scorecards and analytics: CM-000I, REQ-074).
 *
 * Every input is VALIDATED BEFORE ANY MUTATION (review 12 MCH-004); a rejected ball leaves the state unchanged.
 * Law references paraphrase the 2017 Code 4th Ed. (2026) (CMKB-01); "FPC" = ICC men's T20I/ODI playing conditions
 * (SRC-032/034). Simplifications are marked SIMPLIFIED.
 */

export const RULES_VERSION = 'CM-RULES-0.4';   // bump when adjudication or scoring semantics change
export const SIM_VERSION = 'CM-SIM-0.5';   // 0.3: fielder momentum, bowler follow-through start; 0.4: loft from the visible face (BAT-009), footwork chronology (BAT-006), late steering (BAT-007); 0.5: loft intent, hands driving through the line, set-back along the swing (M5 slice 4)

export interface MatchConfig {
  oversPerInnings: number;     // e.g. 2 for a quick match, 20 for T20
  playersPerSide: number;      // 11; innings ends at playersPerSide - 1 wickets (Laws 12-13)
  ballsPerOver: number;        // 6 (Law 17)
  maxOversPerBowler: number;   // format playing condition (CMKB-12)
  freeHit: boolean;            // FPC 21.18 (limited-overs internationals); false under the plain Laws
  teams: [TeamSheet, TeamSheet];
}
/** Stable identity (MCH-006): `id` is unique within the match and persists across matches (career, history). */
export interface PlayerRef { id: string; name: string }
export interface TeamSheet { name: string; players: PlayerRef[] }

export const DISMISSAL_KINDS = ['bowled', 'caught', 'lbw', 'stumped', 'hit wicket', 'run out', 'hit the ball twice', 'obstructing the field'] as const;
export type DismissalKind = typeof DISMISSAL_KINDS[number];
const KINDS: ReadonlySet<string> = new Set(DISMISSAL_KINDS);
/** Dismissals after which no runs completed on that delivery count (SIMPLIFIED reading of Law 18.12; run out keeps them). */
const NO_RUNS_COUNT: ReadonlySet<DismissalKind> = new Set(['bowled', 'caught', 'lbw', 'stumped', 'hit wicket', 'hit the ball twice']);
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
  /** `crossed` (run out only): the batters had crossed on the run in progress when the wicket was broken. */
  dismissal?: { kind: DismissalKind; who: 'striker' | 'nonStriker'; fielder?: string; crossed?: boolean };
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
  /** Physical record of the delivery for future replays (MCH-009): opaque to the match engine, frozen on entry. */
  readonly trace?: Readonly<Record<string, unknown>>;
}
export interface MatchState {
  readonly config: Readonly<MatchConfig>; readonly rulesVersion: string; readonly simVersion: string;
  innings: InningsState[]; current: number; target: number | null; events: readonly MatchEvent[]; result: string | null;
}

export class InvalidInput extends Error { constructor(msg: string) { super(msg); this.name = 'InvalidInput'; } }
const bad = (m: string): never => { throw new InvalidInput(m); };
const isCount = (n: unknown, max = 1e6) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= max;
const isInt = (n: unknown, lo: number, hi: number) => typeof n === 'number' && Number.isSafeInteger(n) && n >= lo && n <= hi;
const OUTCOME_KEYS = new Set(['batRuns', 'boundary', 'wide', 'noBall', 'byes', 'legByes', 'dismissal', 'bowlerId']);

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o as object)) deepFreeze(v); }
  return o;
}

/** Runtime validation (MCH-006): configs may arrive from saves, imports or the network, not only from typed code. */
export function validateConfig(c: MatchConfig): void {
  if (!c || typeof c !== 'object') bad('config must be an object');
  if (!isInt(c.oversPerInnings, 1, 500)) bad('oversPerInnings must be an integer 1-500');
  if (!isInt(c.playersPerSide, 2, 11)) bad('playersPerSide must be 2-11');
  if (!isInt(c.ballsPerOver, 1, 10)) bad('ballsPerOver must be an integer 1-10');
  if (!isInt(c.maxOversPerBowler, 1, 500)) bad('maxOversPerBowler must be an integer 1-500');
  if (typeof c.freeHit !== 'boolean') bad('freeHit must be a boolean');
  if (!Array.isArray(c.teams) || c.teams.length !== 2) bad('two teams required');
  const ids = new Set<string>();
  for (const t of c.teams) {
    if (!t || typeof t.name !== 'string' || !t.name) bad('team name required');
    if (!Array.isArray(t.players) || t.players.length !== c.playersPerSide) bad(`${t.name} needs exactly ${c.playersPerSide} players`);
    for (const p of t.players) {
      if (!p || typeof p.id !== 'string' || !p.id || typeof p.name !== 'string' || !p.name) bad('each player needs a non-empty id and name');
      if (ids.has(p.id)) bad(`duplicate player id ${p.id}`);
      ids.add(p.id);
    }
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
  if (!o || typeof o !== 'object') bad('outcome must be an object');
  for (const k of Object.keys(o)) if (!OUTCOME_KEYS.has(k)) bad(`unknown outcome field ${k}`);
  for (const [k, v] of [['batRuns', o.batRuns], ['byes', o.byes ?? 0], ['legByes', o.legByes ?? 0]] as const)
    if (!isCount(v, 100)) bad(`${k} must be a non-negative integer`);
  if (o.noBall !== undefined && typeof o.noBall !== 'boolean') bad('noBall must be a boolean');
  if (o.wide !== undefined && !isInt(o.wide, 1, 100)) bad('wide must be an integer >= 1 (includes the penalty)');
  if (o.wide !== undefined && o.noBall) bad('a delivery cannot be both a wide and a no-ball (Law 21.12: no-ball overrides wide)');
  if (o.wide !== undefined && (o.batRuns > 0 || (o.byes ?? 0) > 0 || (o.legByes ?? 0) > 0)) bad('all runs from a wide are wides (Law 22.7)');
  if (o.batRuns > 0 && ((o.byes ?? 0) > 0 || (o.legByes ?? 0) > 0)) bad('bat runs and byes/leg byes cannot both be scored');
  if ((o.byes ?? 0) > 0 && (o.legByes ?? 0) > 0) bad('byes and leg byes cannot both be scored');
  if (o.boundary !== undefined && ![4, 6].includes(o.boundary)) bad('boundary must be 4 or 6');
  if (o.boundary !== undefined && o.batRuns !== o.boundary) bad('boundary allowance must equal the credited bat runs (SIMPLIFIED)');
  if (o.boundary === undefined && o.batRuns > 7) bad('implausible runs completed');
  if (!isInt(o.bowlerId, 0, cfg.playersPerSide - 1)) bad('invalid bowler id');
  if (inn.currentBowler === null) { if (!eligibleBowlers(m).includes(o.bowlerId)) bad(`bowler ${o.bowlerId} not eligible for this over (Law 17.8 / quota)`); }
  else if (o.bowlerId !== inn.currentBowler) bad('bowler cannot change mid-over (SIMPLIFIED: no injury replacement)');
  if (o.dismissal) {
    if (typeof o.dismissal !== 'object') bad('dismissal must be an object');
    const k = o.dismissal.kind;
    if (!KINDS.has(k)) bad(`unknown dismissal kind ${String(k)}`);
    if (o.dismissal.fielder !== undefined && typeof o.dismissal.fielder !== 'string') bad('dismissal.fielder must be a string');
    for (const key of Object.keys(o.dismissal)) if (!['kind', 'who', 'fielder', 'crossed'].includes(key)) bad(`unknown dismissal field ${key}`);
    if (o.dismissal.crossed !== undefined && (typeof o.dismissal.crossed !== 'boolean' || k !== 'run out')) bad('crossed applies only to a run out, as a boolean');
    if (NO_RUNS_COUNT.has(k) && (o.batRuns > 0 || (o.byes ?? 0) > 0 || (o.legByes ?? 0) > 0)) bad(`no runs count when ${k} (Law 18.12)`);
    if (o.dismissal.who !== 'striker' && o.dismissal.who !== 'nonStriker') bad('dismissal.who must be striker or nonStriker');
    if (STRIKER_ONLY.has(k) && o.dismissal.who !== 'striker') bad(`${k} applies only to the striker`);
    if (o.noBall && !ALLOWED_ON_NO_BALL.has(k)) bad(`${k} is not possible from a no-ball (Law 21.17)`);
    if (o.wide !== undefined && !ALLOWED_ON_WIDE.has(k)) bad(`${k} is not possible from a wide (Law 22.9)`);
    if (inn.freeHit && cfg.freeHit && !ALLOWED_ON_NO_BALL.has(k)) bad(`${k} is not possible on a free hit, even if wide (FPC 21.18.2)`);
    if (o.boundary !== undefined && k === 'run out') bad('SIMPLIFIED: run out with a boundary allowance not modelled');
  }
}

/** Apply one delivery's adjudicated outcome. Validates first; a rejected ball leaves `m` unchanged. */
export function applyBall(m: MatchState, input: BallOutcome, trace?: Readonly<Record<string, unknown>>): MatchState {
  validateOutcome(m, input);
  let o = deepFreeze(structuredClone(input));
  const frozenTrace = trace === undefined ? undefined : deepFreeze(structuredClone(trace));            // immutable snapshot (MCH-005): later caller edits can't reach the log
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

  // Law 16.6.1: the match ends the moment the winning run is completed; a later run out on the same delivery is not
  // part of it (MCH-007). Completed runs always precede the dismissal in this outcome model.
  let note0: string | undefined;
  if (o.dismissal && m.target !== null && inn.runs >= m.target) {
    note0 = `${o.dismissal.kind} after the winning run disregarded (Law 16.6.1)`;
    const { dismissal: _d, ...rest } = o; o = deepFreeze(rest);
  }
  // Identity of the dismissed batter is fixed at delivery (MCH-003), BEFORE any change of ends.
  const dismissed = o.dismissal ? (o.dismissal.who === 'striker' ? atDelivery.striker : atDelivery.nonStriker) : undefined;

  // Runs actually run change ends (Law 18). SIMPLIFIED: boundaries don't; wides change ends on (wides - 1) odd.
  const ran = o.boundary ? 0 : (o.batRuns + byes + (o.wide !== undefined ? wides - 1 : 0));
  if (ran % 2 === 1) [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];

  let note: string | undefined = note0;
  if (dismissed !== undefined && o.dismissal) {
    inn.out[dismissed] = o.dismissal.kind; inn.wickets += 1;
    if (BOWLER_CREDIT.has(o.dismissal.kind)) inn.bowlerWickets[o.bowlerId]! += 1;
    note = `${cfg.teams[inn.battingTeam].players[dismissed]!.name} ${o.dismissal.kind}`;
    if (inn.wickets < cfg.playersPerSide - 1) {
      // Ends after a dismissal: positions after the completed runs (Laws 18.11/18.12.1). For a run out on a run in
      // progress the not-out batter returns to the wicket they left unless the batters had crossed — if they had,
      // both have changed ends once more. The incoming batter takes the dismissed batter's resulting end.
      if (o.dismissal.kind === 'run out' && o.dismissal.crossed) [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];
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
    ...(dismissed !== undefined ? { dismissed } : {}), ...(note ? { note } : {}), ...(frozenTrace ? { trace: frozenTrace } : {}) };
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

/** A saved match: what is needed to rebuild it, with the versions it was recorded under (MCH-008). */
export interface MatchRecord {
  readonly config: Readonly<MatchConfig>; readonly rulesVersion: string; readonly simVersion: string;
  readonly events: readonly MatchEvent[];
}
export const toRecord = (m: MatchState): MatchRecord => ({ config: m.config, rulesVersion: m.rulesVersion, simVersion: m.simVersion, events: m.events });

/** Rules versions whose recorded outcomes this engine scores identically. Add a version only with a test proving it. */
export const COMPATIBLE_RULES: ReadonlySet<string> = new Set([RULES_VERSION]);
export class IncompatibleRecord extends Error { constructor(msg: string) { super(msg); this.name = 'IncompatibleRecord'; } }

/**
 * Rebuild the score and match state from a record (scorecards, verification, recovery). This is SCORE reconstruction:
 * physical replay additionally needs each event's `trace` and the same simulation version (MCH-009).
 * Throws IncompatibleRecord if the record was made under rules this engine does not reproduce.
 */
export function reconstruct(rec: MatchRecord): MatchState & { physicsReplayable: boolean } {
  if (!COMPATIBLE_RULES.has(rec.rulesVersion)) throw new IncompatibleRecord(`recorded under ${rec.rulesVersion}; this engine is ${RULES_VERSION}`);
  const m = newMatch(rec.config as MatchConfig);
  for (const e of rec.events) applyBall(m, e.outcome as BallOutcome, e.trace);
  if (JSON.stringify(m.events.map(e => e.scoreAfter)) !== JSON.stringify(rec.events.map(e => e.scoreAfter)))
    throw new IncompatibleRecord('reconstructed scores differ from the record');
  return Object.assign(m, { physicsReplayable: rec.simVersion === SIM_VERSION && rec.events.every(e => e.trace !== undefined) });
}

function resultOf(m: MatchState): string {
  const [a, b] = m.innings as [InningsState, InningsState], cfg = m.config;
  const nameA = cfg.teams[a.battingTeam].name, nameB = cfg.teams[b.battingTeam].name;
  const wl = cfg.playersPerSide - 1 - b.wickets;
  if (b.runs > a.runs) return `${nameB} won by ${wl} wicket${wl === 1 ? '' : 's'}`;
  if (a.runs > b.runs) return `${nameA} won by ${a.runs - b.runs} run${a.runs - b.runs === 1 ? '' : 's'}`;
  return 'Match tied';   // Super Over (CMKB-12 App. F) not in the vertical slice yet
}
