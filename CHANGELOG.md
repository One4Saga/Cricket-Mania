# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-01 — EXP-003A.1 comparison variants (review 09)

### Added
- `experiments/gameplay/EXP-003A.1-variants/`: one variable per variant (A baseline · B/C restitution · D eye height · E1/E2/E3 camera positions · F pace backspin lift); a seed-controlled identical ball sequence; physics byte-identical to the baseline. Emergent finding: backspin lift makes the ball land flatter and arrive lower at the same pitching point. For use after the Founder's baseline playtest.
- Review 09 recorded.

## 2026-12-01 — EXP-003A: baseline preserved; playtest protocol; bounce investigation (review 08)

### Added
- Baseline preserved at `3066f21` (branch `baseline/exp-003a`); harness files unchanged.
- The review 08 playtest protocol and a 13-item scorecard in the README; the three-objective tuning principle (credibility, readability, enjoyment).
- `bounce-analysis.js`: the low bounce comes mainly from using a vertical drop-test restitution for an oblique impact (e 0.48 → ~0.6 is a tuning candidate), plus a perception effect from camera height. Spin has no effect on fast-ball bounce in the current model. No change until after the playtest.
- SRC-055–SRC-058; review 08 recorded.

## 2026-12-01 — EXP-003A bowling nets (first playable harness)

### Added
- `experiments/gameplay/EXP-003A-bowling-nets/`: a disposable browser harness (APR-013). Facing trials with a confusion matrix (straight pace, outswinger, off-break, slower ball) and a bowling mode (pitch-map target, release-timing execution, trajectory feedback). Physics per CMKB-08 option B; frame-rate-independent rendering; timestamped input; seeded and deterministic. Headless check included. Awaiting the Founder playtest.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
