/**
 * Simulation parameters. Every value is tagged:
 *   SOURCED(SRC-nnn)  — taken from a registered source (still provisional until reviewed V2+)
 *   LAW               — Laws of Cricket dimension (CMKB-01/06)
 *   PROVISIONAL       — an assumption or tuning value; must stay configurable (CM-000O §7)
 * Nothing here is validated. Values come from the EXP-003A/004A experiments after review 10 fixes.
 */
export const BALL = {
  mass: 0.156,          // kg  SOURCED(SRC-011 uses 0.156 kg; Law 4 range, CMKB-06)
  radius: 0.036,        // m   PROVISIONAL (within the Law 4 circumference range)
  inertiaFactor: 0.4,   //     PROVISIONAL (solid sphere; real ball is layered)
} as const;

export const AIR = {
  rhoSeaLevel: 1.2,     // kg/m^3 standard air
  cd: 0.45,             // PROVISIONAL (gap G-08-01)
} as const;

export const GEOMETRY = {
  pitchLength: 20.12,           // LAW 6: 22 yards between the stumps
  pitchHalfWidth: 1.52,         // LAW 6
  bowlerStumpsX: -1.22,         // coordinate frame: bowler's popping crease at x = 0 (LAW 7: 1.22 m)
  batterStumpsX: 18.9,
  batterCreaseX: 17.68,
  stumpHalfWidth: 0.1143,       // LAW 8: 9 in wide
  stumpHeight: 0.711,           // LAW 8: 28 in
  returnCreaseHalfSpan: 1.32,   // LAW 7
} as const;

export interface PitchProfile { name: string; e: number; mu: number }
export const PITCHES: Record<string, PitchProfile> = {
  // PROVISIONAL: e 0.48 is the EXP-003A baseline; review 09 candidates 0.55/0.62 pending PT-01
  baseline: { name: 'Baseline', e: 0.48, mu: 0.32 },
};

export const SIM = {
  dt: 1 / 240,          // fixed step (CMKB-08 option B; EXP-001)
  substeps: 8,          // swept-collision sub-steps per step (review 10 PHY-007)
} as const;
