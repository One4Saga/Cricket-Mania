# WP-04/05 — Review 10 resolution (PHY-001–PHY-010)

| Field | Value |
|---|---|
| Review | Independent review 10 (ChatGPT): CMKB-08 at `734343a` and EXP-001 source |
| Method | Each finding checked against the PR's own text and code before any change (CLAUDE.md) |
| Outcome | **10/10 accepted.** One code defect (PHY-003) fixed and EXP-001 rerun; the rest are wording, scope and gap clarifications |

| ID | Verified against | Disposition | Change |
|---|---|---|---|
| PHY-001 | CMKB-08 §3 claimed that "speed matters only through the regime" | **Accepted** — overstated | Restated as a conditional first-order approximation, with the effects it ignores listed |
| PHY-002 | §2 table: reverse swing as a sign flip past a wear threshold | **Accepted** | A continuous regime model; a manual reverse-swing test condition is allowed for prototypes |
| PHY-003 | `exp001.py` lines 30/40/128/135 used `z > 0` with D = 72 mm | **Accepted — a real defect** | Convention defined (position = ball centre; contact at z = R). EXP-001 fixed and **rerun**: conclusions unchanged (closed form 70 cm; RK2 at 60 Hz 0.11 cm). The EXP-003A harness already used z = R |
| PHY-004 | README and CMKB-08 said "sub-centimetre accuracy" | **Accepted** | "Numerical convergence" separated from "physical model error" and "gameplay suitability" |
| PHY-005 | EXP-001 used a fixed vertical spin term | **Accepted** | G-08-08: vector Magnus model. (The EXP-003A harness already uses ω̂ × v̂) |
| PHY-006 | §4: "high μ grips (more turn)" | **Accepted** | Impulse model with slip, the friction bound and the sliding→rolling transition; "more μ ≠ more turn" stated |
| PHY-007 | No swept collisions specified | **Accepted** | G-08-07. A 140 km/h ball moves ~16 cm per 1/240 s step. Swept tests are used from EXP-004A |
| PHY-008 | §1 row 9 | **Accepted** | A swept stump test plus a separate logical wicket state (Law 29); hitting ≠ broken |
| PHY-009 | Python timings | **Accepted** | Labelled preliminary; G-08-09 lists the measurements needed on RH-1 |
| PHY-010 | VS-P-006 required bit-identical paths | **Accepted** | Aligned with D-022 / EXP-006: identical authoritative outcomes; trajectories within validated tolerances |

**Status:** CMKB-08 v0.2. Production physics is **not** approved; all coefficients remain provisional.
