# RN-001 — Event-Based Adjudication: Research Note

| Field | Value |
|---|---|
| Status | Research note, v0.1 — **no architecture selected** |
| Origin | Review 01, §4 (WP-02) |
| Category | K4/K6 · PROPOSAL |
| Decision | D-011: evaluate at G2 by experiment |
| Updated | 2026-11-30 |

## 1. Question

Would a future rules engine benefit from adjudicating each delivery from an **ordered log of physical and legal events**, instead of from snapshots of state or direct procedural checks?

## 2. Evidence from the Laws (K3, V1, SRC-008)

The Laws repeatedly make outcomes depend on the order of events and on the state at a particular instant:

| Law | Dependence on order or instant |
|---|---|
| 2.13.2.1–2.13.2.2 | Signals are given in event order. When sanctions conflict, the first contravention wins |
| 19.5.2 | A fielder's final ground contact **before** their first contact with the ball |
| 19.5.2.1–19.5.2.2 | Obligations that last from an airborne contact **until the ball is dead** |
| 19.8.1 | Crossing state at the **instant of the throw** |
| 20.1.1.3, 20.4.2 | Ball dead at the instant of the incident, or at the call when the call is delayed |
| 21.7 | Bounce sequence before the popping crease and before the line of the wicket, gated on "no prior striker contact" |
| 21.9, 22.3.1, 32.1.2, 33.1 | What the ball touched first |
| 30.1.2, 35.1.1 | Batter movement phases (running or diving; receiving; recovering balance) |
| 36.2.1 | Only the first interception counts |
| 38.3 | Before or after the bowler's arm reaches its highest point |

A single delivery can produce several legal events at once, for example a No ball together with illegal fielding, or a run out together with an overthrow.

## 3. Candidate concept (not selected)

1. The simulation emits **timestamped, ordered events**. Examples:
   - foot landings; release; arm at highest point;
   - bounce (location, contact footprint);
   - contact (ball ↔ entity and body part);
   - batters crossing; grounding / ungrounding;
   - fielder ground contact (inside or outside the boundary);
   - throw; wicket broken (bail removed, lodged, disturbed);
   - boundary contact; catch-control states.
2. **Delivery legality**, **ball lifecycle** (in play → dead), **dismissal candidates**, **dismissal precedence**, **penalties** and **score attribution** are computed by rules evaluated over that event stream.
3. **Match-state transitions** (score, ball count, strike, ends, bowler restrictions) are applied once the ball is dead.

## 4. Expected benefits (to be tested)

- Direct mapping to how the Laws are written, giving traceability from each clause to a rule.
- **Deterministic replay.** The server can re-adjudicate a delivery from its event log, which supports competitive integrity (REQ-034, REQ-035).
- **Testability.** Validation scenarios (VS-L-nnn) become event sequences with expected outputs.
- **Natural input for review and DRS-style replay** (CMKB-13). The same evidence feeds the review presentation.
- **Separation of physics from Laws.** The physics model can change without changing the rules, and the reverse.

## 5. Costs and risks (to be tested)

- Event extraction must be complete and robust; a missed contact event means a wrong decision.
- Continuous conditions (e.g. "remain inside until dead") need state tracking across events.
- Judgement calls such as "finally settled", "within reach" and "control of movement" still need explicit proxy rules (CMKB-11).
- CPU cost on RH-1 should be small but must be measured.

## 6. Alternatives to compare at G2

| Option | Description |
|---|---|
| A | Ordered event log plus rule evaluation (this note) |
| B | Explicit finite-state machine per delivery, with Law checks on each transition |
| C | Snapshot rule tables evaluated at fixed checkpoints (release, pitch, striker plane, dead) |
| D | Hybrid: state machine for the ball lifecycle plus event log for contacts and crossings |

**Evaluation criteria:**
- pass rate against the validation scenarios;
- determinism across browsers;
- CPU and memory cost on RH-1;
- clarity of the clause → rule traceability;
- implementation and maintenance complexity.

## 7. Next step

A research experiment (EXP) at G2. It would encode 10–15 VS-L scenarios as event sequences and adjudicate them with options A–D. No production code.
