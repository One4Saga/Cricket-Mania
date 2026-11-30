# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-11-30 — MCC request withdrawn; simulation assumptions SA-L-01–04 (CM-000F)

### Changed
- `MCC-interpretation-request-01.md` renamed to `IA-01-law-19-airborne-boundary.md`. The draft message is removed (**not sent**, per the Founder directive CM-000F). The Law questions stay OPEN, a practical-significance assessment is added, and simulation assumptions SA-L-01–04 (K4) are set.

## 2026-11-30 — Law 19 interaction analysis and MCC request (WP-02 part 1)

### Added
- `docs/research/MCC-interpretation-request-01.md`: analysis across Laws 19.4/19.5/19.7/19.8/20.1/33.2/33.3; four questions for MCC; draft message (not sent; Founder approval required).
- VS-L-046 (relay-catch timing); Q-L-06, Q-L-07.

## 2026-11-30 — Laws Register v0.2.1 (WP-02 part 1)

### Added
- VS-L-045 pure boundary save (four variants).
- Statement-class table in the Laws Register: official requirement, open interpretation (OPEN), assumption, gameplay proposal, implementation decision.
- SRC-009 (MCC "explained"), SRC-010 (ESPNcricinfo, June 2025).

### Changed
- Q-L-02 (boundary value on a 19.5.2 breach) is now an **open interpretation**. Readings R1 and R2 are recorded; an MCC interpretation is to be sought; neither reading is encoded.
- SRC-003 read in full: MCC confirms ICC adopted the 19.5.2 change before the 2026 edition.

## 2026-11-30 — Laws Register v0.2 (G0 · WP-02 part 1, review 01 remediation)

### Changed
- `docs/cmkb/laws-register.md` → v0.2. Every K3 entry re-verified against the extracted SRC-008 text (V1). F-001–F-010 resolved. 14 self-audit defects corrected. New cross-cutting rules section (§3). Implementation commitments removed (§8).
- CM-012 §3a: verification levels V0–V3 replace "VERIFIED-pending".
- Source Registry: SRC-008 hash and extraction method; SRC-002 reliability note.

### Added
- `docs/cmkb/law-validation-scenarios.md`: F-010 template and VS-L-001–VS-L-044.
- `docs/research/RN-001-event-based-adjudication.md`.
- `docs/research/reviews/`: review 01 directive and resolution record.
- RISK-013; D-010, D-011.

## 2026-11-30 — Laws Register v0.1 (G0 · WP-02 part 1)

### Added
- `docs/cmkb/laws-register.md`: index of all 42 Laws (2026 edition), with relevance, depth and 2026 changes; full paraphrased entries for Laws 17–23, 29–40, 24.2.1 and 25.8; Laws 4–8 dimensions (TOON); dismissal matrix; simulation-relevant 2026 changes; open items.
- SRC-008 (MCC Laws 4th Edition full text).

### Changed
- CMKB-00 index status; SRC-002 marked as read.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
