/**
 * Adjudication of one delivery: delivery + (optional) shot -> physical resolution -> match outcome.
 * Pure and deterministic. Fielding does not exist yet (M3), so runs use SIMPLIFIED scoring zones, labelled as such.
 */
import { BALL, GEOMETRY } from './params';
import { type Aero, type OutfieldProfile, OUTFIELD_DEFAULT, type Trajectory, simulateFree } from './ball';
import { type Contact, type Impact, type ShotInput, findContact, impact } from './bat';
import { type BallOutcome } from './match';
import { type PlayResult } from './play';
import { type Vec3 } from './vec';

export interface VenueGeometry { boundaryRadius: number; centre: [number, number] }
export const DEFAULT_VENUE: VenueGeometry = {
  boundaryRadius: 65,   // PROVISIONAL; within ICC 59.43-82.29 m (CMKB-07). Circular for M1; radial tables in M6
  centre: [(GEOMETRY.bowlerStumpsX + GEOMETRY.batterStumpsX) / 2, 0],
};
export const BAILS = { dislodgeSpeed: 1.2 } as const;   // m/s — PROVISIONAL
/** SIMPLIFIED scoring zones (M1/M2 only; M3 scores through the fielding play, see play.ts): distance where the ball stops, from the striker's stumps. */
export const SCORING_ZONES = { dotWithin: 22, singleWithin: 42 } as const;   // PROVISIONAL

export type Kind = 'left' | 'missed' | 'bowled' | 'played-on' | 'six' | 'four' | 'runs';
export interface Resolution {
  kind: Kind; runs: number; aerialChance: boolean; edge: number;
  contact: Contact | null; impact: Impact | null;
  after: { samples: { t: number; p: Vec3 }[]; firstLand?: Vec3; end: Vec3 } | null;
  label: string;
}

export function resolveBall(delivery: Trajectory, shot: ShotInput | null, venue = DEFAULT_VENUE,
  air: Aero = { cs: 0, cl: 0, rho: 1.2 }, outfield: OutfieldProfile = OUTFIELD_DEFAULT): Resolution {
  const hitsStumps = !!delivery.events.atStumps?.hits;
  // Chronological resolution (PHY-011): a ball that reaches the stumps ends the contact search there.
  const contact = shot ? findContact(delivery.samples, shot, terminalTime(delivery)) : null;
  const imp = contact && shot ? impact(contact, shot) : null;
  if (!contact || !imp) {
    const kind: Kind = hitsStumps ? 'bowled' : shot ? 'missed' : 'left';
    const label = kind === 'bowled' ? (shot ? 'Bowled — beaten' : 'Bowled — left it') : kind === 'missed' ? 'Played and missed' : 'Left alone';
    return { kind, runs: 0, aerialChance: false, edge: 0, contact, impact: imp, after: null, label };
  }
  const [cx, cy] = venue.centre;
  // PHY-012 (M1 PLACEHOLDER, replace in M3): the boundary is a circle and the ball is tested by its centre at 240 Hz
  // samples. A "six" means no ground contact before the first sample beyond the radius; the exact rope crossing,
  // carry over the rope at height, and fielder interaction are not modelled.
  const free = simulateFree({ p: contact.c, v: imp.v, w: [0, 0, 0] }, air, outfield,
    (p) => Math.hypot(p[0] - cx, p[1] - cy) >= venue.boundaryRadius);
  // PHY-013 (M1 PLACEHOLDER): stump contact is treated as the wicket being put down. Bail dislodgement and whether
  // the wicket is legally broken (Law 29) are not modelled; required before complete-match acceptance.
  // played on: the deflected ball crosses the striker's stumps plane within the wicket
  for (let i = 1; i < free.samples.length; i++) {
    const a = free.samples[i - 1]!.p, b = free.samples[i]!.p;
    if (a[0] < GEOMETRY.batterStumpsX && b[0] >= GEOMETRY.batterStumpsX) {
      const f = (GEOMETRY.batterStumpsX - a[0]) / (b[0] - a[0]);
      const y = a[1] + f * (b[1] - a[1]), z = a[2] + f * (b[2] - a[2]);
      if (Math.abs(y) <= GEOMETRY.stumpHalfWidth + BALL.radius && z <= GEOMETRY.stumpHeight + BALL.radius) {
        // PHY-013: the wicket is put down only if a bail is dislodged (Law 29.1). SIMPLIFIED: a ball arriving slower
        // than BAILS.dislodgeSpeed leaves the bails on. PROVISIONAL threshold.
        const dt = free.samples[i]!.t - free.samples[i - 1]!.t || 1 / 240;
        const speed = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / dt;
        if (speed >= BAILS.dislodgeSpeed)
          return { kind: 'played-on', runs: 0, aerialChance: false, edge: imp.edge, contact, impact: imp, after: free, label: 'Played on — bowled' };
        return { kind: 'runs', runs: 0, aerialChance: false, edge: imp.edge, contact, impact: imp, after: free, label: 'Onto the stumps — the bails stayed on' };
      }
      break;
    }
  }
  const carry = free.firstLand ? Math.hypot(free.firstLand[0] - GEOMETRY.batterStumpsX, free.firstLand[1]) : 0;
  const aerialChance = !!free.firstLand && free.maxZairborne > 2.0 && carry > 8 && carry < venue.boundaryRadius;
  if (free.stoppedBy === 'predicate') {
    const six = !free.firstLand;
    return { kind: six ? 'six' : 'four', runs: six ? 6 : 4, aerialChance: false, edge: imp.edge, contact, impact: imp, after: free, label: six ? 'SIX' : 'FOUR' };
  }
  const d = Math.hypot(free.end[0] - GEOMETRY.batterStumpsX, free.end[1]);
  const runs = d < SCORING_ZONES.dotWithin ? 0 : d < SCORING_ZONES.singleWithin ? 1 : 2;
  const label = (imp.edge > 0.25 ? 'Edged — ' : '') + (runs === 0 ? 'No run' : runs === 1 ? '1 run' : '2 runs') + (aerialChance ? ' (in the air — catch chance)' : '');
  return { kind: 'runs', runs, aerialChance, edge: imp.edge, contact, impact: imp, after: free, label };
}

