# CMKB-13 — Decision Review System (DRS)

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-14; review 04 observations UMP-001/002, DRS-001–005 resolved — see `docs/research/reviews/WP-14-review-04-resolution.md`) |
| Depth | D2 protocols and eligibility; D2 ball tracking and contact detection; D1 broadcast presentation |
| Risk class | **R1** (CM-012 §3b) |
| Primary sources | **Current (effective October 2026): ICC Men's ODI (SRC-032), Test (SRC-033) and T20I (SRC-034) Playing Conditions, Appendix D.** SRC-026 (ODI, July 2025) is **superseded** and kept for history only. Verification **V1** |
| Scope | **Men's international Test, ODI and T20I (October 2026).** Differences are in §4.0. Women's, event-specific and domestic conditions are **not verified** and must not be assumed equal (UMP-002) |
| IP note | REQ-065 / RISK-014: technologies are described by **function**. Product names appear only where the ICC text names its approved suppliers, as factual citations, and **never** as game branding |
| Updated | 2026-11-30 |

## 1. Purpose and scope

How on-field decisions are referred to and reviewed by the third umpire:
- the evidence each review may use;
- how outcomes are categorised;
- the match-state consequences.

It also covers how a simulation could provide an original, efficient equivalent.

## 2. Authoritative definitions

[K3 · VERIFIED · V1] (SRC-026 App. D):
- **Umpire Review** — an on-field umpire's referral or consultation (App. D §2).
- **Player Review** — a player's request to review a dismissal decision (App. D §3).
- **Umpire's Call** — a review outcome category used where the technology shows a marginal case, on either the point of first interception or whether the ball would have hit the stumps (3.4.3).
- **Pitching Zone, Impact Zone, Wicket Zone** — geometric zones used to interpret Law 36 (§4.4).

## 3. Classification and taxonomy

| Review type | Initiated by | Decisions covered |
|---|---|---|
| Umpire Review — referral | On-field umpire (TV-screen signal) | Run out, Stumped, Bowled, Hit wicket (2.1) |
| Umpire Review — consultation | Bowler's end umpire, after first consulting the colleague | Fair catch, bump ball, obstructing the field (2.2) |
| Umpire Review — boundary | Bowler's end umpire (radio) | 4 vs 6; a fielder in contact with the ball while touching or grounded beyond the boundary; runs from an overthrow or wilful act (2.3) |
| Umpire Review — other | On-field umpires | Batters at the same end (2.4); fairness of a delivery after a dismissal (2.6); ball striking a camera or cable (2.7) |
| Automatic | Third umpire | **Every front-foot landing** (App. D §2 preamble with Law 21.5); **every Short run call** (2.5) |
| Player Review | The **dismissed batter** (for Out) or the **fielding captain** (for Not out) | Any dismissal decision **except Timed out**. Nothing else (3.1) |

## 4. Verified real-world characteristics

### 4.0 Versions and format differences (UMP-001, UMP-002)

[K3 · VERIFIED · V1] Method: word-level comparison of the Appendix D text in SRC-026, SRC-032, SRC-033 and SRC-034.

| Item | ODI Jul 2025 (superseded) | ODI Oct 2026 | Test Oct 2026 | T20I Oct 2026 |
|---|---|---|---|---|
| Unsuccessful Player Reviews per team per innings | 2 | 2 | **3** | 2 |
| Umpire's Call costs a review | No | No | No | No |
| LBW zone name | Pitching Zone | **Landing Zone** | Landing Zone | Landing Zone |
| 300 cm / 250 cm + 40 cm distance rule | Yes | Yes (wording "centimetres", "landing") | Yes | Yes |
| 15 s request limit | Yes | Yes | Yes | Yes |
| No-ball check after a dismissal (2.6) | Any mode on request (feet pre-checked) | Same | **All modes; third umpire applies 21.5 itself**; simplified consequence wording | Same as ODI |
| Umpire Review text (§2) | — | Unchanged from July 2025 apart from gender-neutral wording | Differs only in 2.6 | Same as ODI |

Clause numbers below refer to the **October 2026 ODI** text (SRC-032) unless stated. "Pitching" in v0.1 is replaced by **"landing"**, matching the 2026 terminology of the MCC Laws and the ICC conditions.

