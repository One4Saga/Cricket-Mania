# EXP-003A.1 — Comparison variants (bounce, camera, backspin)

| Field | Value |
|---|---|
| Gate | G0 disposable research harness (APR-013); review 09. **Not the game.** No engine, framework or architecture choice |
| Baseline | EXP-003A at commit `3066f21` (branch `baseline/exp-003a`), unchanged. `physics.js` here is **byte-identical** to the baseline |
| Run | Open `index.html`. Choose a variant; keep the same **seed** so every variant replays the **same ball sequence and target lengths** |
| When | **After** the Founder's baseline playtest, so the variants do not colour first impressions |
| Status | Built and smoke-tested headless (2026-12-01). Not yet playtested |

## Question

Which changes make deliveries look credible, readable and enjoyable — and is the "low bounce" physics or perception? One variable changes per variant (review 09); release speed, spin, seam and intended pitch location stay constant.

| Variant | Changed (only this) | Isolates |
|---|---|---|
| **A** | Nothing | Baseline |
| **B** | Pitch restitution 0.48 → 0.55 | Moderate extra bounce |
| **C** | Pitch restitution 0.48 → 0.62 | Higher bounce |
| **D** | Eye height 1.55 → 1.25 m | Visual perception of height |
| **E1** | Camera behind the batter | Footwork and positioning visibility |
| **E2** | Elevated camera behind the batter | Length and bounce perception |
| **E3** | Bowler's-end broadcast view | The familiar televised perspective |
| **F** | Pace balls: 8 rev/s backspin with lift C_L 0.10 | Flight and impact behaviour |

All variant values are **ASSUMPTIONS for comparison** — candidates, not approved parameters. The batter's-eye view is an experimental camera, not the approved gameplay camera.

## Headless check (2026-12-01, seed 2026, first three balls)

| Ball | A | C | D, E1–E3 | F |
|---|---|---|---|---|
| Outswinger, 12.85 m from release | 55 cm at the stumps | 77 cm | 55 cm (physics unchanged) | 48 cm |
| Off-break, 11.91 m | 29 cm | 67 cm | 29 cm | 29 cm |
| Off-break, 15.81 m | 45 cm | 64 cm | 45 cm | 45 cm |

- The sequence is controlled: the same deliveries and lengths appear in every variant, and the camera variants leave the physics unchanged.
- **F result (emergent, not designed in):** backspin lift makes the solver aim lower to hit the same spot, so the ball **lands flatter and arrives lower**. This is consistent with published commentary that pace bowlers' backspin makes deliveries land flatter (SRC-056, OBSERVED). It also shows the bounce question **cannot be settled with one restitution number** (review 09 §2).
- No page errors in any variant.

## Founder comparison protocol (after the baseline playtest)

- For each variant, about 6 facing balls on the same seed, then a 1–5 rating for:
  - natural flight;
  - realistic bounce;
  - judging length;
  - judging speed;
  - enjoyment.
- For the cameras (A, D, E1, E2, E3), add: "which view would you want to **bat** from?"
- Export the JSON; each row records its variant and the height at the stumps.

## Result / Conclusion

Pending.

## Not in scope here

Pitch **profiles** (hard and bouncy, green, dry and turning, slow and low, flat, worn) are a later step. They need several parameters together (restitution, friction, variability, wear), not restitution alone (CMKB-07 §3; review 09 §2).
