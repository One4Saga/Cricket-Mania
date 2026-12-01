# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-01 — M1 playable build (Three.js, APR-015)

### Added
- `game/src/client`: a Three.js presentation layer — an original procedural oval (field, rope, 30-yard markers, pitch, creases, stumps, stands, sightscreens), placeholder cricketers, the bat drawn from the authoritative frame, batting and broadcast cameras plus a shot-follow camera, HTML HUD, a timestamped input path, a fixed-step loop, synthesised audio, a perf overlay and a resolution scale.
- `game/src/sim/adjudicate.ts`: delivery + shot → bowled / played on / four / six / runs (simplified zones until M3) → match outcome.
- An architecture separation test (the sim core may not use DOM, rendering, wall-clock or `Math.random`).
- 30 unit tests; Vite build; `game/README.md`. ADR-001 approved (APR-015).

## 2026-12-01 — M1 game foundation started (CM-000O)

### Added
- `game/`: TypeScript + Vitest project. Engine-agnostic sim core (`src/sim`): fixed-step RK2 ball flight, friction-bounded bounce, vector Magnus, delivery types including inswinger and leg-break, numerical aim solver, swept bat contact and impulse, and a match engine (overs, strike, extras, free hit, bowler quota and consecutive-over rule, dismissals, innings, target, result) with an append-only event log.
- 24 unit tests (`npm run check`: typecheck + tests).
- `docs/development/VS-001-vertical-slice-roadmap.md`; ADR-001 rendering engine (**Proposed**: Three.js, Founder decision); ADR-002 simulation core (**Decided**, reversible).

## 2026-11-30 — Repository established (G0 · WP-01)

### Added
- Governance: CM-000 Project Framework, CM-000A Foundational Directive v1.0, CM-001 Project Charter (draft v0.3), CM-012 Development Governance Framework (draft v0.1).
- Registers: Requirements (REQ-001–REQ-051, Q-001–Q-006), Risks (RISK-001–RISK-012), Decisions (D-001–D-009, APR-001–APR-003), Sources (SRC-001–SRC-007).
- Research: G0 Research Plan (draft v0.2).
- Knowledge base: CMKB-00 index and domain template.
- Root: README, interim CLAUDE.md (v0.1), .gitignore.

### Decisions
- D-004 approved: this repository is the single source of truth; the Claude Project is a read-only mirror.