/** First terminal event of the unplayed delivery: the ball reaching the wicket it would hit. */
export function terminalTime(delivery: Trajectory): number {
  const s = delivery.events.atStumps;
  return s?.hits ? s.t : Infinity;
}

/**
 * Map a resolution and the umpire's call onto the match engine's ball outcome.
 * A dismissal the Laws do not allow on this delivery (no-ball: Law 21.17; free hit: FPC 21.18.2) is NOT OUT.
 * SIMPLIFIED: runs off a wide/no-ball without contact (byes) need a keeper and fielders (M3); none are scored.
 */
export function toBallOutcome(r: Resolution, bowlerId: number, call: { noBall: boolean; wide: boolean } = { noBall: false, wide: false },
  freeHit = false): { outcome: BallOutcome; note?: string } {
  if (call.wide) return { outcome: { batRuns: 0, wide: 1, bowlerId } };
  const o: BallOutcome = { batRuns: r.runs, bowlerId };
  let note: string | undefined;
  if (call.noBall) o.noBall = true;
  if (r.kind === 'four') o.boundary = 4;
  if (r.kind === 'six') o.boundary = 6;
  if (r.kind === 'bowled' || r.kind === 'played-on') {
    if (call.noBall) note = 'bowled off a no-ball — not out (Law 21.17)';
    else if (freeHit) note = 'bowled on a free hit — not out';
    else o.dismissal = { kind: 'bowled', who: 'striker' };
  }
  return note ? { outcome: o, note } : { outcome: o };
}

/**
 * Map a delivery's physical resolution, the fielding play and the umpire's call onto the match engine's outcome (M3).
 * - Not struck: runs are byes (Law 23), or wides if the ball was a wide (Law 22.7). Leg byes are not modelled.
 * - Caught off a no-ball or on a free hit is not out (Law 21.17; free-hit playing condition); run out still applies.
 */
export function outcomeFromPlay(r: Resolution, play: PlayResult | null, bowlerId: number,
  call: { noBall: boolean; wide: boolean }, freeHit: boolean): { outcome: BallOutcome; note?: string } {
  if (r.kind === 'bowled' || r.kind === 'played-on' || !play) return toBallOutcome(r, bowlerId, call, freeHit);
  let note: string | undefined;
  const o: BallOutcome = { batRuns: 0, bowlerId };
  const struck = play.contact;
  if (call.wide) o.wide = 1 + play.runs;
  else if (struck) { o.batRuns = play.runs; if (play.boundary) o.boundary = play.boundary; }
  else if (play.runs > 0) o.byes = play.runs;
  if (call.noBall) o.noBall = true;
  const d = play.dismissal;
  if (d?.kind === 'caught') {
    if (call.noBall) note = 'caught off a no-ball — not out (Law 21.17)';
    else if (freeHit) note = 'caught on a free hit — not out';
    else { o.dismissal = { kind: 'caught', who: 'striker', fielder: d.fielder }; o.batRuns = 0; delete o.boundary; }
  } else if (d?.kind === 'run out') {
    o.dismissal = { kind: 'run out', who: d.who, fielder: d.fielder, crossed: d.crossed };
  }
  return note ? { outcome: o, note } : { outcome: o };
}
