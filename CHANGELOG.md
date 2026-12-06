# Changelog

All notable changes to Cricket Mania are recorded here. Dates are UTC+2 (Gaborone).

## 2026-12-06 — Correctness: the rendered world was mirrored; right-armers bowled round the wicket
- `coords.ts`: the sim's +y (a right-hander's off side) is the bowler's LEFT (Wikipedia, "Off side"). The mapping is now a rotation, not a mirror. Every scene since M1 had been drawn mirror-imaged.
- Bowlers now release over the wicket (ICC App. A 9): right-armers on the off side. They had been bowling round the wicket.
- Mouse line, bowling target and A/D keys go through `fromThree` and the camera projection; the classic bowler's trunk sign is fixed.

## 2026-12-06 — M5 slice 4 (CM-SIM-0.5): six-hitting mechanics, situational aggression, cheaper stage
- Loft intent (Q/E for players; situational for the AI), hands driving through the line, and the set-back along the swing direction (angled lofts no longer edge). Recalibrated to SRC-065.
- Computer batter: situational aggression and lofts into deep gaps. It now hits sixes through the same mechanics as players.
- Diagnostics: real fields and match phases in the computer-batter layer. Sixes at perfect timing 30 → 52%; misses from slightly early lofts 40% → 0.2%.
- Stage: the 30-yard circle is one instanced draw call instead of 64, and the crease lines are one mesh instead of 8.

## 2026-12-05 — Play fixes from the Codex review of PR #17 (pre-existing since M3)
- On a no-ball or free hit a catch no longer ends the play: it is possession, and running and run-outs continue (Law 21.17; free-hit playing condition 21.18.2). `PlayInput.catchDismisses`.
- Run-out end choice: the fielder now throws to the end with the larger margin, the batter more likely to be run out. Previously it chose the safer end. `chooseRunOutEnd()`.
- Regression tests fail on the old code and pass on the fix. 128 tests pass.

## 2026-12-01 — M5 slice 3 (CM-SIM-0.4): review 19 batting findings
- BAT-009: the loft comes from the visible bat face. The hidden collision-normal tilt is removed; a shot's loft is the point in the arc where the blade meets the ball.
- BAT-006: footwork is recorded with its decision time; the step cannot start before the decision plus 0.08 s (provisional).
- BAT-007: late line and height corrections act only after they were seen. The last look moved from after contact to one visuomotor delay before the expected contact.
- BAT-008/010: `npm run diag` produces outcome distributions (14,208 controlled balls, 900 computer-batter balls, venue and pitch variants), with a report in `docs/development/diagnostics/`.
- SIM_VERSION is now CM-SIM-0.4; 0.3 records are not physics-replayable. RISK-020 added.

## 2026-12-01 — M5 slice 2: review 18 (BAT-002…005, deflection, sixes)
- Fielders carry directional momentum; the bowler starts the play still moving in the follow-through. Defended balls are now collected by the bowler, not first slip (root cause traced; regression test).
- Continuous authoritative hands motion with the step (`handsXAt`, `frameAt`); footwork timing labelled provisional.
- SIM_VERSION → CM-SIM-0.3; older records keep their scores and are not re-simulated (tested).
- AI late adjustment can no longer move a swing that has started or start one before its reaction limit (property test).
- Loft swing calibrated to measured power-hitting bat speed (SRC-065): sixes now possible from physics alone.

## 2026-12-01 — M5 slice 1: footwork
- Front/back-foot contact geometry in the bat model (`ShotInput.foot`, `BAT.contactX`); AI footwork from its read of the length; W/S controls and a footwork assist; `batterMotion()` animation interface; 5 new tests (118 total).

## 2026-12-01 — M4 first playable: a complete match
- Main menu, six fictional teams, overs 1–20, seeded toss with bat/bowl choice, line-ups, both innings with roles reversed, innings break with target, chase HUD, result (win/loss/tie), full scorecard derived from the event log, rematch.
- Settings (camera, resolution, shadows, performance readout, sound, assists) persisted per browser; predictable pause (P/Esc, button, tab hidden) that freezes the delivery clock and blocks input.
- `sim/teams.ts`, `sim/scorecard.ts`, `client/session.ts`; 7 new tests (113 total).

## 2026-12-01 — M3 first playable (fielding and running)

### Added
- `sim/field.ts`: named polar field positions, presets, fielder traits; `sim/play.ts`: a deterministic, chronological fielding and running play with human calls.
- Catches, drops, ground fielding, fumbles, keeper takes, throws, direct hits, overthrows, run outs, byes; Laws 16.6.1, 18.8–18.12 and 19.8 applied.
- Match engine: run-out ends from `crossed` (Law 18.12.1). `outcomeFromPlay()`.
- Client: instanced fielders, running batters, throw/catch/run poses, a live play ticker, field selection (G), running calls (R/X), auto-running option.
- AI batter: aims into gaps; last look about 120 ms before contact; observed swing; timing modulation.
- Performance overlay: simulation and animation cost, heap. 106 tests.

### Changed
- Outfield roll drag `rollA1` 0.03 → 0.018 (PROVISIONAL). `RULES_VERSION` → CM-RULES-0.4.
- PHY-012: boundary decided by the rope crossing within the play; PHY-013: a slow ball onto the stumps leaves the bails on.

## 2026-12-01 — M2 first playable (bowling and batting)

### Added
- Bowl mode: pitch-map aiming, delivery choice, front-foot timing that drives execution (`sim/bowling.ts`), bowler changes.
- A computer batter with perception, action reading, judgement, situation awareness, memory, reaction and motor limits; no privileged trajectory (`sim/batterAI.ts`).
- Umpire calls: front-foot and above-waist no-balls, wides by the ICC guideline (`sim/umpire.ts`); not out off a no-ball or on a free hit.
- An articulated figure rig with procedural bowling actions (five roles, both arms) synchronised to release; batter stride and follow-through; umpire signals.
- Synthesised bat, edge, block, pitch, stumps, umpire-call, appeal and boundary sounds. Cameras: behind the bowler, pitch-map aiming, side-on review.
- 94 tests (release synchronisation, umpire, bowling execution, AI behaviour and fairness).

## 2026-12-01 — M1 review 13 residuals

### Fixed
- Runtime validation of configs and outcomes; players carry unique ids (MCH-006).
- A run out after the winning run is disregarded (Law 16.6.1) (MCH-007, part).
- `MatchRecord` + version-checked `reconstruct` (MCH-008); optional frozen physical `trace` per event (MCH-009).
- Delivery clock keeps a pause history; pause-boundary input tests (CTL-014). 74 tests.

## 2026-12-01 — M1 review 12 corrections

### Fixed
- Match engine: free-hit carry-over on wides and no-balls; a permitted-dismissal matrix from Laws 21.17 and 22.9 and FPC 21.18.2; dismissed-batter identity fixed at delivery; full validation before mutation (rejected input leaves state unchanged); frozen event snapshots with rules and sim versions; `reconstruct()`.
- Contact search bounded by the ball reaching the stumps (PHY-011).
- Client: delivery clock with settings locked per ball; input accepted against the delivery timeline; pause while the tab is hidden; scorecard uses player names.

### Added
- `src/sim/clock.ts`; fast-check property tests; 66 tests total. Resolution record `docs/research/reviews/M1-review-12-resolution.md`.

### Documented
- PHY-012 (boundary approximation) and PHY-013 (stump contact ≠ legally broken wicket) as M1 placeholders.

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
