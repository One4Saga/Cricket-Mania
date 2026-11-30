# Law Validation Scenarios

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-02 part 1; adds VS-L-045 and the interpretation status of Q-L-02) |
| Nature | **Research-stage specifications — not executable production tests** |
| Laws edition | MCC 2017 Code, 4th Edition (2026), SRC-008 |
| Updated | 2026-11-30 |

## 1. Template

Every scenario records the fields below. Fields that do not apply are marked `—`.

| Field | Meaning |
|---|---|
| ID | `VS-L-nnn` (L = Laws). IDs are never reused. |
| Law / clause | The governing clauses, primary first |
| Edition | Law edition the expectation is based on |
| PC deps | Playing-condition dependencies (ICC or competition rules that could change the outcome) |
| Pre | Preconditions: delivery legality, positions, state |
| Events | Physical events in order (t1, t2, …) |
| Adjudication | Calls and signals, in order |
| Scoring | Runs, extras and penalties, with attribution and bowler debit |
| Dismissal | Outcome and method |
| State | Changes to the match state: ball counts in over (Y/N), who faces next, batter ends |
| Sources | SRC IDs and clauses |
| Verif. | Verification level: V0 extracted · V1 internally verified · V2 independently verified · V3 Founder approved |
| Uncert. | Known uncertainties or judgement calls |

**Default preconditions** unless stated otherwise:
- right-arm bowler, over the wicket; right-handed striker;
- mid-over; no runner;
- boundary allowances 4 and 6; no prior penalties.

"Ends" use the A.6.7 meaning of original end.

## 2. Scenarios

### Overthrows and boundaries (F-001)

**VS-L-001 — Overthrow, batters crossed at the throw**
- Law: 19.8.1, 19.8.2.1, 18.12.2, 18.10.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, struck by the bat.
- Events:
  - t1: run 1 completed.
  - t2: the batters cross on run 2.
  - t3: a fielder throws at the stumps to attempt a run out.
  - t4: the throw misses and the ball crosses the boundary along the ground.
- Adjudication: Boundary 4 from an overthrow.
- Scoring: 4 + 1 completed + 1 in progress (crossed at t3) = **6 to the striker**; bowler debited 6.
- Dismissal: none.
- State: counts Y. 18.12.2 is applied at t3: the batters had crossed, so each is credited with reaching the end they were running to, i.e. their original ends. **The striker keeps strike.**
- Sources: SRC-008 · Verif.: V1
- Uncert.: whether the throw counts as an overthrow (rather than a misfield) is the umpire's opinion (19.8.2.1).

**VS-L-002 — Overthrow, batters not crossed at the throw**
- Law: 19.8.1, 18.12.2 · Edition: 2026 · PC deps: —
- Pre: as VS-L-001.
- Events:
  - t1: run 1 completed.
  - t2: the throw is made **before** the batters cross on run 2.
  - t3: the ball crosses the boundary.
- Adjudication: Boundary 4 from an overthrow.
- Scoring: 4 + 1 = **5 to the striker**; bowler debited 5.
- Dismissal: none.
- State: counts Y. The batters return to the wickets they left for run 2, i.e. the ends reached after run 1. **Strike changes.**
- Sources: SRC-008 · Verif.: V1 · Uncert.: as VS-L-001.

**VS-L-003 — Misfield over the boundary (not an overthrow)**
- Law: 19.8.2.2, 19.7.3, 18.11.2.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, struck by the bat.
- Events:
  - t1: runs 1 and 2 completed.
  - t2: the batters cross on run 3.
  - t3: a fielder trying to stop the ball deflects it over the boundary.
- Adjudication: Boundary 4 (not an overthrow).
- Scoring: the greater of 4 and (2 + 1 crossed) = **4 to the striker**.
- Dismissal: none.
- State: counts Y. The batters return to their original ends (18.11.2.1). The striker keeps strike.
- Sources: SRC-008 · Verif.: V1
- Uncert.: if the completed runs plus the crossed run exceed 4, 19.7.4 says those runs replace the allowance "for 18.12.2". How that interacts with 18.11.2.1 needs a review note (Q-L-01).

