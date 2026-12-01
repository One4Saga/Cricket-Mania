# M1 review 13 — resolution record (PR #11, `dev/m1-foundation`)

| Field | Value |
|---|---|
| Review | ChatGPT independent review 13, partial inspection of `650dc1d` (relayed by the Founder, 2026-12-01) |
| Instruction | Fix progressively; continue M2; no freeze. Not a merge approval |
| Tests | `npm run check`: typecheck + **74 tests**, run 2026-12-01 in the cloud workspace |

| ID | Sev. | Resolution | Evidence |
|---|---|---|---|
| MCH-006 | Medium | Configs and outcomes are now checked at runtime, not just by TypeScript types. Checks: safe integers with limits; `freeHit` and `noBall` must be booleans; unknown outcome fields are rejected; dismissal kinds are checked against `DISMISSAL_KINDS`; `fielder` must be a string; players carry **unique `id`s** as well as names; runs alongside a dismissal that voids them are rejected (Law 18.12, SIMPLIFIED). | Tests: unknown kind, string flag, unknown field, unsafe integer, caught with runs, duplicate id, string `freeHit` |
| MCH-007 | High (match acceptance) | **Partly done now.** Per Law 16.6.1 (SRC-008, paraphrased), the match ends when the winning run is completed. A run out recorded on that delivery after the winning runs is disregarded and noted. A boundary is credited in full (Law 16.6.3), which already held. **Deferred to M3, with running and fielding events:** runs completed before a catch that would have won the match (16.6.2), and finer ordering of events within a delivery. | Test: run out after the winning run |
| MCH-008 | Medium | `MatchRecord` stores the config, `rulesVersion`, `simVersion` and events. `reconstruct(record)` refuses rules versions outside `COMPATIBLE_RULES` and checks that the rebuilt scores match the record. It reports `physicsReplayable` only when the sim version matches and every event carries a trace. No migration system. | Test: old rules version refused |
| MCH-009 | Architectural | Each event can carry an opaque, frozen `trace`. The M1 client records delivery type, release aim, pitch profile, swing input (shot, timestamp, aim, line, hands height) and the contact and stump times. Under the same `SIM_VERSION`, that is enough to re-simulate the ball deterministically. Fielder movement will be added when fielders exist (M3). Score reconstruction and physical replay are kept separate, as the review asked. | Test: trace frozen; replayability flag |
| CTL-014 | Medium | The clock keeps a history of pauses. An input is timed by its own timestamp across any number of pauses. An input made during a pause is rejected even if it arrives after resume, so a pause gives no free thinking time. Late dispatch gives no advantage. | 4 new tests: before pause, during a past pause, repeated pauses, delayed dispatch |

Also changed: `RULES_VERSION` is now `CM-RULES-0.3`, because a disregarded post-target dismissal changes scoring semantics.

Still open: real browser and hardware timing tests (focus loss, OS-level stalls) need physical devices, so the tests here are simulated.
