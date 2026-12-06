# M5 — Cricket depth: implementation notes

Status: **in development** on `dev/m5-cricket-depth`, stacked on PR #15 (M4). Not Founder-accepted.

## Slice 1: footwork (front foot / back foot)

- **Physical, not a modifier.** `ShotInput.foot` moves where the bat meets the ball (`BAT.contactX`): front foot 17.35 m, back foot 18.25 m (popping crease 17.68 m, stumps 18.9 m; PROVISIONAL geometry).
  - Going back gives a later look at the ball. Tests show the ideal swing starts later and contact happens more than 20 ms later, for both pace and spin.
  - Going forward meets the ball nearer the bounce.
  - The wrong choice is punished by the same contact physics, not by a penalty.
  - A missing `foot` means front foot, so pre-M5 records replay unchanged (tested).
- **Computer batter:** chooses its footwork from its own read of the length: back beyond 6.4 m for pace or 4.6 m for spin (PROVISIONAL). Weaker batters misjudge in-between lengths more often. It uses no privileged information.
- **Human:**
  - W or ↑ for the front foot, S or ↓ for the back foot, before the shot.
  - **Footwork assist** (on by default; in Settings) picks from the actual length when you don't. Like line assist, it's an assist and it's labelled as one.
  - The ball summary says which foot was used.
- **Animation interface:** `batterMotion(input, t)` returns:
  - the foot, the step positions and stride progress;
  - the follow-through;
  - the **authoritative bat frame**.

  The placeholder rig already follows it. VQP batting clips will be driven by the same interface. It never feeds back into outcomes.

## Slice 2: review 18 findings

- **First-slip deflection: root cause found.**
  - **Contact was correct.** With the diagnostic, a middled defence leaves the bat at 2–3 m/s back down the pitch and stops 1–2.5 m in front of the bat. Bat face, impulse, edge and coordinates all checked out.
  - **The fault was fielding.** The bowler started the play standing still at x = 2.5 m. First slip (an athlete-profile fielder, 14 m behind the bat) tied the bowler on predicted interception time, about 2.65 s against 2.70 s. Chaser hysteresis then kept the slip on the ball.
  - **Fix (physical, not a direction tweak):** fielders now carry momentum with a direction, and only the part of their velocity that points at a new target helps. The bowler starts the play 4 m past the crease, still moving forward at 3.5 m/s from the follow-through (PROVISIONAL). Over 192 defended test balls, the collector went from slip 90 / keeper 69 / bowler 29 to bowler 132 / keeper 54 / slip 2. A regression test checks that every defended ball stopping in front of the crease is the bowler's.
- **BAT-002, continuous bat:** with explicit footwork, the authoritative hands now travel with the step, from the stance (18.0 m) to the contact position (`handsXAt`). The contact test, the impact velocity (which now includes the step), the drawn bat and the body all use that same moving frame (`frameAt`). A test confirms the motion plan's bat equals the contact frame.
- **BAT-003, footwork timing:** `FOOTWORK` (step 160/120 ms, landing 40 ms before mid-swing) is labelled as implementation assumptions, not validated biomechanics. Shot-specific timings will follow batting research.
- **BAT-004, history:**
  - Records with no footwork keep the exact pre-M5 static geometry (tested).
  - Because fielding behaviour changed, `SIM_VERSION` is now CM-SIM-0.3. A CM-SIM-0.2 record still reconstructs its recorded scores but reports `physicsReplayable: false`, so it is never re-simulated under new physics (tested).
- **BAT-005, AI fairness:**
  - Before, a late look taken after the swing had started could move the swing's start time.
  - Now `refine()` may change timing only while the swing hasn't started, and never to before `max(first-read earliest, late look + visuomotor delay)`. After that point only the bat's line and height are steered.
  - A property test checks that the swing never starts before the first read allowed.