**VS-L-004 — Overthrow from a No ball**
- Law: 19.8.1, 21.14, 21.15, 18.10 · Edition: 2026 · PC deps: free-hit rules (ICC)
- Pre: front-foot No ball, struck by the bat. Otherwise as VS-L-001.
- Events: as VS-L-001.
- Adjudication: No ball; Boundary 4 from an overthrow.
- Scoring: 1 No ball extra + 6 to the striker = **7**; bowler debited 7.
- Dismissal: none.
- State: counts **N**. Batter ends as VS-L-001.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-005 — Overthrow from a Wide**
- Law: 19.8.1, 22.6, 22.7 · Edition: 2026 · PC deps: —
- Pre: a Wide; not touched by the striker.
- Events:
  - t1: 1 run completed.
  - t2: the batters cross on run 2.
  - t3: overthrow.
  - t4: boundary.
- Adjudication: Wide; Boundary 4 from an overthrow.
- Scoring: 1 + 4 + 1 + 1 = **7 Wides**; all debited to the bowler.
- Dismissal: none.
- State: counts N. As VS-L-001, batters at their original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: as VS-L-001.

### Boundary fielding and catches (F-002, F-007)

**VS-L-046 — Relay catch: completed before, or after, the relaying fielder lands outside**
- Law: 19.5.2.2, 20.1.1.3, 33.3, 33.2.2.3 · Edition: 2026 · PC deps: —
- Pre: as VS-L-007 up to the point where F1, having jumped from outside, parries the ball to F2 inside the field.
- Events:
  - **(a)** t4: F2 completes the catch (controls both ball and movement); t5: F1 lands outside.
  - **(b)** t4: F1 lands outside; t5: F2 completes the catch.
- Adjudication:
  - **(b)** Boundary (19.5.2.2); not out.
  - **(a)** Law: **OPEN (Q-L-06).** Simulation assumption **SA-L-03**: Out Caught (ball dead at completion); if the order is unresolvable within tolerance → Not out (boundary).
- Scoring: (b) boundary value per Q-L-02. (a) per Q-L-06.
- Dismissal: (a) OPEN; (b) not out.
- State: counts Y.
- Sources: SRC-008 · Verif.: V1 (Law text) / OPEN (application)
- Uncert.: the order of completion and landing may be milliseconds apart, so the simulation needs an event-ordering tolerance (D-015).


**VS-L-045 — Pure boundary save (not a catch)**
- Law: 19.4.1, 19.4.2, 19.5.1, 19.5.2, 19.5.2.1, 19.7.2, 19.7.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, struck by the bat.
- Variants:
  - **(a) Grounded ball, released before the fielder is grounded beyond.** The ball is travelling along the ground inside the field. F1 dives while still grounded within the field and flicks it back. F1's body then slides over the rope after the ball has left F1's hand.
    - Adjudication: no boundary. The ball was not touched by a fielder grounded beyond (19.4.2), and F1 was not in contact with the ball once grounded beyond.
    - Scoring: runs as completed.
  - **(b) Grounded ball, still in contact when the fielder touches the rope.** As (a), but F1's foot touches the rope while F1's hand is still on the ball.
    - Adjudication: the ball is grounded beyond (19.4.2). It was first grounded within the field, so this is a **Boundary 4** (19.7.2).
  - **(c) Airborne ball, parried from inside, fielder then lands outside.** The ball was struck in the air towards the rope. F1's last ground contact was inside. F1 leaps, parries the ball back into the field while airborne, and lands outside, not in contact with the ball.
    - Adjudication: no boundary from F1's landing. The first contact was lawful (19.5.2), and the obligation to remain inside under 19.5.2.1 and 19.5.2.2 is triggered only by a contact made after **jumping from outside**. Play continues.
  - **(d) As (c), then a second touch after jumping from outside.** F1, now outside, jumps again and touches the ball while airborne (lawful under 19.5.2.1). F1 must then land and remain inside until the ball is dead. Otherwise a boundary is scored (value: see VS-L-009 and Q-L-02).
- Dismissal: none.
- State: counts Y.
- Sources: SRC-008, SRC-003 · Verif.: V1
- Uncert.:
  - (c): the reading that 19.5.2.1 and 19.5.2.2 apply only after a jump from outside follows the clause wording and MCC's explanation ("having jumped from outside") — interpretation status: supported by the text, not yet independently confirmed.
  - (b): "contact" timing at the rope is a measurement-tolerance question (D-015).


**VS-L-006 — Airborne catch, fielder lands beyond the boundary still holding the ball**
- Law: 19.5.2, 19.4.2, 33.2.1, 33.3, 19.7.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, lofted off the bat.
- Events:
  - t1: F1's last ground contact is wholly inside the boundary.
  - t2: F1 catches the ball while airborne over the boundary.
  - t3: F1 lands beyond the boundary, still holding the ball, before completing the catch.
