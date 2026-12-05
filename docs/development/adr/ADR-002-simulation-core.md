# ADR-002 — Engine-agnostic simulation core

| Field | Value |
|---|---|
| Status | **Decided** (reversible; Lead Engineer, CM-000O §12) |
| Date | 2026-12-01 |

## Decision

All cricket rules and physics live in `game/src/sim`. It is pure TypeScript with no DOM, rendering or wall-clock access:

- a fixed-step (240 Hz) RK2 point-mass ball (CMKB-08 option B);
- impulse bounce with friction;
- vector Magnus;
- swept bat contact;
- a numerical aim solver;
- the match state machine with an append-only event log.

The renderer reads state and draws it, and never decides outcomes. Inputs enter as timestamps on the simulation timeline.

## Why

- **Engine independence:** the rendering choice (ADR-001) can change without touching the rules or the physics.
- **Testability:** headless unit tests (Vitest) run in CI and in Node.
- **Multiplayer readiness:** the same code can run on a server for authoritative re-simulation (M8; EXP-006 decides the determinism strategy).
- **Gameplay control:** a general physics engine adds little for one ball. It makes cross-browser reproducibility harder and hides the parameters we need to tune.

## Evidence

- EXP-001: RK2 at ≤ 1/60 s converges to about 1 mm; the cost per delivery is negligible.
- EXP-003A/004A: the model produces readable swing, turn and contact behaviour. A human playtest is pending (PT-01).
- Review 10 fixes are built in: ball radius in contact (PHY-003), swept collision (PHY-007), vector Magnus (PHY-005), friction-bounded bounce (PHY-006), numerical aim (CTL-004), one-penalty bat chain (CTL-002).

## Consequences

- We own collision code for the bat, stumps, fielders and ground. Each critical test has unit tests.
- Characters and animation (M2+) are driven **from** sim state.
- Cross-device float determinism is not assumed. EXP-006 measures it before M8.
