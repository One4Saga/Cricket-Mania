# BMR-002 — Biomechanics specification for every on-field role

| Field | Value |
|---|---|
| Status | Draft r1 (2026-12-06), living document |
| Scope | Batter and batting shots · pace bowler · spin bowler · fielder · wicket-keeper · umpire · right-handers · left-handers |
| Owner | Claude (Lead Engineer); Founder approves |
| Relates to | BMR-001 (fast-bowling and batter notes), VIG-001, VQP-001, RES-002/003 |

**Purpose.** For each role this document states:
- the phases of the movement;
- the key positions a viewer should recognise;
- measurable checks the animation must pass;
- where the game stands today, and what to build next.

It governs presentation (K6) and, where it matters for outcomes, the simulation (K4). Animation never decides an outcome (ADR-002). It follows the authoritative state.

**Labels.** Every statement carries one knowledge category (K1 real-world · K2 science · K3 Law · K4 simulation · K5 gameplay · K6 implementation) and one evidence label. Coaching sources describe accepted technique, not measurement. Where only coaching exists, the target is "recognisably correct", not "measured". Laws are paraphrased and cited by number (© MCC).

---

## 0. Rules that apply to every role

1. **Phase-locked to the simulation clock.** Every action is keyed to authoritative events: release (t = 0), bounce, contact, take, throw, crossing. Animation timing may anticipate an event only when the real person could see it coming (RES-002). [K6 · PROPOSAL]
2. **Feet do not slide.** A planted foot stays planted to within 2 cm until it lifts. [K6 · PROPOSAL; check: foot-slip metric]
3. **Joint ranges.** Elbows and knees never hyperextend beyond 5°. Combined wrist bend stays at or under about 90° except in brief, real extremes (a follow-through). [K2 · ASSUMPTION; general anatomy, source to add]
4. **Head stability.** Whenever the role is watching the ball (batter, keeper, fielder set, umpire at delivery), the head moves less than the trunk. [K1 · VERIFIED for keeping, SRC-075; ASSUMPTION for other roles]
5. **No hidden advantage.** Visual technique never changes outcomes. Where technique differs between players (e.g. a slower throw), it is a declared attribute in the simulation, never a hidden one. [K5 · VERIFIED, D-025/APR-016]

---

## 1. Batter: stance, movement and shots

### 1.1 Common to all shots
- **Grip:** hands close together near the top of the handle; both thumb-forefinger V's in line between the splice and the outside edge. [K1 · VERIFIED, SRC-071, SRC-072] Implemented in VIG-001 r4.
- **Stance:** relaxed; weight on the balls of the feet; ready to go forward or back. [K1 · VERIFIED, SRC-099]
- **Choosing front or back foot:** front-foot shots usually meet a ball arriving between ankle and thigh height; back-foot shots, thigh to head height. [K1 · VERIFIED, SRC-097, tertiary]
- **Where bat speed comes from:** the pelvis-thorax separation (X-factor) when the downswing starts is the strongest predictor of peak bat speed in range hitting. Front-elbow extension and wrist uncocking add to it, and the hips and trunk count for more than the arms and wrists. [K2 · VERIFIED, SRC-095] Animation implication: shots that need power (drive, loft, pull, slog) show the hips leading the shoulders into the downswing. Defensive shots don't.

### 1.2 Shot catalogue