- Adjudication: not a fair catch; boundary.
- Scoring: **6 to the striker.** The ball was never grounded inside the field, and it is regarded as grounded beyond via F1 (19.4.2).
- Dismissal: not out.
- State: counts Y. The batters return to their original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-007 — Relay boundary catch with a lawful second airborne contact**
- Law: 19.5.2, 19.5.2.1, 19.5.2.2, 33.2.2.3, 33.3 · Edition: 2026 · PC deps: —
- Pre: legal delivery, lofted off the bat.
- Events:
  - t1: F1, last ground contact inside, leaps and parries the ball upward while airborne beyond the rope (first contact, lawful).
  - t2: F1 lands outside the boundary, not touching the ball.
  - t3: F1 jumps from outside and, while airborne, taps the ball back into the field.
  - t4: F1 lands **inside** and stays inside until the ball is dead.
  - t5: F2, inside the field, completes the catch with control of both the ball and their movement.
- Adjudication: Out Caught.
- Scoring: 0 (penalties only).
- Dismissal: Caught.
- State: counts Y. The non-striker returns to their original end (33.4).
- Sources: SRC-008 · Verif.: V1
- Uncert.: at t2, F1 is not in contact with the ball. 19.5.2.1 expressly permits the later jump from outside.

**VS-L-008 — Fielder standing on the rope jumps and catches**
- Law: 19.5.1, 19.5.2, 19.4.2 · Edition: 2026 · PC deps: —
- Pre: legal delivery, lofted off the bat.
- Events:
  - t1: F1's final ground contact before touching the ball is on the boundary rope.
  - t2: F1 catches the ball while airborne and lands inside.
- Adjudication: F1 is grounded beyond the boundary (19.5.2), so the ball counts as grounded beyond.
- Scoring: **6 to the striker.**
- Dismissal: not out.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-009 — Fielder fails to remain inside after returning the ball**
- Law: 19.5.2.1, 19.5.2.2 · Edition: 2026 · PC deps: —
- Pre: as VS-L-007, up to and including t3.
- Events:
  - t4: F1 lands **outside** the boundary.
  - t5: F2 catches the ball inside the field.
- Adjudication: a boundary is scored (19.5.2.2), so there is no catch.
- Scoring: boundary to the striker — value uncertain (see below).
- Dismissal: not out.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1 for the outcome
- Uncert.: **4 or 6 — unresolved interpretation (Q-L-02).** 19.5.2.1 and 19.5.2.2 say only that "a boundary" is scored. MCC's explanatory documents (SRC-003, SRC-009) and contemporary reporting (SRC-010) do not give a value either. Two readings, neither confirmed:
  - (R1) apply 19.7 to the ball's own history: 6 if it was struck by the bat and never grounded within the field before the breach, otherwise 4 → **6 here**;
  - (R2) the breach is a deemed grounding beyond the boundary at the moment of the breach, valued under 19.7.2 when the ball is by then inside the field (e.g. caught by F2) → possibly **4**.

  No external enquiry will be made (CM-000F). Simulation assumption **SA-L-01** (IA-01) applies → **6 here**, labelled K4.

**VS-L-010 — Diving catch, back of the hand touches the ground**
- Law: 33.2.2.1, 33.3, A.2.7, A.2.8 · Edition: 2026 · PC deps: —
- Pre: legal delivery, edged.
- Events:
  - t1: the ball is caught in F1's fingers mid-dive.
  - t2: the back of F1's hand touches the ground, and the ball stays held.
  - t3: F1 rolls, stops and stands with the ball held.
- Adjudication: Out Caught. The catch is complete at t3, when F1 controls both the ball and their own movement.
- Scoring: 0.
- Dismissal: Caught.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1
- Uncert.: the exact moment of "control of own movement" is a judgement (proxy → CMKB-11).

**VS-L-011 — Clean catch, but momentum carries the fielder over the rope**
- Law: 33.3, 33.2.1, 19.4.2 · Edition: 2026 · PC deps: —
- Pre: legal delivery, lofted.
- Events:
  - t1: F1 catches the ball cleanly inside the field while running.
  - t2: still holding the ball and not yet in control of their movement, F1's foot touches the rope.