- **Why sixes were missing:** a perfectly timed loft reached only about 23 m/s at the bat tip, against the measured 28.4 ± 2.5 m/s for skilled male power hitting (SRC-065), so it carried about 53–66 m, just short. The loft swing is now calibrated to that measurement (T 0.19 → 0.154 s). Results:
  - tip speed 28.0–28.5 m/s;
  - launch speed 34.8–36.4 m/s, against the study's 33.5 m/s at slower incoming balls;
  - a well-timed loft carries about 73 m.

  There is no power bonus and no boundary rule. A test checks the tip speed stays inside the measured range and that sixes occur.

## Slice 3: review 19 findings (BAT-006, BAT-007, BAT-008, BAT-009, BAT-010) — CM-SIM-0.4

Old CM-SIM-0.3 records still reconstruct their scores, but they are no longer physics-replayable, because the loft, footwork and steering semantics changed.

- **BAT-009 — the face you see hits the ball** (K4, OBSERVED in simulation).
  - The defect: the lofted drive tilted the collision normal 24° upward, separately from the bat.
    - Measured on the CM-SIM-0.3 ideal loft: the visible face at contact was −15° and −11° (closed), yet the ball launched at +22° and +28°.
  - The fix: the impact uses the authoritative bat face `n0`.
    - A shot's `loftDeg` is now *where in the arc* the blade meets the ball. The swing pivots at the hands.
    - For a loft, the hands are `sweet·sin(loft)` behind the contact point and `sweet·(1 − cos loft)` lower, so the blade is past vertical with an open face.
    - For a defence, the hands are ahead, so the face is closed.
    - The ideal-timing search penalises meeting the ball at the wrong point in the arc. A pivoted blade crosses the ball's path twice; without the penalty the search found a −37° backswing crossing.
  - Measured at ideal timing, face → launch:
    - loft: 19–21° → 34–38°;
    - drive: 0° → 4–5°;
    - defence: −6° → −12° to −21°.
  - Timing now matters the way it does in cricket: early means the face is more open and the ball goes higher; late means the face is still closed and the ball goes into the ground (see the diagnostics).
- **BAT-006 — footwork chronology.**
  - The record carries `decidedAt`. The step cannot start before `decidedAt + FOOTWORK.initiate` (0.08 s, PROVISIONAL).
  - A late decision plants late; it never moves the batter in the past.
  - `footworkTimeline()` exposes decision → step start → plant → swing start → mid-swing.
  - Computer batter: `decidedAt` is its first read.
  - Player: `decidedAt` is the W/S key press. With the footwork assist, it is the time the computer batter would read the length. With neither, it is the swing press itself, so the step is late.
  - The batting HUD says when footwork was decided late.
- **BAT-007 — late steering only moves the bat forward in time.**
  - `refine()` no longer rewrites the plan's line and hands height. It adds `steer {t, yLine, handsZ}`, which blends in over `STEER_T` (0.06 s, PROVISIONAL) from the moment the batter could act on the late look. It is complete one visuomotor delay (0.12 s, PROVISIONAL) after the look.
  - Fixing this exposed a second defect. The last look was timed at `ts + 0.8·T − visuomotor`, which is after contact. That was hidden while corrections applied retroactively. The look is now `expected contact − visuomotor`, using the contact the batter's own prediction expects.
  - Effect on the computer batter (300 seeded balls, pro):
    - CM-SIM-0.3 (retroactive steering): bowled 3 of 300, missed 11.
    - First causal version (look after contact): bowled 54, missed 72.
    - Final: bowled 18, missed 12.
  - The remaining difference is what the old hidden look-ahead was worth. It is now governed by PROVISIONAL perception and motor parameters and is a balance question (below), not a defect.