| Shot | Ball | Feet and weight | Bat and body | Follow-through | Evidence | State |
|---|---|---|---|---|---|---|
| Forward defence | full, on the stumps | front foot to the pitch of the ball; weight forward | bat angled down beside the pad; soft hands | short, checked | BMR-001; coaching page to register | **Rigged clip** |
| Back-foot defence | short of a length | back foot back and across; tall | high front elbow, bat under the eyes | none | BMR-001 | **Rigged clip** |
| Straight drive | full, straight | front foot to the line; weight forward | full face through the line; hips lead | high over the front shoulder; **bottom hand may release (r5)** | SRC-095; PROPOSAL for the release | **Rigged clip** |
| Off / cover drive | full, outside off | front foot toward the line of the ball | face turned to cover; head over the ball | high | coaching page to register | Physics only |
| Lofted drive | full | as the drive, hit under the ball | loft from bat path and face, not a power bonus | high, full | RES-003, SRC-065 | Physics; no clip |
| Square cut | short and wide outside off | back foot back and across; weight onto it | bat down from the top of the backlift; arms extended at contact | wrists roll to keep it down; weight stays back | SRC-094 | Not built |
| Pull | short, about waist height, middle/leg | head, shoulders and back foot back and across; front leg back toward leg; weight transfers back to front | full turn of the shoulders, bat horizontal | wrists roll; feet turn toward the shot, or front leg lifts and the batter pivots on the back foot | SRC-093, SRC-096 | Not built |
| Hook | short, chest to head height | as the pull, often on the toes | bat swings higher; head inside the line | as the pull | SRC-097; coaching pages to read | Not built |
| Sweep / slog sweep | full, spin | front knee down, head over the knee | horizontal bat in front of the pad | across the body | sources to add | Not built |
| Advancing to spin | flighted | two to three steps down the pitch, then drive | head still | as the drive | sources to add | Not built |
| Leave | outside off, or bouncer | stays in shape | bat lifted inside the line | — | sources to add | Not built |

**Check per shot (applies to every rigged clip):**
- grip axis within 5 mm of the finger-curl centre while both hands hold the bat;
- wrist bend at or under about 90° (follow-through excepted and declared);
- head over the front knee at contact for front-foot shots;
- no foot slip;
- at contact the bat face matches the simulation's face normal (VIG-001 drawK = 1).

---

## 2. Pace bowler

Fast-bowling phases and timings are in BMR-001 (SRC-063, SRC-064). This section adds the action-type and loading constraints.

- **Phases:** run-up → pre-delivery bound → back-foot contact (BFC) → front-foot contact (FFC) → release → follow-through. [K2 · VERIFIED, SRC-063 and SRC-085]
- **Action types:** front-on, side-on, semi-open and mixed. In the research, "mixed" usually means shoulder counter-rotation (SCR) or hip-shoulder separation at BFC greater than about 30°. It is associated with lower-back stress injury, and SCR correlates with lumbar rotation range between FFC and release. [K2 · VERIFIED, SRC-084, SRC-085]
  - Implication: the default rigged actions are non-mixed (SCR under 30°), so the hero bowler does not model an injury-prone action. A "mixed" style may exist as a character trait, but it is purely visual. [K5 · PROPOSAL]
- **Front-foot contact is the high-load moment:** vertical ground reaction force is often above six bodyweights. Current injury research looks at combined lower-trunk extension, rotation and side-flexion early in FFC. [K2 · VERIFIED, SRC-085, SRC-086]
  - Visual implication: a visible brace or flex of the front knee, and the trunk going into lateral flexion away from the bowling arm at release (BMR-001 BIO-003).
- **Run-up speed:** in junior fast bowlers, run-up speed at BFC was the strongest predictor of ball speed, while front-knee angle at FFC had only a small effect. [K2 · VERIFIED, SRC-064]
  - Implication: approach speed should differ between express and medium bowlers, not just arm speed. [K6 · PROPOSAL]
- **Legal arm (Law 21.2, paraphrased):** once the arm reaches shoulder level, the elbow must not be straightened until release. The animation's elbow extension stays within the measured few degrees (BMR-001). [K3 · VERIFIED, Law 21.2; values, SRC-059/061]
- **State:** rigged right-arm fast action (rev 4); left-arm uses a mirror image. **Gaps:**
  - medium-pace and slower-ball variants of the action;
  - a follow-through that runs off the pitch's protected area;
  - per-bowler action type.

## 3. Spin bowler

- **Finger and wrist spin.** Right-handed finger spin usually turns the ball to the right (into a right-hander); wrist spin to the left. In the usual ("Type 1") form, finger spin is delivered with forearm supination and wrist spin with pronation. [K2 · VERIFIED, SRC-089]
- **Finger spin (23 elite bowlers):** pelvis orientation at FFC and at release were the largest predictors of spin rate. Shoulder orientation at release and pelvis-shoulder separation at FFC also correlated. [K2 · VERIFIED, SRC-087]
  - Implication: a spinner's body rotation must visibly drive the action. Trunk and pelvis turn "through" over a braced front leg; it is not an arm-only flick.