- Adjudication: the catch is not complete (no control of movement), so the fielder is grounded beyond while in contact with the ball. Boundary.
- Scoring: **6 to the striker.**
- Dismissal: not out.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: judgement on movement control.

**VS-L-012 — Ball initially held, then lost before complete control**
- Law: 33.3, A.2.8 · Edition: 2026 · PC deps: —
- Pre: legal delivery, edged.
- Events:
  - t1: the ball is caught in F1's hands during a dive.
  - t2: F1's elbow strikes the ground and the ball spills to the ground.
- Adjudication: not caught. Complete control was never achieved, and the ball remains in play.
- Scoring: any runs completed count to the striker.
- Dismissal: not out.
- State: counts Y; ends follow the running.
- Sources: SRC-008 · Verif.: V1 · Uncert.: "Complete control" is a judgement; A.2.8 gives the test.

### No ball legality (F-005, F-004)

**VS-L-013 — Second bounce partly off the pitch before the striker's wicket**
- Law: 21.7.2, 6.1 · Edition: 2026 · PC deps: —
- Pre: the striker does not touch the ball.
- Events:
  - t1: the first bounce lands wholly on the pitch.
  - t2: the second bounce, before the line of the striker's wicket, lands **partially** outside the pitch's side line.
- Adjudication: No ball.
- Scoring: 1 No ball extra, plus any byes.
- Dismissal: only Laws 34, 37 and 38 are possible.
- State: counts N.
- Sources: SRC-008 · Verif.: V1
- Uncert.: how much contact counts as "partially off" (contact footprint vs ball centre) → K4 definition needed.

**VS-L-014 — Two bounces before the popping crease**
- Law: 21.7.1 · Edition: 2026 · PC deps: —
- Pre: the striker does not touch the ball.
- Events: the ball bounces twice on the pitch before reaching the popping crease.
- Adjudication: No ball.
- Scoring: 1 No ball extra.
- Dismissal: Laws 34, 37 and 38 only.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-015 — Off the pitch after touching the striker**
- Law: 21.7 (gating condition), 23.2 · Edition: 2026 · PC deps: —
- Pre: the delivery is otherwise legal.
- Events:
  - t1: the ball pitches on the pitch.
  - t2: it strikes the striker's pad.
  - t3: it bounces outside the pitch before the line of the wicket.
- Adjudication: no No ball. 21.7 applies only to a ball that has not previously touched the striker's bat or person.
- Scoring: per the leg-bye rules (VS-L-018 onward).
- Dismissal: any method that would otherwise apply.
- State: counts Y.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-016 — Front foot: heel raised behind the popping crease**
- Law: 21.5.2, A.9.6 · Edition: 2026 · PC deps: —
- Pre: front-foot landing.
- Events: the first ground contact of the front foot is beyond the popping crease line, while the raised heel is behind the line.
- Adjudication: **fair** — some part of the foot, grounded or raised, is behind the popping crease.
- Scoring: —
- Dismissal: —
- State: counts Y.
- Sources: SRC-008 · Verif.: V1
- Uncert.: how a "raised" part counts as behind the line (e.g. vertical projection onto the line) is not defined in the Law text → CMKB-11 umpiring guidance.

**VS-L-017 — Bowler breaks the wicket in the stride after the delivery stride**
- Law: 21.6, A.9.3 · Edition: 2026 · PC deps: —
- Pre: legal release.
- Events: before the back foot lands again (stride after the delivery stride not complete), the bowler's knee dislodges a bail at the non-striker's end.
- Adjudication: No ball. The ball remains in play (21.13).
- Scoring: 1 No ball extra, plus any runs.
- Dismissal: Laws 34, 37 and 38 only.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-041 — Close fielder's body intercepts the delivery**
- Law: 21.9 · Edition: 2026 · PC deps: —
- Pre: the striker does not touch the ball; the keeper is not involved.
- Events: a short-leg fielder's helmet (worn, so part of the person under A.12.1) is struck before the ball reaches the striker or passes the wicket.
- Adjudication: No ball, then immediately Dead ball.
- Scoring: 1 No ball extra.
- Dismissal: none possible (the ball is dead immediately).
- State: counts N.
- Sources: SRC-008 · Verif.: V1
- Uncert.: if the fielder's movement was also unfair, 28.6 applies as well (2.13.2.2).

