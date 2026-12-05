# VS-001 — Vertical Slice Roadmap

| Field | Value |
|---|---|
| Authority | CM-000O "Commence Game Development" (D-023, APR-014) |
| Goal | The Founder plays **a complete short-format match**, start to finish, in a desktop browser |
| Milestones | M1–M10 are **planning milestones, not governance gates** |
| Updated | 2026-12-01 |

## Principles

- **Playable builds early and often.** Each milestone ends with something the Founder can play.
- **Engine-agnostic simulation core** (`game/src/sim`, ADR-002). Rendering, input and audio sit on top and can change without touching the rules or the physics.
- Experiments (EXP-003A/A.1/004A) **inform** the code; they are never copied in without review. The core is a reviewed re-implementation.
- Every unvalidated number is `PROVISIONAL` in `params.ts` (or next to the code that uses it) and is configurable.
- PT-01 and the PR reviews run in parallel and block only the work that depends on their findings.

## Milestones

| Milestone | Deliverable | Status |
|---|---|---|
| **M1 — Game foundation** | Sim core (flight, bounce, bat contact, match engine, event log) with tests; engine decision (ADR-001); app shell (Vite + TS); 3D ground, pitch and cameras; fixed-step game loop with timestamped input | **In progress.** Sim core and match engine started (24 tests). ADR-001 awaits the Founder |
| M2 — Playable nets | Bowl and bat in 3D with simple animated cricketers; one camera per role; bat/ball/stumps audio | In development: first playable (see `M2-notes.md`) |
| M3 — Playing XI | Fielders and keeper: positioning, interception, catching, throwing; running (call, complete, cancel); run outs | In development: first playable (see `M3-notes.md`) |
| M4 — First match | Match setup → toss → two innings → result. Scoreboard (runs, wickets, overs, target); essential dismissals (bowled, caught, run out, stumped; LBW in precision-umpire mode); basic AI opposition; pause and results | — |
| M5 — Cricket intelligence | Better AI batting, bowling and captaincy; visible player characteristics | — |
| M6 — Venue diversity | 3–4 contrasting pitch and ground profiles (CMKB-07); asymmetric boundaries | — |
| M7 — Broadcast experience | Camera director, replays from the event log, score graphics, crowd and commentary foundations | — |
| M8 — Multiplayer | Human vs human online, server-authoritative (EXP-006 findings) | — |
| M9 — Optimisation | Physical N150 (RH-1) measurement and fixes | — |
| M10 — Alpha | Integrated, independently reviewed build | — |

## Minimum architecture decisions

| Decision | Type | Status |
|---|---|---|
| ADR-001 rendering engine and framework | **Consequential** → Founder | **Proposed** (recommendation: Three.js) |
| ADR-002 engine-agnostic sim core in TypeScript, fixed step, custom cricket physics (no general physics engine for the ball) | Reversible → Claude | **Decided** |
| Language and build: TypeScript + Vite + Vitest | Reversible → Claude | Decided (part of ADR-002) |
| Networking model (server-authoritative, lockstep or hybrid) | Consequential → Founder | Deferred to M8, informed by EXP-006 |
| Persistence and back end (career, world) | Consequential → Founder | Deferred (product expansion) |

## Extensibility kept, not built

- The event log supports replays, analytics and broadcasting later.
- Match config supports any overs count (T20/ODI now; multi-day later).
- Teams are data (original fictional sides).
- Venue profiles are data (CMKB-07 schema).

No career, manager, tournament or online infrastructure is built before the core match is fun (review 07 §6).
