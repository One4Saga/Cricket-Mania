# M3 — Fielding and running: implementation notes

Status: **in development**, first playable on `dev/m3-fielding-running` (stacked on PR #12 → PR #11). Values marked PROVISIONAL are for playtest tuning, not measurements.

## The play after the bat (`sim/play.ts`)
After the ball passes the bat, whether struck or not, one deterministic, fixed-step simulation at 120 Hz runs the play. It records each event in time order:

> contact → pursuit → call / another / send back → catch / drop / collect / fumble / take → crossed → run completed → throw → ball at the wicket → wicket broken → run out / not out → boundary → winning run → dead

- **Interactive:** human running calls (R and X) are inputs at simulation times. They are logged in the ball's trace, so the same inputs reproduce the same play.
- **No privileged information:** fielders and batters judge from the current observed ball position and velocity, other players' positions and public traits. They use a simple predictor (projectile to landing, then a constant-deceleration roll). Nobody reads the simulated future. A fielder's read of the path starts out wrong and converges with **anticipation**.
- **Physical execution, not dice:**
  - Catching, gathering and taking compare a hand-placement error with the hands' capture radius. The error scales with the fielder's hands trait, ball speed, how far they're stretching and whether they're on the move.
  - Throws have speed and lateral error per 30 m. A receiver at the stumps takes throws within reach; a direct hit needs the error inside the stumps' width; anything else runs on as an overthrow.
- **Running:** each batter has speed, acceleration, risk appetite and judgement. They make their ground when the grounded bat is behind the popping crease (Law 30.1; the bat reach is modelled as 0.9 m). Turns cost 0.35 s.
  - Calls compare the observed time for the field to get the ball back with each batter's own time to make their ground, against a risk threshold.
  - Batters send each other back before crossing if the margin collapses.
- **Field placement (`sim/field.ts`):** named positions are polar placements around the striker, mirrored for a left-hander. There are four presets (standard, attacking, defensive, spin), but any nine positions can be composed. The keeper stands up to spinners and back to pace.
  - **Bowl mode:** you choose the field with G.
  - **Bat mode:** the computer captain chooses: spin field for spinners, attacking early in longer games, defensive late in longer games.
- **Fielder traits:** reaction, acceleration, top speed, reach, hands, gather time, throw speed and error, and anticipation. Profiles are keeper, athlete, regular and bowler.

## Laws applied (2017 Code 4th Ed., SRC-008, paraphrased)
- **Runs:** completed runs count. On a dead ball other than a wicket, the run in progress counts if the batters had crossed (18.9). For a run out, runs completed before the break count (18.8.2). For a catch, no runs count.
- **Ends:** after caught or bowled, the not-out batter returns to their original end (18.11). After a run out, the not-out batter returns to the wicket they left unless the batters had crossed (18.12.1). The match engine now applies this from the `crossed` flag.
- **Boundary allowance (19.8):** if runs completed plus a crossed run in progress exceed the allowance, those runs are scored instead. A six requires the ball to clear the rope without touching the ground after the bat.
- **Winning run (16.6.1):** the play stops the moment the winning run is completed.
- **Byes and wides:** runs from an unstruck ball are byes (23). Runs from a wide are all wides (22.7). Caught off a no-ball or on a free hit is not out; run out still applies.

## Review findings progressed
- **PHY-012 boundary (corrected after review 14):** a boundary is scored when the ball touches the rope or the ground beyond it (Law 19), not when an airborne ball passes over the rope's ground line. A grounded ball scores when its edge reaches the rope. A ball carried over in the air is followed until it lands beyond; that landing is the boundary event, and it's a six if the ball didn't touch the ground after the bat. Fielders stay inside the rope. The rope is still a circle; per-venue shapes are M6.
- **Gameplay finding:** the current shot set can't clear the rope. The lofted drive's 24° launch at about 30 m/s lands short, so sixes are impossible today. Power hitting is an M5 item. The Law 19 test therefore constructs a 40 m/s, 32° hit.
- **PHY-013 broken wicket:** a ball rolling onto the stumps slower than 1.2 m/s (PROVISIONAL) leaves the bails on (Law 29.1). This is a simplified rule.
- **MCH-007 match-ending chronology:** done for running, boundaries and run outs within the play. The second-innings flow lands in M4.

## AI batter changes in M3 (`sim/batterAI.ts`)
- **Gaps:** shot direction is chosen to be far from visible fielders. Ring fielders weigh more than boundary riders.
- **Last look before contact:** the batter keeps steering the bat until about 120 ms before the expected contact (visuomotor delay), not until the swing starts. With enough flight seen, it fits the sideways curvature and turns it into an effective swing coefficient, so it sees swing in the air. Timing can be modulated by up to about 30 ms for the best players.
- **Measured** (scratch analysis on 120 good-length deliveries to a professional, not a committed test): bat-line error went from ±30 cm to ±3 cm (10th–90th percentile). Remaining dismissals are mostly leaves of balls that swing back in. That is deception, not dice.

## Tuning change
- The outfield roll drag `rollA1` went from 0.03 to 0.018 (still PROVISIONAL, gap G-08-03). Firm drives now roll 45–70 m, so gaps and boundary riders matter.

## Performance (monitored now, not deferred to M9)
- The overlay now shows frame time, draw calls, triangles, **simulation cost** (play and judgement), **animation cost** (posing) and **JS heap** (Chromium only).
- **Instanced fielders:** nine fielders render with about 7 instanced draws. Headless software rendering showed about 105–160 draws per frame with the full field, against 190–210 in M2 without fielders. Software rendering only; not a hardware measurement.
- A whole play costs about 20–40 ms of CPU in Node for 6–12 s of simulated play, roughly 3–4 ms per simulated second. On the N150 this must be measured on RH-1.

## Known limitations
- No diving, sliding, relays or boundary-rope catches with a step outside the rope. Fielders don't back up throws.
- Overthrow runs are just further runs. The fielding side's own wicket breaks don't require a stump to be removed for a second attempt (Law 29.2).
- Leg byes, stumpings and short runs are not modelled.
- Batters run in straight lanes. There's no running-in-front-of-the-wicket or obstructing-the-field logic.
- The modes still play one innings each. The full match flow (both innings, result, scorecard) is M4.