- **BAT-008 / BAT-010 — diagnostic environment.**
  - `npm run diag` (game/diag, not part of `npm test`, about 3 min) writes `docs/development/diagnostics/outcomes-CM-SIM-0.4.md` and `.csv`.
  - It covers:
    - 14,208 controlled balls: shot × delivery × length × line × footwork × direction × timing error × line error;
    - 900 computer-batter balls by capability;
    - venue radius 59.43, 65 and 75 m;
    - pitch restitution candidates.
  - Rows record tip speed, bat speed at the contact point, effective mass, restitution, exit speed, launch angle and carry.
  - Observations (OBSERVED in simulation, K4/K5):
    - **Bat-to-ball speed is consistent with measurement.**
      - Lofted drive median exit speed is 34.0 m/s off pace and 32 m/s off the slower ball.
      - SRC-065 (VERIFIED) reports 33.5 ± 2.6 m/s launch, with 25.2 m/s incoming after the bounce and max tip speed 28.4 ± 2.5 m/s. Ours is 27.6 m/s, with 20.7 m/s at the contact point.
    - **Carry is slightly short.** Our flight model carries 33.5 m/s at most 73.8 m (at 40°). SRC-065 reports 80.7 ± 10.0 m, within one SD.
      - SRC-065 does not report launch angle, so drag and launch cannot be separated yet. No change made.
    - **Sixes are earned, perhaps too narrowly.**
      - At the 65 m boundary, the perfect loft gives 30% sixes; at 8 ms early, 10%; at 8 ms late or more, none.
      - Off spin and the slower ball: no sixes at any timing (exit speed about 30 m/s).
      - Whether real batters reach about 33 m/s against spin by their own power is not sourced. That is a HYPOTHESIS and needs research before any change.
    - **The computer batter never lofts** in the sampled situations (aggression > 0.6 is rarely reached), so it hits no sixes. That is a K5 tuning item.
    - **Angled lofts (aim ±40°) miss outright when about 8 ms early.** The swing plane is rigid, so a blade further through its arc has also moved off the line. Real hands track the line.
      - This goes to the shot-family work: each family gets its own swing plane and hand path.
    - **Not modelled:** spin imparted by the bat, bat flex, per-batter strength and bat mass, pitch roughness. The venue is a circle.

## Slice 4: six-hitting mechanics and situational aggression — CM-SIM-0.5 (D-025, D-026; RES-003)

Old 0.4 records reconstruct their scores but are not physics-replayable.

**Loft intent** (RES-003 §3.1):
- `ShotInput.loftDeg`: the face angle planned at contact, within each family's `loftRange`. Drive: −4 to 14°. Lofted drive: 14 to 34°.
- Players set it with **Q/E** (low 18°, medium 26°, high 32°), shown in the HUD. The computer batter chooses it from the situation.
- Timing then varies the loft *around* the intent instead of deciding it.

**Hands drive through the line** (RES-003 §3.2):
- `ShotFamily.handDrive`: hands translate toward the bowler during the swing, centred on contact. 0.40 m for the lofted drive, 0.25 m for the drive. The value is PROVISIONAL (no hand-speed source).
- The lofted drive is recalibrated to T 0.18 s.
- Bat-tip speed is about 26 m/s at contact, and exit speed about 34 m/s off a 22 m/s ball. Both are within 1 SD of SRC-065 (tip 28.4 ± 2.5; launch 33.5 ± 2.6 m/s off ~25 m/s).

**Set-back along the swing direction:**
- The loft set-back and the hand drive now follow the angled swing, not just the pitch.
- Before this fix an angled loft (aim ±25°) met the ball 7.6 cm off centre, beyond the 5.4 cm half-width, so it edged. Now it meets about 2 cm from centre. This was the main cause of the "angled lofts miss when slightly early" result in slice 3.

**Situational computer-batter aggression** (D-026). Same mechanics as players; public information only:
- final overs (≤ 18 balls) raise urgency;
- a deep tail with overs left lowers it;
- lofts become attractive with an empty deep in the chosen arc and are aimed at gaps between *deep* fielders;
- loft intent is high (32°) into an empty deep or at high aggression, and 24° otherwise;
- a skilled attacking batter goes over the top against spin on a good length.