**VS-L-042 — Keeper takes the ball in front of the stumps before it passes the wicket**
- Law: 27.3.1, 27.3.2, 21.9 (exception), 21.13 · Edition: 2026 · PC deps: —
- Pre: the keeper is standing up; the striker plays and misses with no contact.
- Events: the keeper's gloves gather the ball in front of the striker's wicket before it passes it.
- Adjudication: No ball, called by the striker's-end umpire under 27.3.2. 21.9 does not apply. The ball is **not** dead.
- Scoring: 1 No ball extra.
- Dismissal: no stumping (No ball). Run out remains possible.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-043 — Fielder deliberately grabs a looping delivery**
- Law: 21.9 (second paragraph), 41.4.1, 41.4.2 · Edition: 2026 · PC deps: —
- Pre: a high, slow delivery that the striker is preparing to play.
- Events: a close fielder deliberately catches the ball before the striker can play it.
- Adjudication: 41.4 applies — immediate Dead ball; 5 penalty runs to the batting side. If the umpire also had a reason to call No ball (e.g. front foot), that call stands.
- Scoring: **5 penalty runs** (plus 1 No ball extra if applicable).
- Dismissal: none possible.
- State: counts N.
- Sources: SRC-008 · Verif.: V1
- Uncert.: deliberate vs instinctive is a judgement → CMKB-11.

### Precedence and simultaneous contraventions

**VS-L-024 — Bouncer over head height; the striker ducks**
- Law: 22.1.3, 22.6, 22.8 · Edition: 2026 · PC deps: ICC short-ball limits per over (WP-10)
- Pre: no front-foot breach.
- Events: the ball lands, then passes above the head height of the striker **standing upright** at the popping crease. The striker ducks; there is no contact.
- Adjudication: Wide. It is judged against the upright height, not the ducked position.
- Scoring: 1 Wide, plus any runs, all as Wides.
- Dismissal: Laws 35, 37, 38 and 39 only.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: the standing-height attribute and the "would have passed" projection (K4).

**VS-L-025 — The same delivery, but also a front-foot No ball**
- Law: 21.12, 22.3.2, 21.17 · Edition: 2026 · PC deps: free hit (ICC)
- Pre: front-foot breach.
- Events: as VS-L-024.
- Adjudication: No ball. It overrides the Wide, which is revoked.
- Scoring: 1 No ball extra (byes if run).
- Dismissal: Laws 34, 37 and 38 only.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-026 — Stumped off a Wide**
- Law: 22.9, 39.1, 39.4 · Edition: 2026 · PC deps: —
- Pre: Wide down the leg side; the striker advances and misses without contact; not attempting a run.
- Events: the keeper, unassisted, breaks the wicket with the striker out of their ground.
- Adjudication: Wide; Out Stumped.
- Scoring: **1 Wide stands.**
- Dismissal: Stumped.
- State: counts N. The incoming batter faces next, as the striker was out.
- Sources: SRC-008 · Verif.: V1
- Uncert.: bowler credit for a stumping is a convention, not a Law (CMKB-14).

**VS-L-027 — Keeper breaks the wicket off a No ball; striker not attempting a run**
- Law: 21.17, 38.2.2.2, 39.1 · Edition: 2026 · PC deps: —
- Pre: front-foot No ball; the striker misses and is out of their ground, not attempting a run.
- Events: the keeper, unassisted, breaks the wicket.
- Adjudication: not out. A stumping is impossible off a No ball, and 38.2.2.2 excludes run out.
- Scoring: 1 No ball extra.
- Dismissal: none.
- State: counts N.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-028 — Inside edge onto the stumps, then caught**
- Law: 32.1.1, 32.2, 33.5 · Edition: 2026 · PC deps: —
- Pre: legal delivery.
- Events:
  - t1: the ball takes an inside edge.
  - t2: it breaks the wicket.
  - t3: it loops to slip, who catches it.
- Adjudication: Out **Bowled** (precedence).
- Scoring: 0.
- Dismissal: Bowled.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-044 — Front-foot No ball and illegal fielding in the same delivery**
- Law: 2.13.2.2, 21.14, 28.2.1.1, 28.2.3 · Edition: 2026 · PC deps: —
- Pre: front-foot No ball, struck by the bat.
- Events:
  - t1: 1 run completed.
  - t2: the batters cross on run 2.
  - t3: a fielder wilfully fields the ball with a cap held in the hand.
- Adjudication: No ball. Illegal fielding makes the ball dead at t3. The sanctions apply independently.
- Scoring:
  - 1 No ball extra;
  - 2 to the striker (1 completed + the run in progress, crossed at t3);
  - 5 penalty runs to the batting side.
  - Total **8**; bowler debited 3 (1 No ball extra + 2).
