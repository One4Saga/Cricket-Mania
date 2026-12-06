# Decision Log (Architecture & Project Decisions)

| Field | Value |
|---|---|
| Status | Living document |
| Maintainer | Claude (Lead Engineer) |
| Updated | 2026-11-30 |

Statuses: `Approved` · `Proposed` · `Superseded` · `Rejected`. Each decision records its alternatives.

| ID | Date | Decision | Alternatives considered | Status |
|---|---|---|---|---|
| D-001 | 2026-11-30 | First release targets PC/laptop browsers with keyboard + mouse. Mobile/touch deferred but must not be blocked architecturally. | Mobile in MVP; mobile-first | Approved (Founder) |
| D-002 | 2026-11-30 | Founder's laptop (DTM-1: HP, Ryzen 5000-series, AMD integrated graphics, 16 GB) is the **development** machine. It is not valid evidence for minimum-hardware performance. | Use DTM-1 with a calibration factor (original v0.2 proposal, superseded by D-003) | Proposed (revised) |
| D-003 | 2026-11-30 | Minimum reference hardware RH-1 is an Intel N150 system (24-EU integrated graphics, 8 GB RAM, single-channel memory). This replaces the UHD 620 reference in CM-001 v0.2. | Intel 8th-gen U-series with UHD 620 | Approved (Founder, via Directive §2) — values Provisional |
| D-004 | 2026-11-30 | The Git repository One4Saga/Cricket-Mania is the single source of truth from 2026-11-30. The Claude Project holds a read-only mirror, refreshed at the end of each work package. Work packages are delivered on branches with pull requests for Founder approval. | Keep documents in the Claude Project until G0 close (original proposal) | Approved (Founder) |
| D-005 | 2026-11-30 | Adopt knowledge categories K1–K6 and evidence labels from CM-012 §2–3 for all research. | Free-form notes | Proposed |
| D-006 | 2026-11-30 | Data formats: Markdown (human), TOON (LLM-facing), JSON + schema (canonical machine data from G3). | JSON everywhere | Proposed |
| D-007 | 2026-11-30 | Gate amendments: G2 includes a determinism and networking spike; Founder playtests at G5–G8; minimum-hardware measurement from G3; G0 time-boxed. | Original CM-000 sequence (as listed in Directive §11) | Proposed (see Q-005) |
| D-008 | 2026-11-30 | G0 covers all 12 CMKB domains with the full 15-section template, at graded depth (D3/D2/D1) by simulation impact. | Equal full depth for all domains; Tier A only | Proposed |
| D-009 | 2026-11-30 | Acquire a physical N150 test device before G3 starts (e.g. a GMKtec NucBox G3 Plus, 8 GB configuration). | Wait until G11; rely on DTM-1 calibration | Proposed |

| D-025 | 2026-12-01 | **Batting balance and gameplay direction (review 20).** (1) Computer batter balance: research published anticipation, recognition, reaction, footwork-initiation and visuomotor-correction times, then tune through human playtesting; never restore behaviour that used future information or retroactive movement. (2) Sixes must be achievable against pace, swing, seam, slower balls, finger spin and wrist spin through distinct, physically credible techniques (lofted drives, pull, hook, slog sweep, pick-up, advancing to spin); investigate shot families, swing geometry and timing windows before touching power values; no power bonuses. (3) Situational computer-batter aggression and individual batting styles approved, using the same mechanics as human players. (4) Hidden AI advantages prohibited. (5) Gameplay tuning permitted when transparent and configurable; difficulty presets (Casual → Simulation) to be investigated; competitive play uses shared settings; better hardware must not confer an advantage. (6) Timing windows must not be needlessly narrow; investigate input timing, refresh rate, latency and simulation rate. (7) Visual development continues immediately. | Wait for research before any development; accept the current narrow six window | Approved (APR-016) |

| D-026 | 2026-12-05 | **Visible progress in the playable game (review 21).** Establish VIG-001, a separate experimental playable build with the improved skeletal characters in the existing game; it must not overwrite the M5 baseline and is not production acceptance. Begin PERF-V progressive full-field measurements now, keeping software-renderer results distinct from N150 hardware. Approve experimentally: perfect ±8 ms and good ±25 ms timing bands; independent loft intention; information-limited AI anticipation (verify what each source measured before replacing the 120 ms correction delay); situational aggression; player attributes that act through mechanics only. | Keep refining characters in isolation; production integration | Approved (APR-017) |

## Founder approvals

| ID | Date | Item approved | Recorded by |
|---|---|---|---|
| APR-001 | 2026-11-30 | D-001 (PC/laptop first) | Claude |
| APR-002 | 2026-11-30 | Foundational Directive v1.0 issued (incl. N150 minimum benchmark, 60 fps target) | Claude |
| APR-003 | 2026-11-30 | D-004 (repository as single source of truth; initial commit to `main`) | Claude |
| APR-016 | 2026-12-01 | D-025: Founder development direction after M5 slice 3 (Sagar Joshi, attachment 2026-12-01 19:25, review 20) | Claude |
| APR-017 | 2026-12-05 | D-026: Founder development direction, review 21 (Sagar Joshi, attachment 2026-12-05 19:54) | Claude |
