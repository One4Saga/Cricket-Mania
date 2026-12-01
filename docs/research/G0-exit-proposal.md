# G0 Exit Criteria — from research to playable experiments

| Field | Value |
|---|---|
| Status | **v0.3 — Approved (Founder, APR-013; D-022)**, with the review 07 clarifications. Supersedes G0 plan §8 |
| Author | Claude (Lead Engineer) |
| Basis | CM-000M Gameplay First; review 06 (independent advisor, sent by the Founder 2026-12-01) |
| Date | 2026-12-01 |

**v0.3 changes (review 07):** §2a clarifications; PR #8 added to the review order; incremental milestones (§4a); timing and hardware fairness (§4b).

**v0.2 changes:** research for disposable experiments is separated from research for production; bat–ball, controls and simplified fielding added to the exit set; EXP-003, 004 and 006 amended; EXP-007 (integrated gameplay) and EXP-008 (cinematic presentation) added.

## 1. Problem

G0 plan §8 requires near-complete coverage of all 14 CMKB domains before anything is playable. That is the analysis paralysis CM-000M warns against (RISK-016, RISK-018).

## 2. Two levels of research sufficiency

| Level | Purpose | Standard |
|---|---|---|
| **Prototype-sufficient** (G0 exit) | Disposable experiments that answer "is this fun, readable and fair?" | The relevant subset, independently reviewed in proportion to risk |
| **Production-sufficient** (before production architecture and implementation of each system) | Code that ships | Full R1 V2 for that system's rules; physics validated against sources and playtests |

Research then deepens **progressively**, driven by what each mechanic and playtest needs.

## 2a. Clarifications (review 07, approved) — no circular dependencies

1. **Disposable research harnesses may establish the initial working models** (e.g. bat–ball) and evaluate controls **before** formal G0 closure. The experiments produce the evidence; they do not wait for it.
2. **Independent review is per experiment:** each experiment needs review only of the research it depends on. Unrelated outstanding research never blocks it.
3. **RH-1** is mandatory for minimum-hardware **acceptance** testing. Its procurement does not delay early experiments on DTM-1.
4. **Architectural investigation ≠ production architecture.** Experiments and evaluations may explore options; final production architecture and implementation need a separate approval.
5. **Extensibility, not speculative infrastructure:** keep future directions possible, but build nothing for unvalidated requirements.

## 3. G0 exit criteria (prototype-sufficient)

| # | Area | Required for the first prototypes | Status today |
|---|---|---|---|
| 1 | Core Laws (delivery, scoring, the dismissals the prototype uses, dead ball, boundary) | Relevant subset, **independently verified** | V1 in PR #1 |
| 2 | T20 playing conditions | Independently verified | V1 in PR #4/#5 |
| 3 | Ball flight | Model options with accuracy and cost | PR #6 v0.1 |
| 4 | Ball–pitch interaction | Model options | PR #6 v0.1 (gaps G-08-04) |
| 5 | Bat–ball interaction | An initial working model | **Gap** — WP-07 |
| 6 | Bowling controls | Initial concepts | **Next WP** (WP-06/07 controls) |
| 7 | Batting controls | Initial concepts | **Next WP** |
| 8 | Ground geometry | Basic configurable profiles | PR #7 v0.1 |
| 9 | Pitch conditions | Representative contrasting profiles | PR #7 / #6 v0.1 |
| 10 | Fielding | Simplified interception and scoring logic | **Gap** — WP-08 (light) |
| 11 | Umpiring | The objective decisions the prototype needs (precision mode) | PR #4 |
| 12 | Independent review | Proportionate to risk: rigorous for dismissal, scoring and physics fundamentals; light for presentation and speculative features | Pending (order below) |
| 13 | RH-1 device | Needed for minimum-spec **acceptance**, not for early experiments | Approved to acquire (D-009, APR-013) |
| 14 | Founder approval | APR | Criteria approved (APR-013); G0 closure itself needs a later APR |

**Continues in parallel (not blocking):**
- the full 42 Laws;
- Test, women's and domestic conditions;
- DRS detail;
- DLS-equivalent methods;
- WP-09 part 2;
- WP-14 and WP-15 part 2;
- the product-expansion directions.

**Review order (approved):** PR #2 → #1 → #3 → #4 → #5 → #6 → #7 → #8 → #9 → #10 (EXP-003A added per review 08; EXP-004A per review 11). Codex is optional. Failed or absent automated reviews, and the absence of merge conflicts, are not verification.

## 4. Playable experiments (disposable research harnesses)

These live under `experiments/`. They are not a production code base, and select no engine, framework, language, numerical representation or networking architecture.

