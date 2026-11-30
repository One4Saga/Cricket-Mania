# WP-02 Review 01 — Resolution Record

| Field | Value |
|---|---|
| Review | Independent review of PR #1, Laws Register v0.1 (ChatGPT; directive: `WP-02-review-01-directive.md`) |
| Status entering review | CHANGES REQUIRED |
| Resolution by | Claude (Lead Engineer) |
| Primary evidence | SRC-008: the full text of the MCC Laws, 2017 Code, 4th Ed. (2026). The text was extracted from the PDF (SHA-256 recorded in the Source Registry) and every finding was checked line by line. |
| Outcome | 10 of 10 findings accepted (F-002 has one scenario gap still open). 14 additional self-audit defects found and corrected. |
| Deliverable | Laws Register v0.2; `law-validation-scenarios.md` v0.1; RN-001 |
| Next step | Independent review 02 (V2), then Founder approval. **Do not merge before then.** |

## 1. Method

1. The full PDF of SRC-008 was downloaded and its text extracted.
2. Each finding was checked against the relevant clauses and the clauses they cross-reference.
3. Every K3 entry in the register was then re-read against the text (self-audit), with particular attention to:
   - simultaneous infringements;
   - No ball / Wide precedence;
   - dead-ball timing;
   - dismissal precedence;
   - penalty exceptions;
   - crossing and grounding;
   - score attribution;
   - wicket-keeper provisions;
   - bowler credit;
   - the Appendix A definitions.

**Root cause of the v0.1 errors.** v0.1 relied on automated summaries of SRC-008 and on the MCC change summary (SRC-002), not on a direct reading of the text. SRC-002 itself mis-attributes clauses (e.g. revocation is 21.11, not 21.12). This is now recorded as RISK-013, with the mitigation that K3 statements are drafted only from the primary text.

## 2. Findings

### F-001 — 19.8.1 Overthrow scoring
- **Status:** Accepted.
- **Evidence:** 19.8.1 adds four things together: penalty runs to either side, the boundary allowance, runs completed at the instant of the throw or act, and the run in progress if the batters had crossed at that instant. It also applies 18.12.2 from that instant. 19.8.2 defines overthrow, misfield and wilful act.
- **Corrected interpretation:** register §4.3 and §3.5–§3.6.
- **Files:** `laws-register.md` §3.5, §3.6, §4.3.
- **Scenarios:** VS-L-001 to VS-L-005.
- **Uncertainties:** overthrow vs misfield is the umpire's opinion. The interaction of 19.7.4 with 18.11.2.1 is open (Q-L-01).
- **Further independent review:** yes.

### F-002 — 19.5.2 Boundary fielding
- **Status:** Accepted. The v0.1 "one jump" summary came from SRC-002 and misstates the Law.
- **Evidence:**
  - 19.5.1 defines when a fielder is grounded beyond the boundary, including contact with another fielder who is beyond, when intended to assist.
  - 19.5.2 tests the fielder's final ground contact **before their first contact with the ball**.
  - 19.5.2.1 allows a later jump from outside, after which every ground contact until the ball is dead must be inside.
  - 19.5.2.2 sets a land-and-remain-inside obligation after returning the ball.
  - 19.4.2 covers the ball being regarded as grounded beyond.
- **Corrected interpretation:** register §4.3, with per-fielder contact history and continuing obligations replacing the jump counter.
- **Files:** `laws-register.md` §4.3, §4.12.
- **Scenarios:** VS-L-006 to VS-L-009, VS-L-011.
- **Uncertainties:** the boundary value when 19.5.2.1 or 19.5.2.2 is breached (Q-L-02); fielder-to-fielder "intention to assist" is a judgement.
- **Gap:** no scenario yet for a pure boundary-save that is not a catch (ball already grounded inside, flicked back by a sliding fielder). It will be added in review 02.
- **Further independent review:** yes.

### F-003 — 21.11 / 21.12 clause references
- **Status:** Accepted.
- **Evidence:** 21.11 is "Revoking a call of No ball" and 21.12 is "No ball to over-ride Wide".
- **Corrected interpretation:** register §3.3 and §4.5.
- **Systematic check:** every clause reference in the register was re-checked against SRC-008. Other mis-references corrected:
  - 21.6 was cited for "a distraction No ball stands" — the correct clause is 21.11.2 (SA-03).
  - 20.4.2.4 was described as a keeper-specific rule — wrong (SA-05).
