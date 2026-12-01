# M1 review 12 — resolution record (PR #11, `dev/m1-foundation`)

| Field | Value |
|---|---|
| Review | ChatGPT review 12 of PR #11 (relayed by the Founder, 2026-12-01) |
| Instruction | Fix in parallel with M2/M3; no general development freeze |
| Status | All findings addressed in code or documented as placeholders. **Recommended**, not approved; the Founder approves the merge |
| Tests | `npm run check`: typecheck + **66 tests** (was 30), run 2026-12-01 in the cloud workspace. Property test: 300 random sequences, fixed seed |

Sources: Law 21.17 (no ball: out only by Laws 34, 37, 38), Law 22.9 (wide: out only by Laws 35, 37, 38, 39), Law 22.7 (all runs from a wide are wides), Law 21.12 (no ball overrides wide). All are from SRC-008, the Laws 2017 Code 4th Ed. (2026), paraphrased here because the Laws are © MCC. Free-hit carry-over and restrictions are paraphrased from playing conditions 21.18.1–2 in SRC-034 (T20I) and SRC-032 (ODI). SRC-008 is registered on `wp-02-laws-register`; SRC-032 and SRC-034 on `wp-15-match-regulations`. Both branches are open PRs.

| ID | Sev. | Resolution | Evidence |
|---|---|---|---|
| MCH-001 | High | The free hit carries over while the free-hit delivery is a wide or a no-ball. A plain wide never creates one. Free hits apply only when the format's config sets `freeHit`. | 6 tests: NB→legal, NB→wide, NB→NB, NB→wide→legal, a plain wide, a format without free hits |
| MCH-002 | Critical | Permitted-dismissal matrix taken from the Laws above. On a free hit only no-ball dismissals apply, even if the delivery is called wide. Striker-only dismissals are rejected for the non-striker. Added `hit the ball twice` and `obstructing the field`. | 5 tests |
| MCH-003 | High | `dismissal.who` refers to the batter's role *at delivery*. The engine records `atDelivery` (striker, non-striker, free-hit state) and the dismissed player id before changing ends. The incoming batter takes the dismissed batter's position after completed runs. SIMPLIFIED: the run-out end when batters cross mid-run (Law 38.2) is deferred to M3 running. | 3 tests |
| MCH-004 | High | `validateConfig` and `validateOutcome` run before any mutation and throw `InvalidInput`. Rejected inputs include negative or fractional runs, wide plus no-ball, runs other than wides from a wide, bat runs plus byes, byes plus leg byes, a boundary that doesn't match runs, invalid or ineligible bowlers, a bowler change mid-over, impossible dismissals, an over or complete match, and infeasible configs. | 11 rejection cases, each checked for unchanged state; config cases; a completed match rejects further balls |
| MCH-005 | High | Outcomes are deep-cloned and frozen into the log. Events are frozen. The config is frozen. The state records `rulesVersion` and `simVersion`. `reconstruct(config, events)` rebuilds the match. | Immutability, versioning and reconstruction tests; the property test also checks reconstruction |
| PHY-011 | High | `findContact` takes `tEnd`, the first terminal event (the ball reaching the wicket it would hit). No contact is found after it. The same bound applies to timing feedback. | Test: no contact after stump time |
| PHY-012 | Critical (prod) | **M1 placeholder, documented** in `adjudicate.ts` and the README: circular boundary tested on the ball centre at 240 Hz samples; a six means no landing before crossing. Replacement planned for M3. | — |
| PHY-013 | Medium | **Placeholder, documented:** stump contact counts as the wicket put down; bails and Law 29 are not modelled. Required before complete-match acceptance. | — |
| CTL-011 | High | New pure `DeliveryClock` (`src/sim/clock.ts`) locks speed and line-assist settings at delivery creation. Mid-ball changes apply from the next ball. | Clock test |
| CTL-012 | High | Swings are accepted against the delivery timeline using the event timestamp, from 0.3 s before release up to the ball reaching the stumps plane. The frame phase no longer gates input. The ball commits ≥ 0.6 s (simulation) after that deadline. While the tab is hidden the timeline pauses (`visibilitychange`). | Tests: same simulation time at 30/60/120 fps, a 450 ms stall, accepted range, pause/resume. Headless smoke: full 2-over innings, no errors |
| CTL-013 | Medium | The innings summary uses real player ids and names, with the dismissal kind. | Headless smoke output |

## Property-based invariants (fast-check 4.11.0, MIT)
Random sequences mix valid and invalid candidate outcomes. Each sequence must satisfy:
- every rejection leaves the state unchanged;
- runs = sum of batter runs + extras;
- wickets ≤ 10, and equal to the number of dismissed batters;
- legal balls ≤ the allocation;
- striker ≠ non-striker;
- rebuilding from config and events gives an identical state.

## Still open (not regressions)
- The run-out end after crossing (Law 38.2), runs completed before a run out alongside a boundary, and penalty runs (Law 41) are not modelled. All are deferred to M3.
- The frame-rate tests exercise the pure clock with simulated frame loops. They have not been measured on real hardware. Any N150 claim still needs RH-1.
