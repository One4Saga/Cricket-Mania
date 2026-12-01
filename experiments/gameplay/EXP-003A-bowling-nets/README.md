# EXP-003A — Bowling Nets (first playable milestone)

| Field | Value |
|---|---|
| Gate | G0 disposable research harness — approved (APR-013; G0 exit criteria v0.3 §4–4a). **Not the game, not production code.** Plain browser files with no framework or build step, so it implies **no** engine, framework, language or architecture choice |
| Milestone | EXP-003**A**: straight pace, outswinger, off-break, slower ball (internal checkpoint, not a gate) |
| Run | Open `index.html` in a desktop browser (DTM-1 is fine; RH-1 is needed only for acceptance measurements). No install, no network |
| Status | Built and smoke-tested headless (2026-12-01). **Not yet playtested by a human.** **Baseline preserved** at commit `3066f21` (branch `baseline/exp-003a`); later versions are compared against it. A research prototype, **not** an approved production foundation |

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

## Tuning principle (review 08)

A candidate model must satisfy three objectives together: **physical credibility** (the ball behaves convincingly), **gameplay readability** (players can understand and respond) and **gameplay enjoyment**. It is never tuned to scientific values alone. Believable numbers are not validated numbers: every coefficient stays provisional until it is independently verified **and** playtested. Repeatable runs here show **same-process repeatability only**, not cross-device or multiplayer determinism (EXP-006).

## Founder playtest protocol (review 08)

Play before reading the physics notes.

**Facing (about 24 balls):**

| Block | Balls | Settings |
|---|---:|---|
| Initial experience | 6 | Defaults |
| Unassisted | 12 | Shadow, cue and half speed all **off** |
| Assisted | 6 | Cue and/or half speed on |

Naming the delivery is a proxy. The real question — can you **read the movement and respond** — needs batting (EXP-004A).

**Bowling (four overs):**
1. Learn the controls.
2. Deliberately target different lines and lengths.
3. Try the variations.
4. Try to reproduce earlier successful deliveries.

Does the timing feel like **bowling**, or like operating a meter? The meter is an experimental candidate, not the final bowling control.

**Scorecard (1 = poor … 5 = excellent):**

| Criterion | /5 |
|---|---|
| Ability to distinguish deliveries | |
| Ball visibility | |
| Natural ball flight | |
| Realistic-looking bounce | |
| Sense of bowling speed | |
| Bowling control intuitiveness | |
| Bowling control responsiveness | |
| Ability to target intended areas | |
| Sense of control over variations | |
| Bowling enjoyment | |
| Batter's camera perspective | |
| Facing enjoyment | |
| Desire to continue experimenting | |

Paste the Export box and the scorecard back to Claude. Visual polish is not an acceptance criterion.

## Finding: why the bounce looks low (analysis only — baseline unchanged)

`node bounce-analysis.js` → `bounce-analysis-result.txt`. Stock ball, 133 km/h release, height at the stumps by length:

| Pitch e | L = 6 m | L = 7 m | L = 8 m |
|---|---|---|---|
| 0.48 (baseline) | 55 cm | 63 cm | 73 cm |
| 0.55 | 65 | 76 | 89 |
| 0.62 | 76 | 89 | 104 |

1. **It is mainly a physics parameter.** e = 0.48 was taken too directly from **vertical drop** tests (CoR 0.3–0.4 in a lab, SRC-014). A real delivery is an **oblique** impact with pitch deformation, which published work treats separately from drop restitution (SRC-058, abstract). A drop-test CoR is not the effective normal restitution of a delivery.
2. **External sanity checks (low-tier, OBSERVED):**
   - a coaching analysis reports a ball pitched 7.0 m from the stumps bouncing close to 1 m (SRC-057, club level);
   - a good length is usually 6–8 m (SRC-055).
   - e ≈ 0.58–0.62 would put a 7 m ball at about 0.85–0.9 m. That is a **tuning candidate, not a validated value**.
3. **Pace off the pitch is plausible:** about 30 m/s at L = 7 m, against "about 32 m/s" for an average Test fast bowler (SRC-055).
4. **Spin had no effect on fast-ball bounce in this model.** Friction is at the Coulomb limit for fast deliveries, and the flight model ignores backspin lift (C_L = 0). Published commentary says pacers' backspin makes the ball land flatter (SRC-056). Pace-bowler backspin lift is a candidate refinement (gap G-08-05).
5. **Perception also contributes:** the camera eye is at 1.55 m (ASSUMPTION), so a 0.6 m ball arrives about 0.9 m below eye level. Camera height is a playtest variable (RN-003 Q-C-04).

**Plan:** no change before the Founder playtest. Afterwards, an **EXP-003A.1** variant compares e = 0.48 vs ~0.6 (and camera height) against this baseline.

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
