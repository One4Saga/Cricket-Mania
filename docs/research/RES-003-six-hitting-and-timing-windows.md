# RES-003 — Why sixes are narrow, and timing windows across hardware (D-025 items 2 and 6)

| Field | Value |
|---|---|
| Status | Investigation, 2026-12-01. Uses `npm run diag` on CM-SIM-0.4 (OBSERVED in simulation) |
| Categories | K4 / K5 / K6. Numbers are model outputs unless a SRC is cited |

## 1. What limits sixes now

Each candidate cause from D-025, assessed against the diagnostics:

| Candidate cause | Finding | Weight |
|---|---|---|
| **Bat-face angle set only by timing** | The face rotates with the bat at about 32 rad/s near contact (27.6 m/s at the tip, 0.86 m from the hands), so about **1.8° per ms**. For a six at 65 m with about 33.5 m/s exit, the launch must be roughly 28–50°. That is the face within about ±10° of its best, or **about ±6 ms**. Measured: perfect 30% sixes, 8 ms early 10%, 8 ms late 0%. A real batter also sets loft with hand position and wrists, independently of timing. The model has no such control. | **Primary** |
| **Rigid swing geometry** | The hands are a fixed pivot during the swing (they move only with the step). All bat speed is rotation, so the face turns fastest exactly when speed is highest. Hands driving through the line would add linear speed at lower rotation and flatten the bat path at contact. That would be a wider window, but it is a HYPOTHESIS: no hand-speed source yet. | High |
| **Swing plane does not track the line** | Angled lofts (aim ±40°) miss outright at 8 ms early, because the blade moves off the line as it rotates. | High for angled shots |
| **Missing shot families** | There are only three strokes. Against spin and slower balls there is no slog sweep, no stepping out to make the ball fuller, and no pull or hook for short balls. With exit about 30 m/s from the lofted drive, spin gives no sixes at any timing (best carry about 63 m). | **Primary for spin** |
| **Player capability** | Every batter has the same bat speed. SRC-065 reports a spread of ±2.6 m/s in launch speed between skilled males. A stronger hitter at +2.5 m/s carries about 7 m further (our flight model: 33.5 → 73.8 m, 36 → 81.1 m, best angle). | Medium |
| **Footwork restrictions** | Front and back are fixed distances; there is no advancing down the pitch. | Medium (spin) |
| **Contact mechanics** | Exit speed at the sweet spot matches SRC-065 (34 vs 33.5 ± 2.6 m/s). Restitution and effective mass are PROVISIONAL, but they are not the bottleneck. | Low |
| **Flight model** | 33.5 m/s carries at most 73.8 m here, against 80.7 ± 10 m in SRC-065 (launch angle not reported). Slightly short, within one SD. | Low to medium |

**Conclusion:** sixes are narrow mainly because loft and timing are fused into one variable, and because the stroke set is small. Bat speed and drag are not the main cause. Per D-025, the fix is mechanics, not power values.

## 2. Timing, frame rate and fairness

- **Input:** swing presses use the browser event timestamp (`DeliveryClock.acceptSwing`), not the frame. The *registered* time is therefore not quantised to frames, and a 144 Hz monitor does not register presses more precisely than a 60 Hz one.
- **What the player sees *is* frame-quantised:**
  - one frame is 16.7 ms at 60 Hz and 6.9 ms at 144 Hz;
  - the ball moves about 0.6 m per 60 Hz frame at 37 m/s;
  - a window of ±6 ms is narrower than one 60 Hz frame, so higher-refresh displays would give a real advantage. This conflicts with D-025.
- **Fixed latency:** display, input and browser latency add a constant offset that varies by device (unmeasured here). A constant offset can be calibrated out; a narrow window makes the miscalibration matter more.
- **Design target (K5 PROPOSAL):**
  - Rewarding outcomes should span several 60 Hz frames: a "good" contact band of about ±25 ms and a "perfect" band of about ±8 ms.
  - Execution quality, not a single frame, separates them.
  - Every window must be measured with `npm run diag` after each change.

## 3. Recommended mechanics (in order; no power bonuses)

1. **Loft intent separated from timing.**
   - The player or AI chooses how much to get under the ball: hands lower and behind, an open face. Today the stroke family fixes this.
   - Timing error then perturbs the face around the chosen loft instead of defining it.
   - The visible bat and the contact use the same face (BAT-009 holds).
2. **Hands that travel through the line.**
   - The swing becomes hands translation plus bat rotation, with the plane steered to the ball line.
   - Fixes the angled-loft misses and widens the useful window.
   - Needs a source for hand speeds before values are set.
3. **Shot families with their own geometry (M5):**
   - pull and hook: horizontal bat, contact window along the sweep;
   - slog sweep: kneeling, horizontal arc to leg;
   - advancing to spin: footwork converts a good length into a full ball;
   - lofted cover and on drives, inside-out loft, pick-up.
4. **Batter capability attributes** (bat speed and reach) within published spreads (SRC-065), never as outcome bonuses.
5. **Transparent assists for difficulty presets** (Casual → Simulation, D-025 item 5):
   - a timing-tolerance assist that pulls a human swing a stated fraction toward that ball's ideal, in the same spirit as the existing line and footwork assists;
   - labelled in the settings;
   - shared and fixed in competitive play.
6. **Latency calibration** in settings: a tap-to-the-beat test that measures the player's constant offset.

## 4. Validation

Before and after each step: the six, four and dismissal rates by delivery type, timing band and capability from `npm run diag`. Then the founder plays.
