# RN-003 — Bowling and Batting Controls: Evidence and Concepts (WP-06/07 part 1)

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (review 07) — the research basis for EXP-003 (bowling nets), EXP-004 (batting controls) and EXP-007 (integrated loop) |
| Governing principles | Gameplay First (D-019); review 06 (batting must reward judgement, anticipation, technique and execution — **not just clicking on time**); REQ-075/077 (no hidden manipulation; AI never cheats) |
| Class | Evidence = K2 (perception and motor science). Concepts = **K5 PROPOSAL**, to be validated by playtesting |
| Verification | V0 where only an abstract or summary was read (most of §1); full texts are pending |
| Canonical homes later | CMKB-02 Bowling, CMKB-03 Batting (controls sections), once the experiments confirm the concepts |
| Updated | 2026-12-01 |

---

## 1. What the evidence says about real batting (K2)

| # | Finding | Source · V | Design consequence (K5) |
|---|---|---|---|
| E1 | Batters watch the release, make a **predictive saccade to where they expect the ball to bounce**, wait for the bounce, then follow the ball for 100–200 ms after it | SRC-048 · V0 (abstract) | The two information moments are **release** and **bounce**. The camera and visuals must make both readable on low-end hardware |
| E2 | The **speed (short latency) of the first saccade** distinguished good from poor batters | SRC-048 · V0 | Skill = reading early. The game should reward early, correct commitment, not only late reaction |
| E3 | Elite batters used two predictive saccades — to the bounce point and to the bat–ball contact point. The predictive saccade came **earlier as skill increased** | SRC-049 · V0 (abstract) | Batting has two judgement checkpoints: **length (bounce)**, then **contact (where and when)**. Controls can mirror this |
| E4 | Highly skilled batters pick up **advance information from early cues** in the bowler's action, as well as the cues lesser players use | SRC-050 · V0 | Bowler animation should carry **honest, learnable cues** that correlate with delivery type. Reading them is a skill |
| E5 | Bowling hand and arm cues were particularly critical for anticipation | SRC-051 · V0 | Cue fidelity is concentrated in the hand and arm, which is cheap to animate clearly |
| E6 | Skilled batters anticipated better than less-skilled ones even with **no kinematic information**, by using context such as the situation and field | SRC-052 · V0 | Context (field setting, match state, bowler tendencies) is a legitimate anticipation source. It must be **visible** to both players |
| E7 | In baseball, the acceptable timing error at impact averaged about 9.4 ms (±6.3 ms) in time and 0.23 m in distance, and depends on the swing path | SRC-053 · V0 (abstract; **baseball**, transfer to cricket is a HYPOTHESIS) | A raw ~10 ms window is below one 60 Hz frame (16.7 ms) plus input and network jitter. The game **cannot** require real-world precision; it must turn timing error into graded contact quality |
| E8 | A hitting action takes roughly 200 ms, and the ball reaches the hitting point in under half a second | SRC-054 · V0 (secondary citation) | The player's **decision** must come before the swing. A late single button press cannot carry the whole skill |

**Synthesis:** real batting is mostly **prediction and commitment** (read release → judge length → choose foot and shot → time the contact), not just reaction. If the game copies only the last step, timing, batting becomes "click at the right moment", which review 06 rejects.

---

## 2. Batting control concepts (EXP-004) — compare, do not commit (review 07)

**No final control system is selected.** EXP-004 compares three concepts. The test: can the player **read, judge and respond** to a delivery, rather than execute a memorised input sequence? Real biomechanics is **not** turned directly into complicated controls.

| Concept | Description | Potential advantage | Potential concern |
|---|---|---|---|
| **A — Timing and direction** | Choose a direction, execute the shot | Accessible | May become repetitive |
| **B — Footwork, direction and timing** | Choose movement, shot direction and execution (the §2.1 three-phase model) | Greater tactical depth | Higher learning curve |
| **C — Context-assisted** | The player controls intent and timing; appropriate movement is assisted | Accessible with depth underneath | Assistance could reduce skill differentiation |

**Batting capability priorities (review 07):**

| Action | Priority |
|---|---|
| Leave the ball | Essential |
| Defensive shot (must feel satisfying, especially in Tests) | Essential |
| Grounded attacking shot | Essential |
| Lofted attacking shot | Essential |
| Directional placement | Essential |
| Front-foot and back-foot play | Essential concept; control method undecided |
| Shot power · advancing down the pitch · moving across the crease · late adjustments | Investigate |
| Unorthodox shots | Later development |

