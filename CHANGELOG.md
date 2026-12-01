# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-01 — Game development authorised (CM-000O, D-023, APR-014)

### Added
- CM-000O "Commence Game Development" recorded; D-023; APR-014.

### Changed
- CLAUDE.md v0.6: development phase; `game/` for production code; ADRs for consequential architecture.

## 2026-12-01 — Founder approvals (APR-013) and the G0 exit criteria v0.3

### Changed
- D-022, D-015 and D-009 (revised) approved by the Founder (APR-013). PV-001 v0.3 approved. EXP-003 to EXP-008 approved as disposable research harnesses. Review order now includes PR #8.
- G0 exit criteria v0.3: review 07 clarifications (harnesses may establish models before G0 closes; review is per experiment; RH-1 needed for acceptance only; architectural investigation ≠ production architecture; extensibility without speculative infrastructure); incremental milestones EXP-003A–C and EXP-004A–C; timing and hardware fairness.
- G0 plan §8 superseded.

### Added
- REQ-081 (hardware fairness); review 07 recorded.

## 2026-12-01 — Review 06: product priorities and G0 exit amended

### Changed
- PV-001 v0.3 §0: a two-axis register (strategic importance vs implementation phase); ground geometry is Essential; cinematic broadcasting is considered in architecture planning.
- G0 exit proposal v0.2: prototype- vs production-sufficient research; bat–ball, controls and simplified fielding added to the exit set; EXP-003/004/006 amended; EXP-007 (integrated gameplay) and EXP-008 (cinematic presentation) added.

### Added
- D-022 (Recommended, awaiting Founder approval); review 06 recorded in `docs/research/reviews/`.

## 2026-12-01 — Product directions summary; G0 exit proposal

### Added
- PV-001 v0.2 §0: product directions at a glance (Founder summary table), mapped to canonical homes and proposed classes.
- `docs/research/G0-exit-proposal.md`: "sufficient for prototypes" G0 exit criteria and the first playable research harnesses EXP-003 to EXP-006 (Founder decision required).

## 2026-11-30 — Gameplay First and product-vision directives (CM-000G–N)

### Added
- Directives recorded verbatim in `docs/governance/directives/`: CM-000G geography and environment, CM-000H ground geometry, CM-000I broadcasting and replays, CM-000J Test cricket, CM-000K career and manager modes, CM-000L-a/b championships, CM-000M Gameplay First, CM-000N gameplay completeness. Review 05 directive in `docs/research/reviews/`.
- D-019 (Gameplay First), D-020 (WP-09 expanded), D-021 (product vision recorded, design deferred past G0); APR-009–APR-012.
- REQ-073–REQ-080; RISK-018, RISK-019.
- `docs/product/PV-001-feature-backlog.md`: first-pass E/B/O/C/D classification (Recommended, awaiting Founder approval).
- G0 plan v0.4: §4.0 Gameplay First filter, §4.4 WP-09 scope, §4.5 CM-000N allocation; WP-04–09 marked primary.
- CLAUDE.md v0.5.

## 2026-11-30 — Founder public-research directive (CM-000F)

### Added
- CM-000F; D-018 and APR-008; REQ-072; CM-012 §9 (public sources only; simulation assumptions for unresolved interpretations); CLAUDE.md v0.4 rule 0.

### Changed
- REQ-070 and RISK-017: no licensing enquiries; alternatives or deferral.

## 2026-11-30 — Founder regulations directive (CM-000E)

### Added
- CM-000E; D-017 and APR-007 (WP-15 research scope); REQ-069–REQ-071; RISK-017; G0 plan §4.3 (WP-15 scope).

## 2026-11-30 — Founder leadership directive (CM-000D)

### Added
- CM-000D (explicit Founder instruction, Sagar Joshi); D-016 and APR-006; CM-012 §12a (decision rights and escalation).

### Changed
- Leadership titles and escalation criteria in README, CLAUDE.md (v0.3), Charter, CM-012 and the Foundational Directive (amendment pointer; original text preserved). D-012's role titles superseded by D-016.

## 2026-11-30 — GOV-009 and GOV-010

### Changed
- CM-012 §3b: R2 sample size n = min(N, max(10, ⌈0.2N⌉)) (GOV-009); risk class may be set per section, parameter or statement, and documents with any R1 content are never R2 as a whole (GOV-010).

## 2026-11-30 — Governance review (GOV-001–GOV-008) and D-015 refinement

### Changed
- CM-012: §3a verification levels (same text as PR #1); new §3b risk-based verification (R1 exhaustive, R2 sampled); §6 independent review now applies at every gate, by risk class (GOV-001); new §6a approval provenance (GOV-008); new §9a N/A sections.
- D-008 revised to 14 domains (GOV-003). D-015 rewritten with the reviewer's principles, including validated tolerances; status "Recommended (reviewer), awaiting Founder approval".
- REQ-013 clarifies that development hardware may be used for benchmarking but not for acceptance (GOV-005). REQ-061 adds tolerances. New REQ-067 and REQ-068.
- G0 plan: 5 weeks is a **maximum** allocation (GOV-007); WP-14 adds officials, the Spirit of Cricket, penalties and interrupted matches including DLS licensing; "dependencies limit conclusions, not learning".
- CLAUDE.md v0.2 (GOV-004); Charter DTM-1 wording.

## 2026-11-30 — G0 mandate update (CM-000B, CM-000C)

### Added
- CM-000B Progression Directive and CM-000C Umpiring Directive (Founder).
- D-012 (review roles; resolves Q-006), D-013 (CMKB-11/13/14), D-014 (parallel work packages), D-015 (adjudication principles, proposed); APR-004, APR-005.
- REQ-060–REQ-066 (umpiring, review and scoring); RISK-014–RISK-016.
- CM-012 §11a (parallel work and dependencies); dependency register in the G0 plan §5.

### Changed
- G0 Research Plan v0.3: 14 domains; WP-03 scope expanded; new WP-14 (umpiring, DRS, scoring); time-box 5 weeks.
- Charter v0.4, CM-012, CMKB index, CLAUDE.md and README updated for the roles and domains above.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
