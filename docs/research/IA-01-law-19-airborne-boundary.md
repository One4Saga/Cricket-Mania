# IA-01 — Interpretation Analysis: Airborne boundary fielding (Law 19.5.2)

| Field | Value |
|---|---|
| Status | **Interpretation analysis (public sources only).** The former draft MCC request is **withdrawn and must not be sent** (Founder directive CM-000F, D-018) |
| Prepared by | Claude (Lead Engineer) |
| Laws edition | 2017 Code, 4th Edition (2026) (SRC-008) |
| Related | Q-L-02 (new Q-L-06, Q-L-07); VS-L-007, VS-L-009, VS-L-045, VS-L-046 |
| Updated | 2026-11-30 |

## 1. Why this analysis

The 2026 text of 19.5.2.1 and 19.5.2.2 states that a **boundary shall be scored** if a fielder who has jumped from outside the boundary later touches the ground outside it, but it does not say which boundary. MCC's explanatory documents (SRC-003, SRC-009) and contemporary reporting (SRC-010) do not resolve the points below.

Read together with Laws 19.4, 19.7, 19.8, 20.1, 33.2 and 33.3, the text supports more than one ruling. Public MCC and ICC materials do not settle them (SRC-003, SRC-009, SRC-010, SRC-032).

## 2. Analysis of how the Laws interact (internal, V1)

1. **19.4.2** treats the ball as *grounded beyond the boundary* in two cases: when a fielder who is grounded beyond the boundary (as in 19.5) touches it, or when a fielder who caught it inside becomes grounded beyond before completing the catch.
2. **19.5.2** decides whether an **airborne** fielder counts as grounded beyond, using their last ground contact **before their first contact with the ball**.
3. **19.5.2.1 and 19.5.2.2** do not say the ball is grounded beyond. They directly provide that **a boundary shall be scored** when, after an airborne contact made having jumped from outside, the fielder touches the ground outside before the ball is dead.
4. **19.7.1** awards 6 only if the ball was struck by the bat and was **first grounded beyond the boundary** without touching the ground within the field. **19.7.2** awards 4 otherwise. A boundary deemed under 19.5.2.1 or 19.5.2.2 is not described as a grounding, so it is unclear whether, and how, 19.7.1 or 19.7.2 decides the value.
5. **19.7.3** awards the greater of the allowance and the runs completed (plus a run in progress if crossed) *at the instant the boundary is scored*. The Laws do not define that instant for a deemed boundary.
6. **20.1.1.3** makes the ball dead at the instant of the incident causing a dismissal. **33.3** completes a catch when a fielder controls both the ball and their own movement. So whether a teammate's catch is completed **before** the relaying fielder lands outside decides whether the obligation in 19.5.2.2 ("until the ball becomes dead") has already ended.
7. **19.8** (overthrow or wilful act) appears not to apply to a relay intended to complete a catch. 19.8.2.3 excludes actions intended to complete a catch from "wilful act".

## 3. Open questions (public sources do not settle them)

**Q1 — Value of the boundary.** A ball struck by the bat has never touched the ground within the field of play. A fielder who jumped from outside the boundary parries it back into the field and then lands outside (19.5.2.2).
- Is the boundary a **Boundary 6** (by analogy with 19.7.1) or a **Boundary 4**?
- Does the answer change if the ball has by then been caught by a teammate inside the field, or has touched the ground inside the field?

**Q2 — Instant of scoring.** For 19.7.3, is the boundary scored at the instant the fielder touches the ground outside, or at some earlier instant (for example, the airborne contact)? This decides whether runs completed in between count.

**Q3 — Order of catch and landing.** In a relay, F1 (who jumped from outside) parries the ball to F2 inside the field, and F2 completes the catch under 33.3.
- If F2's catch is completed **before** F1 lands outside, is the striker out Caught, because the ball became dead at completion under 20.1.1.3?
- Or does F1's landing outside still result in a boundary?

**Q4 — Scope of 19.5.2.1 and 19.5.2.2.** F1's last ground contact was inside the boundary. F1 makes a first, airborne contact that parries the ball back into the field, and then lands outside without touching the ball again.
- Do 19.5.2.1 and 19.5.2.2 apply? Our reading: **no**. They apply only after a contact made having jumped from outside, so no boundary results from F1's landing.

## 4. Practical significance for Cricket Mania

- These cases arise only in **airborne relay or boundary-save sequences after a jump from outside the boundary**. They are rare in real matches but visible and controversial when they occur.
- The simulation must still produce a **deterministic, explainable** outcome (D-015). The practical significance is **moderate**: low frequency, high visibility.

## 5. Simulation assumptions (K4 · ASSUMPTION — not official regulation)

Adopted per CM-000F. They are labelled as assumptions everywhere they are used, can be revised if a public MCC or ICC interpretation appears, and are never presented as Law.

| ID | Question | Assumption | Rationale |
|---|---|---|---|
| SA-L-01 | Q1 / Q-L-02 — value of a 19.5.2.1 or 19.5.2.2 boundary | Apply 19.7 to the **ball's own contact history at the instant of the breach**: **Boundary 6** if the ball was struck by the bat and has not touched the ground within the field of play; otherwise **Boundary 4** | Closest to the 19.7.1 test, and consistent with 19.4.2 treating contact via a fielder grounded beyond as grounding beyond (reading R1) |
| SA-L-02 | Q2 / Q-L-07 — instant the boundary is scored | The instant of the **breaching ground contact** outside the boundary; 19.7.3 is evaluated at that instant | The breach is the event that 19.5.2.1 and 19.5.2.2 name as causing the boundary |
| SA-L-03 | Q3 / Q-L-06 — relay catch completed before the relaying fielder lands outside | **Out Caught.** The ball became dead at catch completion (20.1.1.3, 33.3), so the 19.5.2.2 obligation had ended. If the order cannot be resolved within the validated event-ordering tolerance, **Not out (boundary)** | Follows 20.1.1.3 literally. The tie-break mirrors Law 31.6: doubt → Not out |
| SA-L-04 | Q4 — first contact made from inside, then landing outside without further contact | **No boundary** from the landing; play continues | 19.5.2.1 and 19.5.2.2 apply only after a contact made having jumped from outside |

## 6. Status

The underlying Law questions remain **K3 · OPEN** in the Laws Register. Assumptions SA-L-01–04 are **K4**, used only by the simulation, and do not block other research.