- **Files:** `laws-register.md` throughout.
- **Further independent review:** yes (spot-check).

### F-004 — 21.9 Fielder interception
- **Status:** Accepted.
- **Evidence:**
  - 21.9: a fielder's person touching a delivery before it reaches the striker's bat or person, or passes the striker's wicket → No ball and immediately Dead ball. This does **not** apply in 27.3 circumstances. A **deliberate** attempt to obstruct → 41.4 applies.
  - 27.3: the keeper stays wholly behind the wicket from delivery; a breach is a No ball under 27.3.2 and the ball stays in play.
  - 41.4: Dead ball, 5 penalty runs, no dismissal, the ball does not count, and any No ball call stands.
- **SRC-002 vs SRC-008:** SRC-002 describes the deliberate-grab case as "treated as deliberate obstruction". The Law text routes it to 41.4. SRC-008 prevails, and the two are compatible once read this way.
- **Corrected interpretation:** register §3.8, §3.9, §4.5.
- **Scenarios:** VS-L-041 to VS-L-043.
- **Uncertainties:** deliberate vs instinctive is a judgement (CMKB-11).
- **Further independent review:** yes.

### F-005 — 21.7.2 Pitch boundary
- **Status:** Accepted.
- **Evidence:** 21.7.2 covers a ball that **first lands or subsequently bounces, wholly or partially, off the pitch** before reaching the line of the striker's wicket. 21.7 as a whole applies only to a ball that has not previously touched the striker's bat or person. Non-turf pitches use the artificial surface.
- **Corrected interpretation:** register §4.5.
- **Scenarios:** VS-L-013 to VS-L-015.
- **Uncertainties:** the contact-footprint definition of "partially" (K4).
- **Further independent review:** yes.

### F-006 — 23.2.2 Leg-bye attribution
- **Status:** Accepted. v0.1 inverted the rule.
- **Evidence:**
  - 23.2.2.1: with no further contact, or only **inadvertent** further contact, runs are leg byes — except that inadvertent further contact with the **bat** credits the runs to the striker.
  - 23.2.2.2: a **wilful** lawful second strike → 34.3 and 34.4, under which no runs are scored.
  - 23.3: if neither condition is met → delayed Dead ball, runs disallowed, batters returned, No ball signalled if applicable (its penalty stands under 18.2), and 5-run penalties except 28.3.
- **Corrected interpretation:** register §4.7.
- **Scenarios:** VS-L-018 to VS-L-023.
- **Uncertainties:** whether a contact is inadvertent or wilful is a judgement (CMKB-11).
- **Further independent review:** yes.

### F-007 — 33.3 Catch completion
- **Status:** Accepted.
- **Evidence:**
  - 33.3: a catch ends only when a fielder has complete control over **both the ball and their own movement**.
  - A.2.7 defines a held ball; A.2.8 defines complete control of the ball.
  - 33.2.2 covers the fair-catch variants, including catches after the ball crosses the boundary in the air and catches off a non-boundary obstruction.
- **Corrected interpretation:** register §3.10 and §4.12, with two independent completion conditions.
- **Scenarios:** VS-L-007 and VS-L-010 to VS-L-012.
- **Uncertainties:** what counts as "control of own movement" (proxy → CMKB-11).
- **Further independent review:** yes.

### F-008 — 30.1.2 Grounding protection
- **Status:** Accepted.
- **Evidence:** 30.1.2 protects a batter **in running or diving towards their ground and beyond**, once they have grounded part of their person or bat beyond the crease. The Law text does not define when that protection ends.
- **Corrected interpretation:** register §4.9.
  - The persistent "latch" is withdrawn.
  - It is replaced by a provisional **K4 ASSUMPTION** covering activation, retention and end conditions, including when the batter intentionally leaves the ground.
- **Scenarios:** VS-L-037 to VS-L-040.
  - VS-L-039 (turning for a further run) is marked **DISPUTED** pending expert umpiring guidance (Q-L-05).