- **Wrist spin:** elite and pathway wrist spinners differ in upper-body mechanics (SRC-088; full results not yet read). [K2 · VERIFIED that the study exists; HYPOTHESIS for any specific value]
- **Run-up and stride:** shorter and slower than pace. [K1 · ASSUMPTION; source to add] A "doosra" was bowled with a longer stride and a lower release than the off-break. [K2 · VERIFIED, SRC-098, abstract]
- **State:** simple-figure finger and wrist families only. **Gap:** rigged finger-spin and wrist-spin actions. That needs:
  - a short approach;
  - a pivot over the braced front leg;
  - forearm supination (finger) or pronation (wrist) through release;
  - a release height lower than pace.
  - Simulation: the release point and spin vector already come from the delivery definition, and the action must synchronise to them (as review 18 requires).

## 4. Fielder

- **Walk-in:** fielders walk in with the bowler, and 2–3 steps is enough. When the ball is about to be hit they take a "goalkeeper" ready position: weight lowered, head forward, balanced to move either way. [K1 · VERIFIED, SRC-078]
  - Implementation (r5): each fielder starts the walk-in about 2.4 m behind their position as the bowler gathers. They arrive at the set position at the batter's contact time, then hold the ready position. The simulation position at the moment of the hit is unchanged, so outcomes are unchanged. [K6 · PROPOSAL]
- **Throw** (overarm, return to the keeper or stumps):
  - Phases: preparatory → lead-foot contact → arm acceleration → release. Compared with baseball pitching, cricket fielders have more elbow flexion at lead-foot contact and less shoulder external rotation in preparation. [K2 · VERIFIED, SRC-082]
  - Ball speed is predicted by vertical release angle, stride length, trunk flexion velocity and forward trunk tilt. Throws are quickest from a straight approach. [K2 · VERIFIED, SRC-083]
  - Implication: a visible stride toward the target, then the trunk flexing forward through release. The approach direction changes the throw time, which is a simulation attribute (to add).
- **Catching:** hands rise to the ball; give on impact. [K1 · ASSUMPTION; source to add] Diving: not yet sourced.
- **Handedness:** every fielder is currently a right-handed thrower. **Gap:** a per-player throwing arm, mirrored with the bowling-arm machinery.
- **State:** capsule figures with procedural ready, run, throw and hands poses. **Gaps:**
  - the walk-in (r5);
  - the throw stride;
  - pick-up mechanics;
  - a per-fielder throwing arm;
  - rigged characters.

## 5. Wicket-keeper

- **Law:** the keeper stays wholly behind the wicket from when the ball comes into play until it touches the bat or the striker's person, passes the wicket, or the striker attempts a run. [K3 · VERIFIED, ICC PC 27.3 (SRC-081); MCC Law 27.3]
- **Stance** (standing back and standing up):
  - feet about shoulder-width, weight on the balls of the feet, head still;
  - gloves in front of the body or at the sides;
  - palms toward the bowler, fingers down. [K1 · VERIFIED, SRC-075, SRC-077]
  - Feet point down the pitch, and the hands stay low until the bounce. [K1 · VERIFIED, SRC-076]
- **Coming out of the stance:** just before delivery the keeper raises the hips and balances on the balls of the feet, relaxed. The fingers never point at the oncoming ball. [K1 · VERIFIED, SRC-073, SRC-074]
- **Rising with the ball:** after the pitch, the keeper judges the bounce and straightens to gather the ball at about waist height. Body and hands rise with the bounce, and the catch is taken below eye level. [K1 · VERIFIED, SRC-074, SRC-076, SRC-077]
- **Implementation (r5):** a phase-driven keeper:
  - full crouch through the run-up;
  - hips up onto the balls of the feet at the delivery stride;
  - hands low until the authoritative bounce;
  - then pelvis and gloves track the ball's predicted height at the keeper, gathering at the take with a short "give";
  - gloves together, fingers down. [K6 · PROPOSAL; checks below]
