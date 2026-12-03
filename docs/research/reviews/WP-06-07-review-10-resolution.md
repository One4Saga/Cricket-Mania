# WP-06/07 — Review 10 resolution (CTL-001–CTL-010)

| Field | Value |
|---|---|
| Review | Independent review 10 (ChatGPT): RN-003 v0.2 at `2bd727e` |
| Method | Each finding checked against RN-003's text and, for CTL-004, against the EXP-003A harness code |
| Outcome | **10/10 accepted.** CTL-004 is partly already addressed in code: the harness solves targets numerically, but RN-003's text wrongly said "closed form" |

| ID | Verified against | Disposition | Change |
|---|---|---|---|
| CTL-001 | E7 row and §2.3 said "impossible" | **Accepted** — overstated | Restated as an accessibility, playability and fairness question |
| CTL-002 | §2.3: q = f(timing error) on top of the physics | **Accepted** — real double-penalty risk | One chain: input → bat motion → contact geometry → physics; no extra quality multiplier |
| CTL-003 | §2.1 | **Accepted** | A visible = authoritative consistency table |
| CTL-004 | §3.1 table vs `physics.js` `solveRelease` (numerical shooting, 5 mm tolerance) | **Accepted** (text fixed; the code was already correct) | §3.1 now states the numerical inverse |
| CTL-005 | §2.2 leave metric | **Accepted** | Labelled a simplified metric |
| CTL-006 | §2.3 assists | **Accepted** | Assistance profiles per mode |
| CTL-007 | §2.3 timestamps | **Accepted** | Client timestamps are untrusted in competitive play; G2 research; doesn't block local prototypes |
| CTL-008 | §3.1 variation | **Accepted** | Human execution only in early experiments; attributes and stochastic execution later |
| CTL-009 | §2.1 phases | **Accepted** | Late adjustment allowed at a cost |
| CTL-010 | §4 | **Accepted** | Same deliveries, equal practice, counterbalanced order |

**Status:** RN-003 v0.3. No control system is selected.