The three-phase model below is **concept B** in detail. Concepts A and C reuse the same physics chain with fewer or assisted inputs.


### 2.1 Concept B: three phases, mirroring E1–E3

| Phase | When (ball timeline) | Player input (keyboard + mouse; gamepad later) | What it decides (physics, not tables) |
|---|---|---|---|
| **1. Read** | Run-up → release | None required. Optional pre-ball intent: e.g. advance down the pitch, change guard | Nothing yet. The player gathers cues (E4–E6) |
| **2. Commit** | Release → around the bounce | **Footwork** (forward / back / stay / leave) + **shot family** (defend, drive, cut, pull/hook, sweep, flick, loft) + **aim direction** (mouse) | Body and bat position at contact; the swing plane; the leave decision |
| **3. Execute** | Around contact | **Timing** of the swing (button press, or release of a held button) ± a **power** modifier | Contact time error → where on the blade, face angle, bat speed |

**Outcome chain:** committed footwork and shot + timing error + delivery → the bat's position, path and speed at contact (WP-07 model) → bat–ball impulse (CMKB-08) → the ball's path → fielding, boundary and umpiring (Laws). **No outcome tables.** Edges, misses, bowled and LBW come from geometry.

### 2.2 Making judgement matter (review 06 test objectives)

| Capability | Mechanism (K5 PROPOSAL) | Measured in EXP-004 by |
|---|---|---|
| Defend reliably | A defensive shot has the widest timing tolerance and a low-energy contact. It fails mainly if the **footwork or line** is wrong, not the timing | Defensive success vs good-length deliveries, as skill improves |
| Leave | An explicit action. Correct leaves are free; misjudged ones can be bowled or LBW (Laws). A ball that would hit the stumps punishes a leave | Leave accuracy: the share of leaves of balls that would miss |
| Attack: rewarding but risky | Attacking shots have narrower tolerances; poor timing or line gives edges, mis-hits or catches **through the physics** | Run rate vs dismissal rate per shot family |
| Find a gap deliberately | Mouse aim sets the intended direction; the achieved direction = aim + timing error × face angle | Angular error vs aim; gap-hitting rate against a known field |
| Timing improves with practice | Graded contact quality (not pass/fail); deterministic, so practice converges | Learning curve over repeated sessions |
| Footwork responds to length | A wrong foot for the length shifts the contact point (e.g. driving a short ball → under-edge or top-edge) | Outcome quality by length × footwork choice |
| Power vs control | Holding a power modifier raises bat speed **and** narrows the tolerance **and** widens the swing arc (more edge risk) | Boundary rate vs dismissal rate with and without power |
| Playing spin | Turn and bounce change the contact point after the bounce; going down the pitch (phase 1) changes the length the batter meets | Success vs turning deliveries, by footwork |
| Playing pace | Less time between bounce and contact; earlier commitment needed | Success vs speed band |

### 2.3 Timing tolerance (K5 PROPOSAL, tuned in EXP-004)

- **The ~9.4 ms baseball figure (E7) is not a Cricket Mania parameter** (review 07). It is a cross-sport observation. Windows are found by experiment and playtest.
- A raw ~10 ms window is impossible with game input in any case. Instead: **contact quality q = f(|timing error| / tolerance)**, with the tolerance set **per shot family and power** (e.g. defend widest, power-lofted narrowest). Starting values come from playtests, not from the literature.
- **Hardware fairness (REQ-081):** input events are **timestamped** and judged against the simulation timeline, never against rendered frames. Higher fps or refresh rates must not widen the window. Input latency, 60 Hz vs high refresh, network latency and animation consistency are all measured in EXP-004/006.
- Timing is measured **against the ball's deterministic timeline**. The delivery is fixed at release (CMKB-08), so the client can judge contact locally and immediately, and the server re-simulates and confirms (EXP-006).
- Assists (a pitch-map marker, trajectory hints, a timing meter) change **information**, never the physics. They are allowed in practice and casual modes; whether they are allowed in ranked play is a Founder decision (REQ-078 spirit).

---

## 3. Bowling control concept (EXP-003)

### 3.1 Inputs map onto the CMKB-08 release state