**Diagnostics** (OBSERVED in simulation; `outcomes-CM-SIM-0.5.md`). Lofted drive at the family default intent, all deliveries:

| Timing | Six 0.4 → 0.5 | Four 0.4 → 0.5 | Missed/bowled 0.4 → 0.5 |
|---|---|---|---|
| −15 ms | 0 → 0% | 34 → 45% | 40 → 15% |
| −8 ms | 10 → 13% | 50 → 56% | 40 → 0.2% |
| 0 | 30 → 52% | 30 → 48% | 0.6 → 0% |
| +8 ms | 0 → 10% | 63 → 90% | 0 → 0% |
| +15 ms | 0 → 0% | 85 → 100% | 0 → 0% |

- With a chosen intent (unit test and RES-003 sweep), a loft against pace clears the rope from 8 ms early to 8 ms late.
- **Spin:** boundaries, but still no sixes. Exit about 32 m/s off a 15 m/s ball carries at most about 70 m at the best launch.
  - This is expected: the slog sweep and advancing down the pitch (shot families) are what make the ball hittable for six off spin. A power value would be wrong (D-025).
- **Computer batter:** 900 balls with real fields, 60/30/12 balls left and 0/4/8 down.
  - 120 lofts, 16 sixes and 37 lofts missed or bowled. Power hitting carries risk.
  - Lofts by balls left: 18 / 34 / 68. Fewest lofts (21) against the defensive field.
  - The pro scores 0.83 runs a ball, club 0.63, tailender 0.57.
  - **Open:** the tailender lofts nearly as often as the pro (39 vs 48). Batting styles and capabilities are the next AI step.

## Correctness fix (2026-12-06): the rendered world was a mirror image, and bowlers were bowling round the wicket

Found because the VIG-001 skinned batter, authored as a real right-hander, came out facing his own stumps.

**Two linked defects, both present since M1:**

1. **`coords.ts` mirrored the world.**
   - It assumed the simulation's +y (off side of a right-hander) was the *bowler's right*, and mapped it there with a mirror (determinant −1).
   - In fact, to a bowler facing a right-hander the off side is the *left* side of the field (Wikipedia, "Off side"). The simulation's own physics already followed that.
   - So the simulation frame (toward the batter, left, up) is right-handed. The mapping is now the rotation (x, y, z) → (y, z, x).
   - Every scene had been drawn as its mirror image, showing a left-hander's field. Hidden because the classic figures were tuned inside the mirror.
   - Changed with it:
     - the two hand-written three-to-sim conversions (batting line from the mouse; bowling target) now go through `fromThree`;
     - the A/D aim keys now project an off-side and a leg-side point through the active camera, so the left key always moves toward screen-left;
     - the classic bowler's trunk-rotation sign is corrected.
2. **"Over the wicket" was round the wicket.**
   - ICC playing conditions, Appendix A 9: a bowler is over the wicket when the wicket is on the same side as the bowling arm. A right-armer therefore releases on the off side of a right-hander.
   - The game released right-armers at −0.22 m (the leg side), so every bowler was bowling round the wicket, angling the ball across the right-hander.
   - Now right-armers release at +0.22 m and left-armers at −0.22 m.
   - This changes every delivery's angle (gameplay). The simulation version is unchanged because the release point is a client input to `bowl()`.

The release-synchronisation tests are updated and pass.

## Open
- **Footwork depth (BAT-001):** body position, balance, weight transfer and reach are still to come. So are shot-specific movements, a distinct controlled loft and power hit, and cross-bat strokes with their own contact geometry.
- **Still to build in M5:** a pull, cut and sweep shot set (with cross-bat contact geometry), bowling variations (seam/wrist, crease position), player attributes, a tactical AI captain, and balance.
