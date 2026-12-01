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

## Open
- **Footwork depth (BAT-001):** body position, balance, weight transfer and reach are still to come. So are shot-specific movements, a distinct controlled loft and power hit, and cross-bat strokes with their own contact geometry.
- **Still to build in M5:** a pull, cut and sweep shot set (with cross-bat contact geometry), bowling variations (seam/wrist, crease position), player attributes, a tactical AI captain, and balance.