| ID | Question | Acceptance (Founder playtest unless stated) |
|---|---|---|
| **EXP-003 Bowling nets** | Are these deliveries distinguishable through trajectory, bounce, timing and visual cues — and enjoyable to bowl as well as to face? Conventional in/outswing; reverse swing; seam and cutters; pace variations and slower balls; yorker and bouncer; finger spin and wrist spin (off-break, leg-break); drift, dip, overspin, turn and bounce | You can name and react to each type when facing it, and choosing and executing it as the bowler feels intuitive |
| **EXP-004 Batting controls** | Does batting reward judgement, anticipation, technique and execution — **not just clicking on time**? Tests: defend reliably; leave (judge whether to play); attack with real risk; find a gap deliberately; timing improves with practice; footwork responds to length; a power vs control trade-off; adapting to pace, movement, spin and bounce | Each capability is measurable on repeated trials, with a visible skill curve |
| **EXP-005 Venue geometry** | Do contrasting venues change technique and tactics? Illustrative profiles: A hard and bouncy, large · B green and seaming, medium · C dry and turning, compact · D firm and batting-friendly, asymmetric (plus outfield speed) | The player changes shots, lines or fields between venues, and can explain why |
| **EXP-006 Determinism** | What level of consistency does competitive fairness need? **Identical:** authoritative outcomes, scoring, dismissals, legal-delivery outcomes, replay event sequence. **Trajectories:** within validated tolerances, or bit-identical where justified. **Rendering:** visually consistent, never affecting play. Compare deterministic simulation, fixed-point, quantisation and server-authoritative approaches — **evaluate, do not select** | Measured divergence across browsers and devices (DTM-1, RH-1) against tolerance; an evidence-based recommendation for G2 |
| **EXP-007 Integrated gameplay loop** (most important) | Is core cricket fun? Bowling (select and execute) · batting (judge, defend, leave, attack) · flight, bounce and contact · simplified fielding and catching · running · essential dismissals and scoring · scoreboard (runs, wickets, overs) · human or basic AI opponent · a short innings · basic ball, bat and wicket audio | Founder playtest questions: batting enjoyable?\* bowling equally enjoyable?\* in control?\* does cricket knowledge give an advantage?\* fair outcomes?\* can I outsmart the opponent? do conditions change strategy? is a wicket satisfying? is a boundary rewarding? **do I immediately want to play another match?\*** (\* critical) |
| **EXP-008 Cinematic presentation** (after EXP-007; not a G0 prerequisite) | Can high presentation value fit N150-class hardware? Gameplay camera; instant replay that faithfully reproduces an event; alternative angle; slow motion; scorebar; bat and ball audio; crowd reaction; replay skipping | Readable and responsive; replays match authoritative events (REQ-074); frame budget measured on RH-1 |

**Order:** research → bowling nets → batting controls → integrated cricket → Founder playtesting → iterative refinement (EXP-005 and EXP-006 in parallel; EXP-008 after EXP-007).

## 4a. Incremental milestones (internal checkpoints, **not** governance gates)

| Milestone | Content |
|---|---|
| EXP-003A | Straight pace, outswinger, off-break, slower ball |
| EXP-003B | Inswinger, cutter, yorker, bouncer, leg-break |
| EXP-003C | Reverse swing, overspin, drift, dip and further variations |
| EXP-004A | Timing, direction and basic shot execution |
| EXP-004B | Defending, leaving and attacking |
| EXP-004C | Footwork, placement, power and adaptation |

The first Founder playtest happens at the A milestones. Not every variation is needed before playing.

## 4b. Timing and hardware fairness (requirements for every playable experiment)

- No real-world timing figure becomes a game parameter. The ~9.4 ms baseball figure (SRC-053) is a cross-sport observation only. Timing windows are found by experiment and playtest.
- Investigate and measure:
  - input **timestamps** independent of rendered frames;
  - **frame-rate independence** (higher fps must not widen scoring windows);
  - keyboard and mouse **input latency**;
  - **60 Hz vs high-refresh** displays;
  - **network latency**;
  - **animation timing** consistent with gameplay events;
  - **transparent** timing assistance.
- **An N150-class player must be able to compete fairly with a high-end PC.** Better hardware may improve visuals, never gameplay (REQ-081).

## 5. Approval status

Approved by the Founder (APR-013): the §3 criteria with the §2a clarifications; EXP-003 to EXP-008; PV-001 v0.3; the review order. **These approvals authorise the research and experimental direction only** — not the outstanding PRs, production architecture, numerical parameters or final implementation decisions. Engine selection remains undecided.
