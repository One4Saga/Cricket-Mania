# G0 Exit Proposal — from research to playable experiments

| Field | Value |
|---|---|
| Status | **PROPOSAL — Founder decision required** (it changes the gate criteria in G0 plan §8) |
| Author | Claude (Lead Engineer) |
| Basis | CM-000M Gameplay First ("progress towards technical experiments and playable prototypes"; "avoid analysis paralysis"); Founder message 2026-12-01 |
| Date | 2026-12-01 |

## 1. Problem

The G0 acceptance criteria in plan §8 require all 14 CMKB domains with all 15 template sections, 90 % medium-confidence parameters and exhaustive V2 everywhere R1 applies. Taken literally, G0 closes only when research is near complete. That is the analysis paralysis CM-000M warns against (RISK-016, RISK-018).

## 2. Proposal: a "sufficient for prototypes" exit

G0 closes when the knowledge needed for the **first playable experiments** is in place and independently reviewed. The remaining research continues as a **rolling stream** alongside G2/G3, prioritised by what playtesting exposes.

| # | Exit criterion | Status today |
|---|---|---|
| 1 | Laws core (delivery, scoring, dismissals, dead ball, boundaries) at V2 | V1 in PR #1; needs independent review |
| 2 | One limited-overs format's rules (T20) at V2 | V1 in PR #4/#5; needs review |
| 3 | Ball physics: release state, flight, bounce — model options with accuracy and cost | PR #6 (v0.1); gaps G-08-01/03 |
| 4 | Bowling and batting control concepts: what the player controls, mapped onto the parameter set | **Not started** — WP-06/07, about 1 work package |
| 5 | A few venue and pitch profiles and boundary geometry | PR #7 (v0.1) |
| 6 | Umpiring precision mode (the integrity baseline) | PR #4 |
| 7 | Independent review of 1–6 (ChatGPT; Codex optional) | **Pending** |
| 8 | RH-1 device ordered (needed to measure, not to start) | Pending Founder (D-009) |
| 9 | Founder approval (APR) | — |

**Moves to rolling research (no longer blocking G0):**
- the full 42-Law register;
- Test, women's and domestic conditions;
- DLS-equivalent methods;
- WP-09 part 2 catalogues and statistics;
- WP-14 part 2 (perception science);
- WP-15 part 2;
- the product-vision directions (PV-001, class D).

## 3. First playable experiments (proposed, in order)

All are **throwaway research harnesses** under `experiments/`. Nothing in them is a production code base, and none selects an engine, framework or language. Engine and runtime selection still happens at G2–G4 through the planned comparative experiments.

| ID | Question | Success measure |
|---|---|---|
| EXP-003 "nets" | Does the compact parameter set (CMKB-08 §2) produce deliveries that **feel** distinct — swing, seam, spin, pace — to a human facing them? | Founder playtest: can you tell an outswinger, inswinger, cutter, off-break and slower ball apart, and react? |
| EXP-004 batting timing | Is a simple timing-plus-direction batting input skilful and readable with mouse and keyboard? | Playtest; measurable skill curve over repeated attempts |
| EXP-005 boundary and fielding | Do venue geometry and outfield speed create noticeably different scoring decisions? | Same shots, two venues: different outcomes that make sense to the player |
| EXP-006 determinism | Does the same seed give bit-identical ball paths across browsers and devices? | VS-P-006 passes on DTM-1 and RH-1 |

## 4. Founder decisions requested

1. Adopt the §2 exit criteria in place of plan §8 (or amend them).
2. Allow EXP-003 to EXP-006 as G0/G1 research harnesses, playable on DTM-1, with no runtime selection implied.
3. The order of independent review: PR #2 → #1 → #3 → #4 → #5 → #6 → #7 (governance first, then core Laws and formats, then physics and venues).
