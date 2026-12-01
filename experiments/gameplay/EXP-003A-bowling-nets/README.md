# EXP-003A — Bowling Nets (first playable milestone)

| Field | Value |
|---|---|
| Gate | G0 disposable research harness — approved (APR-013; G0 exit criteria v0.3 §4–4a). **Not the game, not production code.** Plain browser files with no framework or build step, so it implies **no** engine, framework, language or architecture choice |
| Milestone | EXP-003**A**: straight pace, outswinger, off-break, slower ball (internal checkpoint, not a gate) |
| Run | Open `index.html` in a desktop browser (DTM-1 is fine; RH-1 is needed only for acceptance measurements). No install, no network |
| Status | Built and smoke-tested headless (2026-12-01). **Not yet playtested by a human** — results pending |

## Questions

1. **Facing:** can a player tell these four deliveries apart from trajectory, bounce and timing alone? Which information helps: ball shadow, an honest bowler hand cue, half speed?
2. **Bowling:** is choosing a delivery, aiming at a pitch-map target and timing the release intuitive and enjoyable, and does it give feedback the player can learn from (RN-003 §3.3)?

## Method

- **Physics** (`physics.js`): CMKB-08 option B — point mass, fixed-step RK2 at 240 Hz; gravity, drag, swing (C_S) and a simplified spin force; impulse bounce with Coulomb friction.
  - **Turn comes from spin × pitch friction**, and the off-break's drift and dip come from its tilted spin axis.
  - Nothing is scripted: the solver only picks the release angles that aim at a target.
- **Coefficients:** speeds, C_S and spin rate are anchored to SRC-011 and SRC-037. Pitch e = 0.48, μ = 0.32, C_D = 0.45, C_L = 0.12 and the inertia factor are **ASSUMPTIONS** to tune in playtest.
- **Rendering:** Canvas 2D, batter's-eye perspective with an optional ball shadow. The simulation is computed at release and rendered by **interpolating by time**, so frame rate cannot change the ball path. Inputs use event timestamps (REQ-081).
- **Facing trials:** a seeded random sequence (mulberry32, seed shown and changeable) of deliveries pitched 11–17 m from release, on or around off and middle. After each ball the player names it, and a confusion matrix builds up.
- **Bowling:** 1–4 selects the delivery; click the pitch map to set a target; Space starts the run-up meter and Space again releases.
  - The **execution error comes only from the human's timing**, with no hidden randomness. A poor release also reduces swing (less stable seam).
  - Feedback shows the top-down trace, a side view, the miss distance, the lateral movement and whether the ball would hit the stumps.
- **Export:** a JSON log (facing answers, bowling targets and results, settings, user agent) for the report.

## Headless check (`node check.js` → `check-result.txt`)

The same release solved for lengths 12 / 14.5 / 16.5 m from release:

| Delivery | Movement | Speed at bounce (before → after) | Time to the stumps |
|---|---|---|---|
| Outswinger | 35–65 cm swing by the bounce vs no swing | ~120 → 105 km/h | ~0.58 s |
| Off-break | drifts 8–14 cm to off, then turns 11–28 cm to leg after the bounce | ~68 → 56 km/h | ~1.06 s |
| Slower ball | — | ~95 → 82 km/h | ~0.74 s (vs ~0.57 s for the stock ball) |

- Same inputs → identical samples (same process).
- A good-length stock ball passes the stumps at about 40–60 cm height. That is probably low; **the pitch restitution is a first tuning target**.

## Result

Pending the Founder playtest. Please record:
- facing accuracy per delivery, with and without shadow, cue and half speed;
- bowling: mean miss and whether it improves over about 20 balls;
- ratings (1–5) for "distinguishable", "intuitive to bowl", "enjoyable to bowl", "enjoyable to face";
- free comments.

## Conclusion

Pending.

## Known limitations (by design for milestone A)

- No batting input (that's EXP-004A); no seam deviation off the pitch; one pitch profile; a stick-figure bowler.
- The hand cue is a placeholder glyph, testing the *idea* of readable cues, not the animation.
- Desktop keyboard and mouse only.
