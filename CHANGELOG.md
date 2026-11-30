# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-11-30 — WP-15 review 05 resolution (FMT-001–010)

### Changed
- CMKB-12 v0.2: quotas corrected (only N mod 5 bowlers get the extra over); Super Over eligibility corrected (batters barred from all later Super Overs, bowlers only from the next); minimum-overs exceptions; Appendix G re-assessed as a scope-limited editorial carry-over (SA-F-01 kept); tie-breaks relabelled competition defaults; free hit and over clock completed; integer ball counts canonical.

### Added
- §4.5 T20I addendums; SA-F-02 (Super Overs excluded from NRR); VS-X-010–013; SRC-036 (T20 World Cup 2026 playing conditions); `docs/research/reviews/WP-15-review-05-resolution.md`.

## 2026-11-30 — CMKB-12 Formats and Competition Regulations v0.1 (G0 · WP-15 part 1)

### Added
- `docs/cmkb/CMKB-12-formats.md`: men's ODI/T20I matrix (quotas, overs-per-hour, minimum overs, powerplays, free hit, over-rate clock, ties, points, tie-breaks); Super Over procedure including repeats; NRR with its DLS adjustments; reserve day; an internal ODI inconsistency (Appendix G 5 overs vs 13.7.2.2.3 20 overs) with simulation assumption SA-F-01; the REQ-069 layer mapping; VS-X-001–009.

## 2026-11-30 — Umpiring, DRS and scoring v0.2 (review 04)

### Changed
- Primary sources switched to the ICC October 2026 Test, ODI and T20I conditions (SRC-032–034); SRC-026 marked superseded; format and version matrix; "pitching" → "landing" (Landing Zone).
- DRS-001–005 research (meaningful review without arbitrary errors; numerical vs official tolerances; latency; evidence withholding; threshold scenarios VS-R-010–015).
- ICC signals added; 11-step appeal and review workflow; VJD rights wording corrected (SCR-002); rights analysed by layer.

### Added
- `docs/research/reviews/WP-14-review-04-resolution.md`; SRC-032–SRC-035.

## 2026-11-30 — Umpiring, DRS and scoring v0.1 (G0 · WP-14 part 1)

### Added
- `CMKB-11-umpiring.md`: officials, jurisdiction matrix, signals register, referral defaults, the seven-layer adjudication model, umpiring modes (precision / human-like / traditional), VS-U-001–006.
- `CMKB-13-review-system.md`: ICC ODI DRS protocol (July 2025) — review types, the 15 s rule, allocation and outcome categories, LBW zones and Umpire's Call, the 300/250/40 cm rule, evidence defaults, VS-R-001–009.
- `CMKB-14-scoring-statistics.md`: structure; bowler-credit finding; DLS and VJD status with the IP and licensing position OPEN.
- SRC-026–SRC-031.

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