| Player choice | Input | CMKB-08 parameter(s) |
|---|---|---|
| Crease position | Before the run-up: over/round the wicket, wide/close on the crease | crease_offset (within Law 21 return-crease limits) |
| Delivery type (intent) | A selection wheel or keys: stock, outswing, inswing, cutter, slower, yorker, bouncer. Spin: stock, the other way, top-spinner, arm ball, flight vs flat | seam_angle, seam_stability, spin_rate and spin_axis, speed |
| Target | A pitch-map marker (line and length) | elevation, azimuth (solved by the closed form — CMKB-08 option A — then simulated by option B) |
| Execution | A run-up rhythm + a **release-timing** input (or a hold-and-release meter) | Execution error → deviations in speed, elevation, azimuth and seam stability |

**Where variation comes from (fairness, REQ-077):** mainly **the human's execution error**, plus a **visible** bowler consistency attribute that bounds it. Any stochastic element is seeded at match start, applied by the server, and identical for replays (EXP-006). There are no hidden swings in difficulty.

### 3.2 Disguise and readability (E4, E5)

- Each delivery type has animation cues (wrist position, arm speed, grip at the load-up) whose **readability** is a property of the bowler (a skilled bowler's slower ball hides better). This is visible in the player profile, never secret.
- Animation **represents** the chosen release state. It is generated **from** it and never changes it (CMKB-08 boundary rule).
- Context cues (E6) — the field set, recent deliveries, the bowler's habits — are available to both sides.

### 3.3 The bowling loop (review 07)

| Stage | Player decision |
|---|---|
| Preparation | Bowling side and crease position |
| Intention | Delivery characteristics |
| Target | Intended line and length |
| Execution | Release accuracy and other relevant factors |
| Outcome | Ball behaviour emerges through physics |
| **Feedback** | Understand **why** the delivery succeeded or failed (e.g. a post-ball pitch map and trajectory trace) |
| **Adaptation** | Plan the next delivery from the batter's behaviour |

The player should be able to **construct an over**: several outswingers set up the batter to expect more, then the inswinger. That is cricket intelligence expressed through gameplay.

### 3.4 Bowling must be fun too (review 06; EXP-007 "is bowling equally enjoyable?")

Candidate sources of bowler agency, for EXP-003 to test:
- planning **sequences** (setting a batter up: away, away, then the inswinger);
- **field-and-line coherence** (bowling to the field);
- **reading the batter's** footwork tendencies;
- reverse swing that the bowling side **earns** by managing the ball's condition over time (CMKB-08 ball state; Law 41.3 limits).

---

## 4. Experiment designs

Built incrementally (G0 exit criteria v0.3 §4a): EXP-003A (straight pace, outswinger, off-break, slower ball) and EXP-004A (timing, direction, basic shots) come first. These milestones are internal checkpoints, not gates.


**EXP-003 Bowling nets (deliveries listed in the G0 exit proposal v0.2):**
- Facing: blinded trials. The player names the delivery type and reacts. Measure identification accuracy, by type and by information available (cues on/off, pitch marker on/off).
- Bowling: task trials (hit a target, set up a batter). Measure accuracy and the player's ratings of intuitiveness and enjoyment.

**EXP-004 Batting controls:**
- Fixed delivery sets (seeded) covering pace, swing, seam and spin, lengths and lines.
- Measures: each §2.2 capability; learning curves over sessions; a comparison of 2–3 control schemes (e.g. separate commit and timing inputs vs one combined gesture). Pick by playtest data.

Both are disposable harnesses (G0 exit proposal §4); they select no engine or runtime.

## 5. Open questions

| ID | Question |
|---|---|
| Q-C-01 | Should the shot family be chosen in phase 2, or inferred from aim plus footwork? (Fewer inputs vs explicit control) |
| Q-C-02 | Hold-and-release vs single-press timing for keyboard and mouse |
| Q-C-03 | How much bowler-side random execution error is acceptable in competitive play (if any) beyond the human's own input error? |
| Q-C-04 | Camera: behind the bowler vs the batter's perspective for readability on RH-1 (E1 needs release and bounce visible) |
| Q-C-05 | Full texts for SRC-048–054 (V0 → V1), and cricket-specific timing-tolerance data |

## 6. Sources

SRC-048 to SRC-054 (registered with this note). CMKB-08 (PR #6). G0 exit proposal v0.2 (PR #2).