- **Checks:**
  - the keeper never moves in front of the stumps before the Law allows;
  - the hands stay below the knees until the bounce;
  - at the take the glove centre is within 25 cm of the ball;
  - the pelvis is never above standing height.

## 6. Umpire

- **Position (bowler's end):** where they can best see; not in the bowler's run-up or the striker's view. [K3 · VERIFIED, Law 2 (SRC-080)]
- **Stance and distance:** a relaxed stance, hands by the sides or clasped in front; in line with the stumps, behind middle, about 3–4 m back. From there the eyes can watch the bowler's feet without moving the head. [K1 · VERIFIED, SRC-079]
- **Signals:** made by the bowler's end umpire as Law 2.13 defines; repeated to the scorers when the ball is dead, except Out. Paraphrase only; the Law's description of each signal is the specification. [K3 · VERIFIED, Law 2.13 (SRC-080)]
- **Implementation (r5):**
  - stand 3.5 m behind the bowler's stumps, in line, offset sideways only enough to clear the run-up (the bowler runs past on the bowling-arm side);
  - hands clasped in front;
  - through the delivery stride the head and eyes drop slightly to the popping crease, then lift to follow the ball. [K6 · PROPOSAL]
- **State:** static figure; signals by arm angle. **Gaps:**
  - the striker's-end umpire (square leg);
  - each signal checked against Law 2.13's description;
  - a rigged character.

## 7. Right-handers and left-handers

- **Frame:** the simulation's +y is a right-hander's off side, which is the bowler's left. Over the wicket means the stumps are on the bowling-arm side (ICC App. A 9). [K3 · VERIFIED; fixed 2026-12-06, M5-notes]
- **Left-handed batters:**
  - Studies report a left-hander advantage. The usual explanation is frequency dependence: bowlers are less used to them, and the advantage is largest against bowlers unused to them. [K2 · VERIFIED, SRC-090, SRC-092]
  - A separate study found that batters using the stance opposite to their handedness had a large advantage. It attributes this to the dominant hand being further from the hitting end. [K2 · VERIFIED, SRC-091]
  - Game implication: any left-hander advantage must come from the real geometry (angles, field, the bowler's line), never a hidden bonus. [K5 · VERIFIED, D-025]
  - **State:** not supported. The simulation's batting assumes a right-hander; field placements already mirror (sim/field.ts). **Gap:**
    - a batter-hand flag carried through `bat.ts`, the shot inputs, the AI, `field.ts` and the umpire's off/leg logic (LBW line, wides);
    - a mirrored character (negative-scale root, as for left-arm bowlers), with the grip re-derived for the mirrored hands.
- **Left-arm bowlers:**
  - **State:** a mirror image of the right-arm action. SRC-063 compares left- and right-handed fast bowlers' kinematics; differences beyond the mirror are to be read before adding any. [K2 · VERIFIED that SRC-063 exists; ASSUMPTION that a mirror is adequate at this fidelity]
  - Over and round the wicket: available for both arms in the delivery model.
- **Fielders and keepers:** throwing hand per player; a left-handed keeper is just a mirror image (no Law difference). [K6 · PROPOSAL]

---

## 8. Build order

Each slice ships as its own playable build, with measurements and a new artifact link.

| Slice | Content | Simulation change? |
|---|---|---|
| **r5 (now)** | bottom-hand release (drive); keeper phases; umpire stance and position; fielder walk-in and ready | none |
| r6 | throw stride and trunk flexion; pick-up; per-fielder throwing arm | throw time from approach direction (attribute) |
| r7 | pull and square cut rigged clips (VQP pipeline) | shot families already in sim |
| r8 | finger-spin and wrist-spin rigged actions | none (release synchronisation) |
| r9 | left-handed batter end to end | yes: batter-hand flag; diagnostics re-run |
| r10 | rigged keeper, umpire and fielders (the game's LOD path) | none |