- **Further independent review:** yes, including from an umpiring perspective in the umpiring work package.

### F-009 — Premature physics commitments
- **Status:** Accepted.
- **Evidence:** this is a governance matter — Directive §4–§7, REQ-046 and CM-012 §2. v0.1 §3.9 proposed rigid-body modelling for the wicket.
- **Corrected interpretation:** that proposal is withdrawn. Register §8 records analytical, event-based and physics-based options for each concern, with evaluation criteria tied to RH-1 (Intel N150) and determinism. Decision D-010 defers the choice to G2/G3.
- **Further independent review:** no (governance).

### F-010 — Validation scenario structure
- **Status:** Accepted.
- **Evidence:** this is a process requirement.
- **Corrected interpretation:** `law-validation-scenarios.md` §1 has the template with all 13 required fields (verification is recorded as V0–V3). 44 scenarios (VS-L-001 to VS-L-044) are specified as research-stage specifications, not tests.
- **Further independent review:** yes.

## 3. Self-audit defects (additional)

| ID | Defect in v0.1 | Correction (v0.2) |
|---|---|---|
| SA-01 | 18.4: missed that a boundary from an overthrow or wilful act does **not** excuse short running (18.4.2) | §3.7 |
| SA-02 | 18.13 described as three fielder-decided cases; under 41.5 the **batters** decide (18.13.3) | §3.6 |
| SA-03 | "Distraction No ball stands" attributed to 21.6; the correct clause is 21.11.2 (revoked unless the No ball was under 21.6) | §3.3, §4.5 |
| SA-04 | 21.5.2 summary missed "grounded or raised" and the middle-stump-line condition; A.9.6 (first contact) omitted | §4.5, §3.10; VS-L-016 |
| SA-05 | 20.4.2.4 misdescribed as keeper-specific; the condition is bails falling without intervention by **any** player or their equipment | §4.4 |
| SA-06 | "Finally settled" omitted the bowler's-end umpire's determination (20.1.2, 20.2) | §3.1; VS-L-034 |
| SA-07 | 31.3 (an appeal survives the call of Over if Time has not been called) and 31.8 (withdrawal of appeals) omitted | §4.10 |
| SA-08 | LBW projection called a free K4 choice; 36.2.3 prescribes continuation of the pre-interception path | §4.15 |
| SA-09 | Bowler credit shown as "pending". The Laws only state **absence** of credit (34.5, 37.6, 38.6, 40.2); positive credit is not in the Laws | §6; routed to CMKB-14 |
| SA-10 | Run out: 38.4 (which batter is out), the 38.3 sub-cases and 38.5 runner rules omitted | §4.17 |
| SA-11 | No cross-cutting rules: 2.13.2.2 simultaneous contraventions, 18.11/18.12 ends, A.11 disallowed vs not scored, 18.2 penalties when runs are disallowed | §3.1–§3.7 |
| SA-12 | Fielding-side provisions that affect delivery legality were missing: 27.1, 27.4, 27.5, 27.6, 28.2, 28.3, 28.4, 28.5, 28.6, 41.4, 41.5 | §3.8, §3.9; VS-L-042 to VS-L-044 |
| SA-13 | "New in 2026" claims taken from SRC-002 were presented as fact | Marked V0 until diffed against the 2022 edition (§2, §7) |
| SA-14 | "VERIFIED-pending" conflated evidence type with verification status | CM-012 §3a introduces verification levels V0–V3; register entries are V1 |

## 4. Response to review §3 and §4

- **Evidence classification (§3):** accepted. CM-012 now separates the evidence label (what kind of support a statement has) from the verification level:
  - V0 — primary-source extraction;
  - V1 — internal verification;
  - V2 — independent verification;
  - V3 — Founder approval.

  The K1–K6 categories are unchanged.
- **Event-based adjudication (§4):** researched in RN-001. No architecture is selected; D-011 schedules a comparative experiment for G2.

## 5. Remaining uncertainties

- Q-L-01 to Q-L-05, listed in `law-validation-scenarios.md` §3.
- ICC playing-condition divergences (Q-003, WP-10).
- Several judgement proxies — settled ball, reach envelope, control of movement, inadvertent contact, genuine attempt — depend on the umpiring work package (CMKB-11).