The detailed procedure below is the ODI October 2026 text, and §4.0 lists the known differences for the other formats.

### 4.1 DRS availability and the third umpire (App. D §1)

- **Minimum requirements for DRS** (verified in SRC-026; the October 2026 text is unchanged in §1 as far as checked):
  - the specified camera set;
  - approved ball-tracking technology;
  - approved sound-based edge detection;
  - a third umpire appointed by the ICC from the Elite or International Panel, **neutral** (not from either team's country);
  - an ICC Technical Officer present.
- **Without DRS:** a home-appointed third umpire handles **Umpire Reviews only**, using camera replays only. Broadcast ball-tracking and edge tools are **not** used.
- **Approved technology categories** (3.8.1):
  - replays at normal speed and slow motion;
  - stump-microphone sound with the replays;
  - ball tracking (two named suppliers);
  - sound-based edge detection (two named suppliers);
  - heat-based edge detection (one named supplier);
  - LED wickets (one named supplier).

  Other technology may be used if the ICC is satisfied on accuracy and time efficiency. Technology can be withdrawn if it proves unreliable (3.8.2–3.8.3).

### 4.2 Player Review procedure (App. D §3.1–3.3, 3.5)

1. **Request:** a "T" sign with both forearms at head height (3.2.1).
2. **Time limit:** within **15 seconds** of the ball becoming dead. The umpire prompts at 10 seconds; late requests are declined (3.2.2).
3. **Consultation:** the captain may consult the bowler and fielders, and the batters may consult each other. For LBW only, they may ask whether the decision was based on "no genuine attempt to play". No outside input is allowed; signals from the dressing room lead to the request being declined (3.2.3).
4. **Big screen:** no replays are shown to spectators until the 15 seconds have passed (3.2.4).
5. **A request cannot be withdrawn** (3.2.6).
6. **The on-field umpire tells the third umpire:**
   - that a review has been requested;
   - the mode of dismissal and the decision;
   - for LBW, whether the umpire judged there was no genuine attempt to play. **If the umpire says nothing, the third umpire assumes a genuine attempt was made** (3.3.2).
7. **Third umpire's duties:**
   - Look for anything indicating the decision should change, withholding no factual information.
   - Report any other mode of dismissal, using the original decision as the default reference (3.3.3–3.3.4).
   - Check all modes of No ball, except illegal bowling actions (3.3.5).
   - If unable to decide "with a high degree of confidence" → **inconclusive; the on-field decision stands. No likelihoods or probabilities may be given** (3.3.6).
8. **The on-field umpire decides,** reversing only if the information shows the original decision was incorrect (3.3.8–3.3.9). A reversal is preceded by the "revoke last signal" (3.5.1).

### 4.3 Allocation and categorisation (App. D §3.6–3.7)

- **Maximum of two "Unsuccessful" Player Reviews per team per innings** (3.6.1). In a Super Over, one per innings.

```toon
review_outcomes[5]{category,outcome,counts_against_limit,clause}:
  Successful,decision reversed,no,3.6.2
  Unsuccessful,decision unchanged (incl. Out unchanged by a different mode),yes,3.6.3/3.6.5
  Unchanged – Umpire's Call,LBW unchanged solely on Umpire's Call,no,3.6.4
  No ball – no evaluation required,Not out unchanged because the delivery was a No ball,no,3.6.6
  Failure of technology,Unsuccessful reinstated by the Match Referee,no,3.6.8
```

- If an Umpire Review on the same delivery makes a Player Review unnecessary, the Player Review is disregarded (3.6.7).
- Reviews of separate incidents on the same delivery are resolved **in chronological order**. A dismissal in the first makes the ball dead and ends the investigation (3.9.1). This is consistent with event-ordered adjudication (RN-001).
- The scoreboard shows the remaining reviews (3.6.10).

### 4.4 LBW review: zones and Umpire's Call (App. D §3.4)

The order of checks is: fair delivery (36.1.1) → bat first? (36.1.3) → **Landing** → **Impact** → **Wicket**.

| Element | Zone (geometry) | Reported categories |
|---|---|---|
| **Landing** (centre of the ball at landing; called "pitching" before October 2026) | 2-D **Landing Zone** between the bases of both sets of stumps, bounded by lines joining the outsides of the outer stumps | In Line · Outside Off · Outside Leg. Outside Leg → Not out |
| **Impact** (ball at first interception) | 3-D space between the wickets, to any height, bounded by lines through the outsides of the outer stumps | **In Line:** centre inside. **Umpire's Call:** some part inside, centre outside (with an "off side" sub-category when there was no genuine attempt). **Outside:** no part inside (with off/leg sub-categories when there was no genuine attempt) |
| **Wicket** (ball as it hits or passes the wicket) | 2-D outline of the whole wicket including protruding bails | **Hitting:** centre inside. **Umpire's Call:** hitting, but the centre is not inside. **Missing** |

**Decision rules [K3 · VERIFIED · V1]:**
- **Not out under review (Impact):**
  - with a genuine attempt to play, impact must be **In Line** to become Out (3.4.5.4);
  - with no genuine attempt, In Line, Umpire's Call (off) or Outside (off) (3.4.5.5).
- **Out under review (Impact):**
  - with a genuine attempt, it is reversed only if **Outside** (3.4.5.6);
  - with no genuine attempt, only if **Outside (leg)** (3.4.5.7).
- **Not out under review (Wicket):** the ball must be **Hitting** to become Out (3.4.6.4).
  - **Distance exception:** even when Hitting, In Line, and pitched In Line or Outside Off, the decision stays Not out if the first interception was **≥ 300 cm** from the stumps, **or > 250 cm and < 300 cm** with **< 40 cm** between pitching and interception (3.4.6.4).
- **Out under review (Wicket):** it is reversed only if **Missing** (3.4.6.5).
- **Ball hits the batter on the full and would have pitched before the wicket:** the path is projected per Law 36.2.3 and shown from directly above. **The predicted height after pitching is not given and stays the bowler's end umpire's judgement** (3.4.7–3.4.9).

### 4.5 Other evidential rules

- **Moment the wicket is broken** (App. D §4): the first frame in which a bail has lost all contact with the top of the stumps, provided later frames show it permanently removed. With LED wickets, the first frame in which the lights illuminate, with the same permanence condition.
- **No ball found after a dismissal** (2.6.3–2.6.4):
  - the batter is Not out, except for Obstructing the field;
  - **a front-foot No ball called only after the ball became dead gives the batting side the reversal and the 1 run, but no runs that would have followed.** If the batters crossed while the ball was in the air before a catch, they return to their original ends and no runs are credited.
- **Inconclusive defaults:** the on-field decision stands (3.3.6); no boundary (2.3.3); no camera contact (2.7.3).

## 5. Relevant Laws and regulations

Laws 2, 21.5, 29, 31, 32–39, 36 (SRC-008); SRC-026 App. D; ICC Illegal Bowling Regulations (not yet read).

## 6. Scientific evidence

**Pending (part 2).** To be researched:
- published accuracy and validation of ball-tracking and edge detection, including measurement uncertainty, which is the rationale for the Umpire's Call zones;
- independent studies of LBW decision accuracy.

**No accuracy figures are claimed until sourced.**

## 7. Mathematical relationships

The zone definitions in §4.4 are geometric predicates on:
- ball centre position against the zone boundaries;
- ball extent (radius) against the zone boundaries.

They use the Law 8 wicket geometry and the ball radius from Law 4. A formal predicate specification is a K4 task for G2/G8.

## 8. Practical examples

- Impact centre 1 mm outside the off-stump line, part of the ball overlapping the zone, with a genuine shot: Umpire's Call (Impact). A Not out stands.
- A review that the Laws allow but the playing condition does not: an LBW impact 3.1 m from the stumps, "Hitting" and In Line, on review of a Not out → stays Not out (3.4.6.4).

## 9. Important exceptions

- Timed out cannot be reviewed.
- Illegal bowling actions are excluded from No-ball checks, except prohibited "Specific Variations".
- Matches between a Full Member and an Associate, or between Associates, are exempt from the camera minimums (1.1.4).

## 10. Potential simulation implications

[K4 · PROPOSAL — none adopted; D-015 governs]
- **Evidence is derived from simulation truth (layer 1).** A digital review can reconstruct the exact path, contacts and frames from the event log.
- **Implication:** with precision umpiring there is nothing for review to overturn (CMKB-11 §10.2). A review system is meaningful when:
  - (a) on-field calls use a disclosed human-like model, or
  - (b) "review evidence" deliberately includes a **modelled measurement uncertainty**, an analogue of the reasons for the real Umpire's Call zones.

  Both must be configured before the match, symmetric for both sides, seeded and reproducible (REQ-063, REQ-067).
- **Zone predicates** (§4.4) map directly onto event-log facts. Cost: a few geometric tests per review (K4 · HYPOTHESIS until measured).
- **Protocol state:** reviews remaining per team per innings, outcome categorisation (§4.3), the 15-second request window (real time vs game time is a K5 decision), chronological resolution (3.9.1).

### 10.1 Review-04 research findings (K4 · PROPOSAL / K2 where marked)

**DRS-001 — a meaningful role for review without artificial errors.** In real cricket, review corrects **perception error** by on-field humans. In a simulation, options that do not inject arbitrary mistakes are:
- **(a) Precision mode:** review is unnecessary for outcomes. It may still serve as **explanation** (showing the evidence) and as a ceremony, with no outcome effect and no review count.
- **(b) Perception-based umpire model:** on-field calls are made from a **physically motivated observation model** — the umpire's actual viewpoint, distance, occlusion by players, and the frame timing of what the umpire could see (positions per Law 2.9). Errors then arise from **observable conditions**, not random dice. They are seeded, symmetric and disclosed (REQ-062/063/067). Review then corrects exactly what an umpire in that position could not see.
- **(c) Evidence-uncertainty model:** review evidence carries a disclosed measurement-uncertainty band, and the official Umpire's Call categories apply to it.
- **Assessment:** (b) is the most authentic and the most defensible for integrity, because errors are explainable ("the umpire's view was blocked"). It needs CMKB-11 perception research (UMP-005, pending). **No option is selected; this is a Founder decision for G8 or later.**

**DRS-002 — two kinds of tolerance, never mixed.**
- **Numerical simulation tolerances** (K4/K6): floating-point and step-size limits in computing contacts, crossings and positions. They must be far smaller than any decision threshold, and are validated in G2/G3 (D-015).
- **Official decision tolerances** (K3): the ICC categories — Umpire's Call (centre vs any part of the ball inside a zone), the 300/250/40 cm rule, inconclusive → decision stands. These are **rules of the sport**, applied to the evidence.
- A simulation **must not** use Umpire's Call to hide numerical error. It must not widen or narrow official thresholds. Near a threshold, numerical error must be shown to be smaller than the distance to the threshold, or the case is flagged (see DRS-005).

**DRS-003 — timing, latency and fairness in multiplayer.**
- The real window is 15 s of **wall-clock time after the ball is dead** (3.2.2).
- In online play:
  - measure the window **on the server** from the server's dead-ball event;
  - give each client a latency allowance (e.g. add the measured one-way latency, capped), or use a fixed game-time window applied identically;
  - the server timestamps the request.
- An AI side must face the same window, with no instant decisions that exploit server knowledge.
- K4 · PROPOSAL; the network model is researched in the G2 networking spike.

**DRS-004 — no privileged evidence before the decision to review.**
- The real conditions forbid outside input and big-screen replays until the 15 s have elapsed (3.2.3–3.2.4).
- The game must likewise **withhold** replays, tracking views, "impact/hitting" indicators and any data derived from simulation truth from the deciding player and the client until a review is requested or the window expires.
- Server-authoritative design means clients never receive the hidden evidence early (anti-cheat, REQ-035).
- Only information a real player could have — their own view of the replay of play, and the LBW "no genuine attempt" query (3.2.3) — is allowed.

## 11. Potential gameplay implications

[K5 · PROPOSAL]
- An **original** review presentation: our own visual language for the pitching, impact and wicket checks and for edge evidence. No supplier names, looks or sounds (REQ-065, RISK-014).
- Review as a tactical resource (limited per innings) in modes with human-like calls.
- An educational "explain this decision" view showing the Law and the zone results (D-015 principle 10).

## 12. Known uncertainties

- Test and T20I differences (allocation, Umpire's Call treatment): **not read**.
- The scientific basis and numerical rationale of the zone and distance rules: not yet sourced.
- Whether the version of the ODI conditions read is the latest in force on 2026-11-30: the edition date is July 2025; later amendments are not checked.

## 13. Further research requirements

Part 2:
- Test and T20I Appendix D, and the women's conditions;
- the ICC Illegal Bowling Regulations;
- ball-tracking accuracy literature;
- the ICC Big Screen Policy;
- the Super Over review rules (one per innings, App. E onwards).

## 14. Source references

SRC-008, SRC-026 (superseded), SRC-032, SRC-033, SRC-034.

## 15. Validation and test scenarios

`VS-R-nnn`:

| ID | Scenario | Expected | Clause |
|---|---|---|---|
| VS-R-001 | Player Review requested 16 s after the ball became dead | Declined | 3.2.2 |
| VS-R-002 | LBW Not out reviewed; genuine attempt; impact Umpire's Call; wicket Hitting | Not out stands; "Unchanged – Umpire's Call"; review retained | 3.4.5.4, 3.6.4 |
| VS-R-003 | LBW Out reviewed; no genuine attempt; impact Outside (off); wicket Hitting | Out stands | 3.4.5.7 |
| VS-R-004 | LBW Not out reviewed; Hitting, In Line; impact 310 cm from the stumps | Not out stands | 3.4.6.4 |
| VS-R-005 | LBW Not out reviewed; impact 270 cm from the stumps; pitching to impact 35 cm; Hitting | Not out stands | 3.4.6.4 |
| VS-R-006 | (a) The batter reviews a Caught Out decision and a No ball is found. (b) The fielding captain reviews a Not out LBW decision and a No ball is found | (a) Reversed to Not out; categorised **Successful**; does not count. (b) Not out unchanged; categorised **"No ball – no evaluation required"**; does not count | 3.6.2, 3.6.6, 3.3.5 |
| VS-R-007 | Out reviewed; the third umpire finds a different mode of dismissal | Out stands (new mode); review **Unsuccessful** | 3.6.5 |
| VS-R-008 | Same delivery: Umpire Review (run out) and Player Review (caught) | Resolved chronologically; the first dismissal makes the ball dead | 3.9.1 |
| VS-R-009 | Boundary referral inconclusive | No boundary | 2.3.3 |
| VS-R-010 | **Threshold set (DRS-005), distance rule.** Impact at **300.0 cm**, **299.9 cm** and **300.1 cm** from the stumps (Hitting, In Line, landed In Line) | 300.0 → stands Not out (≥ 300); 299.9 → outcome depends on the landing-to-impact distance (next row); 300.1 → stands | 3.4.6.4 |
| VS-R-011 | Impact at **250.0 cm** (with landing-to-impact 30 cm), **250.1 cm** (30 cm), **260 cm** with landing-to-impact **40.0 / 39.9 / 40.1 cm** | 250.0 → the rule does **not** apply (needs > 250) → eligible Out; 250.1 + 30 → stands Not out; 260 + 40.0 → eligible Out (needs < 40); 260 + 39.9 → stands; 260 + 40.1 → eligible Out | 3.4.6.4 |
| VS-R-012 | **Zone edge (Impact).** Ball centre exactly on the Impact Zone boundary line; centre 0.1 mm inside; centre 0.1 mm outside with part of the ball inside | Boundary-inclusion convention **OPEN** (the ICC text says "inside" without defining the edge) → flag; inside → In Line; outside with overlap → Umpire's Call | 3.4.5.3 |
| VS-R-013 | **Zone edge (Wicket).** Centre exactly on the Wicket Zone outline; just inside; just outside but hitting | As VS-R-012: edge convention OPEN; inside → Hitting; outside but hitting → Umpire's Call | 3.4.6.3 |
| VS-R-014 | **Timing.** Request at 14.9 s, 15.0 s and 15.1 s after dead ball (server time) | 14.9 → accepted; 15.0 → accepted (limit is "no more than 15 s"); 15.1 → declined | 3.2.2 |
| VS-R-015 | **Allocation.** Test: third Unsuccessful review in an innings, then a fourth request. ODI/T20I: the same after two | Test: a 4th request is ineligible after 3 Unsuccessful; ODI/T20I: a 3rd is ineligible after 2 | 3.6.1 (each format) |

