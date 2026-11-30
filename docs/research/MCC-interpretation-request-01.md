# MCC Interpretation Request 01 — Airborne boundary fielding (Law 19.5.2)

| Field | Value |
|---|---|
| Status | **Draft for Founder approval — not yet sent** |
| Prepared by | Claude (Lead Engineer) |
| Laws edition | 2017 Code, 4th Edition (2026) (SRC-008) |
| Related | Q-L-02 (new Q-L-06, Q-L-07); VS-L-007, VS-L-009, VS-L-045, VS-L-046 |
| Updated | 2026-11-30 |

## 1. Why this request

The 2026 text of 19.5.2.1 and 19.5.2.2 states that a **boundary shall be scored** if a fielder who has jumped from outside the boundary later touches the ground outside it, but it does not say which boundary. MCC's explanatory documents (SRC-003, SRC-009) and contemporary reporting (SRC-010) do not resolve the points below.

Read together with Laws 19.4, 19.7, 19.8, 20.1, 33.2 and 33.3, the text supports more than one ruling. Cricket Mania will not encode any of the readings below until it has an authoritative answer.

## 2. Analysis of how the Laws interact (internal, V1)

1. **19.4.2** treats the ball as *grounded beyond the boundary* in two cases: when a fielder who is grounded beyond the boundary (as in 19.5) touches it, or when a fielder who caught it inside becomes grounded beyond before completing the catch.
2. **19.5.2** decides whether an **airborne** fielder counts as grounded beyond, using their last ground contact **before their first contact with the ball**.
3. **19.5.2.1 and 19.5.2.2** do not say the ball is grounded beyond. They directly provide that **a boundary shall be scored** when, after an airborne contact made having jumped from outside, the fielder touches the ground outside before the ball is dead.
4. **19.7.1** awards 6 only if the ball was struck by the bat and was **first grounded beyond the boundary** without touching the ground within the field. **19.7.2** awards 4 otherwise. A boundary deemed under 19.5.2.1 or 19.5.2.2 is not described as a grounding, so it is unclear whether, and how, 19.7.1 or 19.7.2 decides the value.
5. **19.7.3** awards the greater of the allowance and the runs completed (plus a run in progress if crossed) *at the instant the boundary is scored*. The Laws do not define that instant for a deemed boundary.
6. **20.1.1.3** makes the ball dead at the instant of the incident causing a dismissal. **33.3** completes a catch when a fielder controls both the ball and their own movement. So whether a teammate's catch is completed **before** the relaying fielder lands outside decides whether the obligation in 19.5.2.2 ("until the ball becomes dead") has already ended.
7. **19.8** (overthrow or wilful act) appears not to apply to a relay intended to complete a catch. 19.8.2.3 excludes actions intended to complete a catch from "wilful act".

## 3. Questions for MCC

**Q1 — Value of the boundary.** A ball struck by the bat has never touched the ground within the field of play. A fielder who jumped from outside the boundary parries it back into the field and then lands outside (19.5.2.2).
- Is the boundary a **Boundary 6** (by analogy with 19.7.1) or a **Boundary 4**?
- Does the answer change if the ball has by then been caught by a teammate inside the field, or has touched the ground inside the field?

**Q2 — Instant of scoring.** For 19.7.3, is the boundary scored at the instant the fielder touches the ground outside, or at some earlier instant (for example, the airborne contact)? This decides whether runs completed in between count.

**Q3 — Order of catch and landing.** In a relay, F1 (who jumped from outside) parries the ball to F2 inside the field, and F2 completes the catch under 33.3.
- If F2's catch is completed **before** F1 lands outside, is the striker out Caught, because the ball became dead at completion under 20.1.1.3?
- Or does F1's landing outside still result in a boundary?

**Q4 — Scope of 19.5.2.1 and 19.5.2.2.** F1's last ground contact was inside the boundary. F1 makes a first, airborne contact that parries the ball back into the field, and then lands outside without touching the ball again.
- Do 19.5.2.1 and 19.5.2.2 apply? Our reading: **no**. They apply only after a contact made having jumped from outside, so no boundary results from F1's landing.

## 4. Draft message (for the Founder to send or approve)

> Subject: Laws of Cricket (2017 Code, 4th Ed. 2026) — interpretation of Law 19.5.2.1–19.5.2.2
>
> We are developing a cricket simulation and wish to apply the 2026 Laws exactly. We would be grateful for MCC's interpretation of four points on Law 19.5.2 (attached: questions Q1–Q4 with diagrams). In particular: when a boundary is scored under 19.5.2.1 or 19.5.2.2, is it a Boundary 4 or a Boundary 6, and at what instant is it scored for the purposes of 19.7.3?

**Channel:** the MCC Laws enquiry route has not yet been verified. To be confirmed on lords.org before sending.

**Diagrams:** to be prepared from VS-L-007, VS-L-009, VS-L-045 and VS-L-046.

## 5. Until an answer is received

- The cases stay **OPEN** in the Laws Register. No reading is encoded as a requirement.
- This request does not block other research (Founder directive, review 03 §3).