- Dismissal: none.
- State: counts N. Batters credited with crossing (they continue to the end they were running to).
- Sources: SRC-008 · Verif.: V1
- Uncert.: batter-end placement after a 28.2 Dead ball relies on 18.12.2 (crossed → continue). This needs a review note (Q-L-03).

### Leg byes and second strikes (F-006)

**VS-L-018 — Leg byes after an attempted stroke**
- Law: 23.2.1, 23.2.2.1, 23.2.3 · Edition: 2026 · PC deps: —
- Pre: legal delivery.
- Events:
  - t1: the striker plays at the ball and misses.
  - t2: the ball strikes the pad, with no further contact.
  - t3: 1 run is completed.
- Adjudication: —
- Scoring: **1 leg bye**, not debited to the bowler.
- Dismissal: none.
- State: counts Y; strike changes.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-019 — Pad, then inadvertent bat contact**
- Law: 23.2.2.1 · Edition: 2026 · PC deps: —
- Pre: as VS-L-018.
- Events:
  - t1: the ball strikes the pad.
  - t2: it rebounds onto the bat inadvertently.
  - t3: 1 run is completed.
- Adjudication: —
- Scoring: **1 run to the striker**, debited to the bowler.
- Dismissal: none.
- State: counts Y; strike changes.
- Sources: SRC-008 · Verif.: V1
- Uncert.: inadvertent vs wilful is a judgement → input-derived proxy (CMKB-11).

**VS-L-020 — Pad, then a wilful lawful second strike to guard the wicket**
- Law: 23.2.2.2, 34.3, 34.4 · Edition: 2026 · PC deps: —
- Pre: as VS-L-018.
- Events:
  - t1: the ball strikes the pad.
  - t2: the striker wilfully knocks it away from the stumps with the bat.
  - t3: the batters complete 1 run.
- Adjudication: Dead ball, delayed until the first run is completed.
- Scoring: all runs disallowed (5-run penalties except 28.3 still apply).
- Dismissal: none.
- State: counts Y. Batters returned to their original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-021 — Catch after a lawful second strike**
- Law: 33.2.2.2, 34.4 · Edition: 2026 · PC deps: —
- Pre: legal delivery.
- Events:
  - t1: the ball strikes the pad.
  - t2: the striker lawfully bats it away from the stumps; it rises.
  - t3: the keeper catches it before it touches the ground.
- Adjudication: Out Caught. Dead ball is delayed for the catch (34.4), and at least one strike was with the bat.
- Scoring: 0.
- Dismissal: Caught.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-022 — No stroke and no attempt to avoid; runs not allowed**
- Law: 23.3, 18.2 · Edition: 2026 · PC deps: —
- Pre: legal delivery.
- Events:
  - t1: the striker offers no stroke and makes no attempt to avoid the ball, which strikes the pad.
  - t2: the ball runs to the boundary.
- Adjudication: Dead ball, delayed until the boundary is reached. Runs disallowed.
- Scoring: **0.**
- Dismissal: none (LBW is a separate assessment if appealed).
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1
- Uncert.: "Attempt to play / to avoid" is a judgement → input-derived proxy.

**VS-L-023 — As VS-L-022, from a No ball**
- Law: 23.3, 18.2, 21.14 · Edition: 2026 · PC deps: —
- Pre: front-foot No ball.
- Events: as VS-L-022.
- Adjudication: No ball; leg byes not awarded; Dead ball delayed.
- Scoring: **1 No ball extra only.**
- Dismissal: none.
- State: counts N; original ends.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

### Wicket broken, overs, run outs and dead-ball timing

**VS-L-029 — Straight drive deflected onto the non-striker's stumps**
- Law: 38.1, 38.2.1.2, 32.1.2, 29.2.1.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery; the non-striker is backing up, out of their ground.
- Events:
  - (a) The bowler's fingertips deflect the ball onto the non-striker's wicket, removing a bail.
  - (b) Variant: no fielder touches the ball.
- Adjudication:
  - (a) Run out of the non-striker.
  - (b) Not out — the ball never touched a fielder.
- Scoring: 0 runs completed.
- Dismissal: (a) Run out (non-striker); (b) none.
- State: counts Y.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-030 — Bail lodged between the stumps vs disturbed and re-seated**
- Law: 29.1, 29.2.2, 32.1.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, missed by the striker.
- Events:
  - (a) The ball strikes the stumps; a bail falls and lodges between off and middle.
  - (b) The bail lifts and settles back in its grooves.
