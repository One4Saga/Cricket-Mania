# RES-002 — Batting perception, anticipation and correction timing (D-025 item 1)

| Field | Value |
|---|---|
| Status | First pass, 2026-12-01. Not comprehensive. |
| Purpose | Ground the computer batter's perception parameters before balance tuning (RISK-020) |
| Categories | K1 / K2 for findings; K4 / K5 for the model proposal |

## Findings

1. **Reaction during batting is about 200 ms, for professionals too** (VERIFIED, SRC-066).
   - High-speed film of international batters on a pitch prepared for unpredictable movement showed reaction times of about 200 ms, similar to laboratory values.
   - Professionals took about as long as casual players to pick up ball-flight information from film.
   - Expertise is therefore not a faster reaction.
2. **Expert eye movements are predictive** (VERIFIED, SRC-067).
   - Batters track the ball briefly after release, then make a predictive saccade to where they expect it to bounce.
   - After the bounce they follow the ball for about 100–200 ms. They do not watch it continuously.
   - A short latency of the first saccade distinguished the good batters from the poor ones.
   - The study reports that the batter must judge the ball's vertical position to about ±3 cm and its arrival time to about ±3 ms.
     - These are real-world tolerances (K1), not game requirements: see D-025 item 6.
   - Sample: three batters. Treat the skill comparison as indicative only.
3. **Skilled batters anticipate from the bowler's action before release** (VERIFIED, SRC-068, SRC-069).
   - Skilled adult batters predict delivery type and length from pre-release movement patterns of both pace and spin bowlers better than lesser-skilled batters.
   - Bowling hand and arm cues were particularly critical.
4. **Skilled batters integrate context throughout the run-up** (VERIFIED, SRC-070).
   - In a video occlusion study, skilled batters anticipated more accurately at every occlusion point: pre-run, mid-run, pre-release and post-release.
   - Kinematic cues mattered most just before release.
   - Contextual information was used throughout, mostly by the skilled group.

## Gaps (open)

- No source yet for:
  - footwork-initiation latency in cricket;
  - visuomotor correction latency during the downswing (the late-steering delay);
  - novice-versus-expert values for those two.
- The 200 ms figure (SRC-066) is a reaction to unexpected deviation, not necessarily the delay for a correction already being prepared.

## Comparison with the current model (CM-SIM-0.4)

| Parameter | Now | Evidence |
|---|---|---|
| `AI.visuomotor` (last look → steering complete) | 0.12 s | About 200 ms for reaction to unexpected movement (SRC-066): **the current value is probably too short** |
| `AI.decisionTime` (first read after release, same for all skill levels) | 0.13 s | Skill should change when and how well the ball is read (SRC-067), not reaction speed |
| `readAction` (pre-release recognition of delivery type) | Probability rises with skill and repetition | Consistent with SRC-068 and SRC-069; at present it informs type only, not length |
| Context (situation, previous balls) | Aggression and memory of recent deliveries | Consistent with SRC-070 in principle |

## Model proposal (K4/K5 PROPOSAL; not implemented)

Make the computer batter better at *reading* cricket, not faster at reacting, and never give it information it could not have.

1. **One reaction delay for everyone.** Set `visuomotor` to about 0.20 s (SRC-066). Keep it provisional until the gap above is closed.
2. **Skill-dependent anticipation.**
   - Before release, a batter forms a length/line expectation from the action (SRC-068/069), the bowler's recent deliveries and the situation (SRC-070).
   - The accuracy of that expectation rises with skill.
   - The bowler's action is the only source, so it can be wrong. Disguise in the bowler's action becomes a real weapon, which is why authentic bowling biomechanics matter to gameplay.
3. **Skill-dependent first read.** Better batters get an earlier and less noisy post-release length read (SRC-067). The value is a PROVISIONAL assumption.
4. **Commitment staging.**
   - Expectation (pre-release) leads to footwork initiation (BAT-006, from the expectation or the first read).
   - Then come shot commitment, then the swing, then late corrections (BAT-007).
   - A batter who committed early on a wrong expectation pays for it.
5. **Validation:** `npm run diag` distributions per profile, then human playtesting (D-025), before any value is called balanced.
