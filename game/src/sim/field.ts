/**
 * Field placement and fielder characteristics (M3). Not tied to one field: positions are named polar placements
 * relative to the striker's stumps, mirrored for a left-handed batter, and any set can be composed into a field.
 * Distances/angles are conventional approximations for gameplay — PROVISIONAL (not sourced measurements).
 *
 * Angle: 0° = straight back past the bowler; +ve toward the OFF side of a right-handed batter; ±180° = behind the striker.
 */
import { GEOMETRY as G } from './params';
import { type Vec3 } from './vec';

export type PositionName =
  | 'slip1' | 'slip2' | 'slip3' | 'gully' | 'silly point' | 'short leg' | 'leg slip' | 'short cover'
  | 'point' | 'cover point' | 'cover' | 'extra cover' | 'mid-off' | 'mid-on' | 'mid-wicket' | 'square leg' | 'fine leg'
  | 'third man' | 'deep point' | 'deep cover' | 'long-off' | 'long-on' | 'deep mid-wicket' | 'deep square leg' | 'deep fine leg';

export const POSITIONS: Record<PositionName, { angle: number; dist: number; ring: 'close' | 'inner' | 'deep' }> = {
  'slip1': { angle: 168, dist: 14, ring: 'close' }, 'slip2': { angle: 162, dist: 14.5, ring: 'close' }, 'slip3': { angle: 156, dist: 15, ring: 'close' },
  'gully': { angle: 132, dist: 15, ring: 'close' }, 'silly point': { angle: 85, dist: 5, ring: 'close' }, 'short leg': { angle: -95, dist: 5, ring: 'close' },
  'leg slip': { angle: -165, dist: 13, ring: 'close' }, 'short cover': { angle: 55, dist: 14, ring: 'close' },
  'point': { angle: 95, dist: 24, ring: 'inner' }, 'cover point': { angle: 75, dist: 25, ring: 'inner' }, 'cover': { angle: 58, dist: 27, ring: 'inner' },
  'extra cover': { angle: 42, dist: 28, ring: 'inner' }, 'mid-off': { angle: 14, dist: 27, ring: 'inner' }, 'mid-on': { angle: -14, dist: 27, ring: 'inner' },
  'mid-wicket': { angle: -50, dist: 26, ring: 'inner' }, 'square leg': { angle: -95, dist: 24, ring: 'inner' }, 'fine leg': { angle: -150, dist: 26, ring: 'inner' },
  'third man': { angle: 150, dist: 60, ring: 'deep' }, 'deep point': { angle: 95, dist: 60, ring: 'deep' }, 'deep cover': { angle: 55, dist: 61, ring: 'deep' },
  'long-off': { angle: 12, dist: 61, ring: 'deep' }, 'long-on': { angle: -12, dist: 61, ring: 'deep' }, 'deep mid-wicket': { angle: -50, dist: 60, ring: 'deep' },
  'deep square leg': { angle: -95, dist: 60, ring: 'deep' }, 'deep fine leg': { angle: -155, dist: 60, ring: 'deep' },
};

/** Nine fielders besides the bowler and the wicketkeeper. */
export const FIELD_PRESETS: Record<string, { label: string; positions: PositionName[]; keeperUp?: boolean }> = {
  standard: { label: 'Standard', positions: ['slip1', 'point', 'cover', 'mid-off', 'mid-on', 'mid-wicket', 'deep square leg', 'fine leg', 'third man'] },
  attacking: { label: 'Attacking (pace)', positions: ['slip1', 'slip2', 'slip3', 'gully', 'point', 'cover', 'mid-off', 'mid-on', 'fine leg'] },
  defensive: { label: 'Defensive (boundary riders)', positions: ['point', 'deep cover', 'long-off', 'long-on', 'deep mid-wicket', 'deep square leg', 'fine leg', 'third man', 'cover'] },
  spin: { label: 'Spin', positions: ['slip1', 'short leg', 'point', 'cover', 'mid-off', 'mid-on', 'mid-wicket', 'deep mid-wicket', 'deep square leg'], keeperUp: true },
};