- Adjudication:
  - (a) The wicket is broken — Bowled.
  - (b) The wicket is not broken; the ball remains in play.
- Scoring: (b) byes possible.
- Dismissal: (a) Bowled; (b) none.
- State: counts Y.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-031 — Counting an over with extras and a dead ball**
- Law: 17.1, 17.3, 20.4.2.4, 20.7, 21.16, 22.8 · Edition: 2026 · PC deps: balls per over (custom formats)
- Pre: start of an over.
- Events, in order:
  - 2 valid balls;
  - 1 Wide;
  - 1 ball where the bails fall unaided before the striker could play it (Dead ball under 20.4.2.4);
  - 2 valid balls;
  - 1 No ball;
  - 1 Wide;
  - 2 valid balls.
- Adjudication: Over is called once the ball is dead after the 6th valid ball.
- Scoring: 2 Wides + 1 No ball extra (+ any runs).
- Dismissal: —
- State: **10 deliveries, 6 valid.**
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-032 — Run out on the third run after crossing**
- Law: 38.1, 38.4, 38.5, 30.2, 18.12.1 · Edition: 2026 · PC deps: —
- Pre: legal delivery, struck by the bat.
- Events:
  - t1: 2 runs completed.
  - t2: the batters cross on run 3.
  - t3: the wicket at the bowler's end is broken by a throw, with the batter nearest that end out of their ground.
- Adjudication: Run out of the batter whose ground is at the bowler's end (30.2.3: the nearer batter).
- Scoring: **2 to the striker.** The run in progress is not scored.
- Dismissal: Run out.
- State: counts Y. They had crossed, so the not-out batter does not return (18.12.1) and is at the keeper's end. The incoming batter goes to the bowler's end.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-033 — Caught after the batters complete a run**
- Law: 33.4, 20.1.1.3, 18.11.1.7 · Edition: 2026 · PC deps: —
- Pre: legal delivery, skied.
- Events:
  - t1: the batters complete 1 run.
  - t2: the catch is completed.
- Adjudication: Out Caught. The ball is dead at t2.
- Scoring: **0** (the completed run does not count).
- Dismissal: Caught.
- State: counts Y. The non-striker returns to their original end.
- Sources: SRC-008 · Verif.: V1 · Uncert.: —

**VS-L-034 — Finally settled**
- Law: 20.1.1.1, 20.1.2, 20.2 · Edition: 2026 · PC deps: —
- Pre: legal delivery; runs completed; the batters are in their grounds.
- Events: the ball is returned to a fielder near the pitch and held, and no run is attempted.
- Adjudication: the ball is dead when the bowler's-end umpire determines it is no longer in play.
- Scoring: completed runs.
- Dismissal: —
- State: —
- Sources: SRC-008 · Verif.: V1
- Uncert.: **the umpire's determination has no objective test in the Law.** A deterministic proxy is required → CMKB-11 (Q-L-04).

### LBW and Wide judgement

**VS-L-035 — LBW, impact outside the off stump with no stroke offered**
- Law: 36.1.1–36.1.5, 36.2.3, 36.3 · Edition: 2026 · PC deps: DRS / Umpire's Call (ICC) → CMKB-13
- Pre: legal delivery; the striker offers no stroke (no genuine attempt to play).
- Events:
  - t1: the ball pitches in line.
  - t2: it strikes the pad outside the line of the off stump.
  - The projected path (the pre-interception path continued, per 36.2.3) hits the stumps.
- Adjudication: Out LBW, on appeal. Variant: with a genuine stroke attempted → not out.
- Scoring: 0.
- Dismissal: LBW.
- State: counts Y; original ends.
- Sources: SRC-008 · Verif.: V1
- Uncert.: "genuine attempt" is a judgement; how the path is modelled (K4).

**VS-L-036 — The striker's movement makes the ball wide**
- Law: 22.1.1, 22.4.1 · Edition: 2026 · PC deps: limited-overs Wide guidelines (ICC)
- Pre: the striker moves well towards leg after the ball comes into play.
- Events: the ball passes along the original off-stump line, now out of the striker's reach.
- Adjudication: **not** a Wide (22.4.1).
- Scoring: byes if run.
- Dismissal: —
- State: counts Y.
- Sources: SRC-008 · Verif.: V1
- Uncert.: the reach envelope for a "normal cricket stroke" → CMKB-11.

