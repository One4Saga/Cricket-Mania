# M2 — Bowling and batting: implementation notes

Status: **in development**, first playable on `dev/m2-bowling-batting` (stacked on PR #11). Values marked PROVISIONAL are for playtest tuning.

## What's playable
- **Bat mode:** the M1 flow plus animated bowlers. There are five bowlers per side with different roles: right-arm fast, left-arm fast-medium, right-arm medium, off-spin and leg-spin. Each has its own repertoire, run-up length, release side (over the wicket) and visible action cues. An umpire calls and signals no-balls, wides, wickets and boundaries.
- **Bowl mode:** you pick a delivery (1–4), aim at a pitch map with the mouse (length bands shown), run in with Space, and press as the front foot lands.
  - Pressing early or late moves the length and line. Pressing too late oversteps, which is a no-ball (Law 21.5.2).
  - You can change bowler with B at the start of an over (Law 17.8 and the quota still apply).
  - The computer batter faces each ball, and its reasoning is shown in the feedback line.

## Computer batter (`sim/batterAI.ts`) — no privileged information
1. **Reading the action:** `readAction()` can get the delivery type wrong. A wrong read stays within the right family, since pace versus spin is obvious. Repeated deliveries are read better.
2. **Seeing the ball:** `observe()` is the only access to the real ball. It gives noisy positions up to a cut-off time, and nothing after it.
3. **Predicting and choosing:** the batter commits at about 0.13 s after release. It fits its own flight model to what it saw, applies its belief about the delivery, and chooses a shot from cricket rules:
   - leave wide outside off;
   - drive full balls, loft overpitched ones when aggressive;
   - dig out yorkers, defend good length on the stumps;
   - sway from short balls rising above the stumps.

   The match situation shifts aggression: a high required rate or late-innings acceleration raises it, an early collapse lowers it.
4. **Executing:** the swing is planned on the batter's *predicted* flight, not the real one. It is limited by reaction time and subject to motor timing noise.
5. **Late adjustment:** the bat line and hands height keep following the ball until about 60 ms before the swing starts.

The physics then resolves the real ball, so misreads, mistiming and hurried shots come from the model rather than from dice. A test checks that `decide`, `refine` and `predict` never receive a `Trajectory`.

Profiles are pro, club and tailender. The batting order sets the profile. Difficulty comes from perception, reading, judgement and execution.

## Umpire calls (`sim/umpire.ts`)
- **No ball:** front-foot overstep (Law 21.5.2), and a full toss above waist height (Law 41.7.1).
- **Wide:** outside the ICC wide guideline, 17 in inside the return crease, about 0.888 m from middle stump (SRC-034 Appendix C, read from the diagram). Also a ball over head height after bouncing (T20I PC 22.1.3). A ball the batter hits is never a wide. A no-ball overrides a wide.
- **Not out:** bowled off a no-ball or on a free hit (Law 21.17; free-hit playing condition 21.18.2).

## Animation (`client/figure.ts`)
- An articulated placeholder rig with procedural poses: run-up, gather, delivery stride, release and follow-through, keyed to **simulation time**.
- The bowling hand is within 0.16 m of the simulated release point at t = 0. This is tested for each action family and arm.
- Batter: stance, front-foot stride and follow-through. The arms reach the hands position from the authoritative `batFrame`. Leaves lift the bat.
- Umpire signals and keeper crouch.
- Cues a batter can read: torso side-on versus chest-on, wrist flick (finger spin and wrist spin turn opposite ways), a cocked wrist for the slower ball with the same arm speed, run-up length, and arm side.

## Known limitations
- Shots: drive, lofted drive and defend only. Back-foot attacking shots (pull, cut) and sweeps are planned for M5. The AI defends short balls it doesn't sway from.
- Byes and leg byes are deferred, because there is no keeper take or running until M3.
- Wides use the guideline on both sides and ignore the striker's movement. Short-ball-per-over limits are not modelled.
- The bowling-mode player bowler has a fixed accuracy of 0.75. Bowler attributes and fatigue come in M5.
- **Draw calls:** the articulated figures raise the frame's draw calls from about 120 to about 190–210 in software rendering. Merging and instancing figure meshes is an M9 item. This must be checked on RH-1 (N150) before any performance claim.
- Frame-rate numbers seen so far come from headless software rendering and are not measurements.