/** Physical characteristics. They shape movement and execution; no hidden success probability (review M3 §3). */
export interface FielderTraits {
  reaction: number;      // s before moving after contact
  accel: number;         // m/s^2
  topSpeed: number;      // m/s
  reach: number;         // m from body centre the hands can reach while moving (no dive in M3)
  hands: number;         // m — standard deviation of hand placement error at a 20 m/s ball (catching / gathering)
  gather: number;        // s to collect a ground ball and be ready to throw
  throwSpeed: number;    // m/s flat-throw speed
  throwError: number;    // m lateral error per 30 m of throw
  anticipation: number;  // 0..1 — how quickly the read of the ball's path converges
}
export const TRAITS = {
  keeper:  { reaction: 0.10, accel: 5.0, topSpeed: 6.0, reach: 1.2, hands: 0.035, gather: 0.25, throwSpeed: 24, throwError: 0.55, anticipation: 0.85 },
  athlete: { reaction: 0.16, accel: 6.0, topSpeed: 8.2, reach: 1.0, hands: 0.05, gather: 0.35, throwSpeed: 31, throwError: 0.45, anticipation: 0.8 },
  regular: { reaction: 0.20, accel: 5.0, topSpeed: 7.4, reach: 0.95, hands: 0.07, gather: 0.45, throwSpeed: 27, throwError: 0.6, anticipation: 0.65 },
  bowlerT: { reaction: 0.22, accel: 4.6, topSpeed: 7.0, reach: 0.9, hands: 0.08, gather: 0.5, throwSpeed: 25, throwError: 0.75, anticipation: 0.55 },
} as const satisfies Record<string, FielderTraits>;

export interface Fielder { player: number; role: 'keeper' | 'bowler' | PositionName; home: Vec3; traits: FielderTraits;
  /** Velocity when the play starts (m/s): the bowler is still moving in the follow-through. Absent = standing. */
  startVel?: Vec3 }

/** Ground position of a named placement for a batter of the given hand. */
export function placement(name: PositionName, batterHand: 'R' | 'L' = 'R'): Vec3 {
  const p = POSITIONS[name], a = p.angle * Math.PI / 180 * (batterHand === 'R' ? 1 : -1);
  return [G.batterStumpsX - p.dist * Math.cos(a), p.dist * Math.sin(a), 0];
}

/** Build the fielding side: bowler, keeper and nine placed fielders (players assigned in order, skipping both). */
export function layoutField(preset: keyof typeof FIELD_PRESETS | { positions: PositionName[]; keeperUp?: boolean }, bowler: number, keeper: number,
  traitsOf: (player: number) => FielderTraits, opts: { batterHand?: 'R' | 'L'; pace?: boolean } = {}): Fielder[] {
  const f = typeof preset === 'string' ? FIELD_PRESETS[preset]! : preset;
  if (f.positions.length !== 9) throw new Error('a field places nine fielders');
  const up = f.keeperUp ?? !(opts.pace ?? true);
  const out: Fielder[] = [
    { player: keeper, role: 'keeper', home: [G.batterStumpsX + (up ? 0.9 : 13), opts.batterHand === 'L' ? -0.4 : 0.4, 0], traits: TRAITS.keeper },
    // Where the bowler is when the play starts (bat contact, ~0.5 s after release): still in the follow-through,
    // a few metres past the popping crease and off to the side of the pitch. Was 2.5 m, which left a slowly-defended
    // ball nearer to a slip 14 m behind the bat than to the bowler (M5 diagnosis). 4.0 m is PROVISIONAL, consistent
    // with VQP-001's run-off (≈2.7 m past the crease at +0.5 s, still moving forward).
    { player: bowler, role: 'bowler', home: [4.0, -1.0, 0], traits: traitsOf(bowler), startVel: [3.5, 0, 0] },   // PROVISIONAL follow-through speed
  ];
  let i = 0;
  for (const pos of f.positions) {
    while (i === bowler || i === keeper) i++;
    out.push({ player: i, role: pos, home: placement(pos, opts.batterHand), traits: traitsOf(i) });
    i++;
  }
  return out;
}