### Batter grounding (F-008)

All grounding scenarios are **K4 ASSUMPTION — provisional.** See §4.9 of the Laws Register.

**VS-L-037 — Diving batter: bat grounded beyond the crease, then bounces up**
- Law: 30.1.2 · Edition: 2026 · PC deps: —
- Pre: a run in progress; the batter dives towards their ground.
- Events:
  - t1: the bat is grounded beyond the popping crease.
  - t2: the bat and body lose contact with the ground.
  - t3: the wicket is broken.
- Adjudication: not out.
- Scoring: the run counts if completed.
- Dismissal: none.
- State: —
- Sources: SRC-008 · Verif.: V1 (Law) / ASSUMPTION (protection window)
- Uncert.: —

**VS-L-038 — Batter leaves their ground on purpose after completing a run**
- Law: 30.1.1, 38.1 · Edition: 2026 · PC deps: —
- Pre: a run is completed and the batter is standing in their ground; the ball is still in play (not finally settled).
- Events:
  - t1: the batter walks out of the ground to inspect the pitch.
  - t2: a fielder breaks the wicket.
- Adjudication: Out Run out (on appeal). The 30.1.2 protection does not apply — this is not running or diving towards the ground.
- Scoring: completed runs count.
- Dismissal: Run out.
- State: —
- Sources: SRC-008 · Verif.: V1 (Law) / ASSUMPTION
- Uncert.: whether the umpire would already have considered the ball dead (20.1.2), and Spirit of Cricket considerations → CMKB-11.

**VS-L-039 — Turning for a further run**
- Law: 30.1.1, 30.1.2, 18.3 · Edition: 2026 · PC deps: —
- Pre: running between the wickets.
- Events:
  - t1: the batter grounds the bat beyond the crease while turning.
  - t2: the batter lifts the bat and sets off back; at that instant no part of the batter or bat is grounded behind the crease.
  - t3: the wicket is broken.
- Adjudication: **uncertain.** Under the K4 assumption the protection ends on setting off for a further run → out.
- Scoring: —
- Dismissal: Run out (provisional).
- State: —
- Sources: SRC-008 · Verif.: V1 (Law) / **DISPUTED**
- Uncert.: the Law's text does not clearly limit 30.1.2 to the final arrival. Expert umpiring guidance is needed (Q-L-05; CMKB-11).

**VS-L-040 — Running batter airborne after grounding beyond the crease**
- Law: 30.1.2 · Edition: 2026 · PC deps: —
- Pre: a run in progress (running, not diving).
- Events:
  - t1: the bat is grounded beyond the popping crease while running.
  - t2: the batter jumps to avoid a throw; the bat and both feet are in the air.
  - t3: the wicket is broken.
- Adjudication: not out.
- Scoring: the run counts.
- Dismissal: none.
- State: —
- Sources: SRC-008 · Verif.: V1
- Uncert.: —

## 3. Open questions raised by the scenarios

| ID | Question | Route |
|---|---|---|
| Q-L-01 | 19.7.4 runs replacing the allowance for 18.12.2 vs 18.11.2.1 original ends | WP-10 review |
| Q-L-02 | Boundary value (4/6) when 19.5.2.1 or 19.5.2.2 is breached | **Unresolved interpretation.** Not settled by SRC-008, SRC-003, SRC-009 or SRC-010. Action: **no external enquiry** (CM-000F); simulation assumption **SA-L-01** adopted in `docs/research/IA-01-law-19-airborne-boundary.md`; meanwhile, record readings R1 and R2 in VS-L-009 and **do not encode either as a requirement** |
| Q-L-06 | Relay catch completed before the relaying fielder lands outside: is the ball dead, so no breach of 19.5.2.2? | OPEN (Law); simulation assumption **SA-L-03** (IA-01) |
| Q-L-07 | Instant at which a deemed 19.5.2.x boundary is "scored" for 19.7.3 run counting | OPEN (Law); simulation assumption **SA-L-02** (IA-01) |
| Q-L-03 | Batter ends after a 28.2 illegal-fielding Dead ball when crossed | WP-10 review |
| Q-L-04 | Deterministic proxy for "finally settled" | CMKB-11 |
| Q-L-05 | Scope of the 30.1.2 protection when turning for a further run | CMKB-11 / MCC interpretations |
