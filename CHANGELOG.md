# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-01 — Review 10 applied to WP-04/05 (PHY-001–010)

### Fixed
- EXP-001 ground contact now uses the ball's radius (position = centre; contact at z = R). Rerun: conclusions unchanged.

### Changed
- CMKB-08 v0.2: swing speed-independence qualified as conditional; continuous reverse-swing regime; coordinate convention and collision geometry separated from flight; numerical vs physical accuracy distinguished; impulse-contact turn qualified; logical wicket state; VS-P-006 aligned with D-022.

### Added
- Gaps G-08-07 (swept collisions), G-08-08 (vector Magnus), G-08-09 (performance evidence); review 10 and its resolution recorded.

## 2026-12-01 — Independent review request

### Added
- Review request for the independent advisor (R1 exhaustive, R2 sampled; experiment reproduction).

## 2026-12-01 — WP-04/05 ball physics, part 1

### Added
- `docs/cmkb/CMKB-08-ball-physics.md` v0.1: ball lifecycle with the minimal model and class per stage; a 9 + 3 number release and ball state that generates all delivery variations without scripted trajectories; the speed-independent swing relation (SRC-011); a pitch-contact model (e_n, μ, σ); model options A–D; gaps G-08-01–06; VS-P-001–007.
- `experiments/physics/EXP-001-flight-model-fidelity`: a closed form errs by up to 71 cm in length; RK2 at 60 Hz is within 1 cm; flight cost is negligible.
- SRC-037–SRC-040.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
