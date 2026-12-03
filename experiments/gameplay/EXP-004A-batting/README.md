# EXP-004A — Batting (first playable batting milestone)

| Field | Value |
|---|---|
| Gate | G0 disposable research harness — approved direction (APR-013); review 10 recommends proceeding with a tight scope. **Not the game, not production code.** Plain browser files, no framework or build step, so **no** engine or architecture choice |
| Milestone | EXP-004**A**: timing, direction and basic shots (drive, lofted drive, defend, leave) against the four EXP-003A deliveries |
| Run | Open `index.html` in a desktop browser (DTM-1 is fine) |
| Status | Built and checked headless (2026-12-01). **Not yet playtested by a human** |
| Baselines kept | EXP-003A (`3066f21`, branch `baseline/exp-003a`) and EXP-003A.1 are unchanged. `physics.js` here is a byte-identical copy of the baseline |

## Question

Can a player **read a delivery, attempt a shot and experience a convincing, satisfying and understandable outcome**? (review 10 §3)

## Controls (concept A + player-controlled line; RN-003 v0.3)

| Input | Effect |
|---|---|
| Mouse, sideways | The **line** of the bat (where it comes down across the crease). The ghost bat follows the mouse in 3D |
| A/D or ←/→ | **Aim** in 15° steps, shown as a yellow arrow on the ground (screen-left = off side) |
| Left-click | **Drive** (the click starts the downswing; the backlift happens automatically in the bowler's stride) |
| Shift + click | **Lofted drive** |
| Right-click or F | **Defend** (soft hands) |
| Nothing | **Leave** |

**Assists (practice only, always logged):**
- *line assist* puts the bat on the ball's true line (a concept C flavour);
- *half speed* slows the whole timeline, swing included.

**Not player-controlled in 004A (documented simplification):** the vertical height of the hands adjusts to the ball, so the blade is near vertical at contact. Length-related footwork is EXP-004B/C.

## The model: one chain, one penalty (review 10 CTL-002)

**input (line, aim, shot, swing start) → bat movement → contact geometry → impulse → ball flight.** There is no outcome table, no hidden randomness and no extra quality multiplier. Timing error acts **only** through where and how the bat is when the ball arrives.

- **Coordinates (PHY-003):** positions are ball centres; contact uses the radius R.
- **Swept collision (PHY-007):** 8 sub-steps per 1/240 s step (≈2 cm of ball travel at 140 km/h), plus a face-plane **crossing** test against tunnelling.
- **Bat geometry:**
  - blade 0.30–0.86 m from the hands;
  - **108 mm wide** (Law 5 maximum, CMKB-06);
  - swung as a vertical plane about the hands;
  - **the drawn bat uses the same `frame()` as the contact test** (CTL-003).
- **Impact:**
  - effective mass at the contact point = I_hand / s², with I_hand = 0.35 kg·m² (measured range 0.321–0.381, **SRC-012**);
  - restitution peaks at the sweet spot (ASSUMPTION);
  - edges tilt the contact normal sideways;
  - defence uses soft hands (lower effective mass and restitution, ASSUMPTION).
- **Direction:** the swing-plane heading = 0.55 × aim, because a rebound roughly doubles the face angle. Calibrated so the ball leaves near the aimed direction (aim 40° → 37–41° in `check.js`). ASSUMPTION.
- **After contact:**
  - gravity and drag (C_D as CMKB-08);
  - outfield bounces and rolling deceleration — **ASSUMPTIONS (gap G-08-03)**;
  - boundary 65 m from the centre of the pitch (inside the ICC 59.43–82.29 m range);
  - played-on detection.
- **Scoring is simplified targets, not fielding:**
  - ball stops < 22 m from the striker → dot;
  - 22–42 m → 1;
  - beyond 42 m → 2;
  - reaches the rope → 4; carries the rope → 6;
  - "catch chance" when the ball is in the air above 2 m and lands 8–60 m away.
- **Wicket:** a stump hit counts as bowled. Simplified — the logical Law 29 state comes later (PHY-008).
- **Feedback (explains, never decides):**
  - timing error vs the start that would have met the ball nearest the sweet spot;
  - the bat's line relative to the ball;
  - contact distance from the toe, or an edge;
  - aimed vs achieved direction;
  - exit speed;
  - a field map of the ball's path.
- **Audio:** synthesised blips for the bat (middle, edge, block), pitch and stumps. No assets.

## Checks run (2026-12-01)

**`node check.js` → `check-result.txt`** (perfect line, timing relative to ideal):

| Case | Result |
|---|---|
| Perfect timing, drive | Middled, ~95–105 km/h off the bat, along the aimed direction |
| 40 ms **early** | Contact higher up the swing, so the face is open → ball in the air (40–52° elevation) |
| 40 ms **late** | Face closed → hit into the ground, or a miss → bowled when the ball is straight |
| Line 6 cm off | **Edge** (edge factor ~0.4–0.5), deflected sideways |
| Lofted drive, perfect | 34–40° launch, ~110 km/h → **four** (rolls to the rope; sixes need more bat speed — a tuning item) |
| Defend, perfect | Ball drops dead (11–28 km/h, into the ground) |
| Aim 40° | Leaves at 37–41° |

**Headless Chrome, end to end** (`/tmp` Playwright script: clicks timed from the page's own ideal estimate):
- input timing landed **0–5 ms** from the intended moment, confirming the timestamped path;
- outcomes as above (perfect drives 1–2, lofts 4, blocks dead, a leave of a ball missing the stumps = "good leave");
- **no page errors.**

## Founder playtest (suggested, about 30 balls)

1. **10 balls with line assist on** — learn timing and aim.
2. **10 balls with assist off** — judge the line yourself with the mouse.
3. **10 balls of your choice** — try leaving, defending and lofting.

Rate 1–5:
- reading the delivery;
- feeling in control;
- timing feels fair;
- a good shot feels rewarding;
- a mistake is understandable;
- defending is satisfying;
- desire to bat again.

Paste the Export box. Try the cameras too (no camera is approved yet).

## Known limitations (deliberate for milestone A)

- No footwork; the hand height is assisted; no pull, cut or sweep; no pads or LBW; no fielders or catches (simplified scoring only).
- Stick figures.
- All bat, outfield and impact coefficients are provisional.
- **Contact types the model can currently produce:** sweet-spot, toe-end and handle-end contacts (by position along the blade); **inside and outside edges** (by lateral position); complete misses; soft-hands defensive contacts. It **cannot yet** produce top or bottom edges or leading edges as distinct physics, because the blade is a vertical face swung in one plane. Those need horizontal-bat shots and a face-twist degree of freedom (EXP-004B/C). All of these must emerge from geometry, never from timing categories (review 11 §3).
- Shot outcomes reported in the checks (≈100 km/h middled, early → aerial, 6 cm → edge, loft → four, block → dead) are **observations of this test configuration**, not cricket rules (review 11 §3).
- Same-process repeatability only — not cross-device or multiplayer determinism (EXP-006).
- Client timestamps are trusted here; that is acceptable for a local prototype, never for ranked play (CTL-007).

## Result / Conclusion

Pending the Founder playtest.
