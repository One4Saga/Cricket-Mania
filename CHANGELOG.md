# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-01 — PT-01 playtest sheet; baselines frozen (review 11)

### Added
- `docs/research/playtests/PT-01-founder-playtest.md`: the 7-stage order, the combined 22-item scorecard, satisfaction moments and evidence levels.
- Baselines frozen as branches: `baseline/exp-003a` (3066f21), `baseline/exp-003a1` (48ae1be), `baseline/exp-004a` (c326e4b).
- EXP-004A README: the contact types the model can and cannot yet produce; outcomes labelled as configuration observations. Review 11 recorded.

## 2026-12-01 — EXP-004A batting harness (review 10)

### Added
- `experiments/gameplay/EXP-004A-batting/`: a disposable batting harness. Mouse sets the line, keys set the aim, click timing drives a swing; drive, lofted drive, defend (soft hands) and leave against the four EXP-003A deliveries.
- One chain, one penalty: input → bat motion → swept contact geometry (ball radius) → impulse (effective mass from bat MOI, SRC-012) → flight. Drawn bat = authoritative geometry. Simplified scoring targets; configurable camera; synthesised audio; JSON export.
- `check.js` and a headless end-to-end check. Awaiting the Founder playtest.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
