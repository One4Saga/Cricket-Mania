/**
 * Adjudication of one delivery: delivery + (optional) shot -> physical resolution -> match outcome.
 * Pure and deterministic. Fielding does not exist yet (M3), so runs use SIMPLIFIED scoring zones, labelled as such.
 */
import { BALL, GEOMETRY } from './params';
import { type Aero, type OutfieldProfile, OUTFIELD_DEFAULT, type Trajectory, simulateFree } from './ball';
import { type Contact, type Impact, type ShotInput, findContact, impact } from './bat';
import { type BallOutcome } from './match';
import { type Vec3 } from './vec';

export interface VenueGeometry { boundaryRadius: number; centre: [number, number] }
export const DEFAULT_VENUE: VenueGeometry = {
  boundaryRadius: 65,   // PROVISIONAL; within ICC 59.43-82.29 m (CMKB-07). Circular for M1; radial tables in M6
  centre: [(GEOMETRY.bowlerStumpsX + GEOMETRY.batterStumpsX) / 2, 0],
};
/** SIMPLIFIED scoring zones until fielders exist (M3): distance where the ball stops, from the striker's stumps. */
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
  const contact = shot ? findContact(delivery.samples, shot) : null;
  const imp = contact && shot ? impact(contact, shot) : null;
  if (!contact || !imp) {
    const kind: Kind = hitsStumps ? 'bowled' : shot ? 'missed' : 'left';
    const label = kind === 'bowled' ? (shot ? 'Bowled — beaten' : 'Bowled — left it') : kind === 'missed' ? 'Played and missed' : 'Left alone';
    return { kind, runs: 0, aerialChance: false, edge: 0, contact, impact: imp, after: null, label };
  }
  const [cx, cy] = venue.centre;
  const free = simulateFree({ p: contact.c, v: imp.v, w: [0, 0, 0] }, air, outfield,
    (p) => Math.hypot(p[0] - cx, p[1] - cy) >= venue.boundaryRadius);
  // played on: the deflected ball crosses the striker's stumps plane within the wicket
  for (let i = 1; i < free.samples.length; i++) {
    const a = free.samples[i - 1]!.p, b = free.samples[i]!.p;
    if (a[0] < GEOMETRY.batterStumpsX && b[0] >= GEOMETRY.batterStumpsX) {
      const f = (GEOMETRY.batterStumpsX - a[0]) / (b[0] - a[0]);
      const y = a[1] + f * (b[1] - a[1]), z = a[2] + f * (b[2] - a[2]);
      if (Math.abs(y) <= GEOMETRY.stumpHalfWidth + BALL.radius && z <= GEOMETRY.stumpHeight + BALL.radius)
        return { kind: 'played-on', runs: 0, aerialChance: false, edge: imp.edge, contact, impact: imp, after: free, label: 'Played on — bowled' };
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

/** Map a resolution onto the match engine's ball outcome. */
export function toBallOutcome(r: Resolution, bowlerId: number): BallOutcome {
  const o: BallOutcome = { batRuns: r.runs, bowlerId };
  if (r.kind === 'four') o.boundary = 4;
  if (r.kind === 'six') o.boundary = 6;
  if (r.kind === 'bowled' || r.kind === 'played-on') o.dismissal = { kind: 'bowled', who: 'striker' };
  return o;
}
