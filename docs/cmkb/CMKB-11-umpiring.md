# CMKB-11 — Umpiring and Officiating

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-14; review 04 UMP-001–006 addressed or scheduled — see the resolution record) |
| Depth | D3 for adjudication and appeals; D2 for match management (D-013) |
| Risk class | **R1** throughout (umpiring is listed as R1 in CM-012 §3b) |
| Verification | V1 against SRC-008 (MCC Laws 2026) and the **current ICC men's playing conditions, effective October 2026** (ODI SRC-032, Test SRC-033, T20I SRC-034). SRC-026 (July 2025) is superseded |
| Dependencies | DEP-002: the Laws content relies on the Laws Register (PR #1, V1). Conclusions here are **provisional** until it reaches V2 |
| Updated | 2026-11-30 |

The Laws Register (PR #1) already holds the **adjudication rules**: what is out, what is a No ball, and so on. This domain covers **who decides, how, when, from where, and how the decision is communicated**, plus how a game could model that. It refers to the Register and does not duplicate it.

## 1. Purpose and scope

The scope comes from CM-000C:
- officials;
- jurisdiction;
- positioning and observation;
- signals and communication;
- appeals, consultation and withdrawal;
- referrals;
- match management, player safety and conduct;
- exceptional cases;
- simulation and gameplay models for umpiring.

## 2. Authoritative definitions

**[K3 · VERIFIED · V1]**
- **Umpires (Law 2):** two umpires control the game impartially. One stands at each end.
  - The **bowler's end umpire** stands where they do not interfere with the bowler's run-up or the striker's view (2.9).
  - The **striker's end umpire** may stand on the off side instead of the on side, provided they inform the fielding captain, the striker and the other umpire (2.9).
  - The umpires change ends after each side has had one completed innings (2.10).
- **Decisions:** an umpire may alter a decision only promptly, and never so as to bring a dead ball back into play (2.12, 20.6). Disagreements are decided by the umpires together (2.11).
- **Match officials in ICC men's ODIs** (SRC-026 clause 2.1.2; to be re-confirmed against SRC-032, part 2):
  - an ICC Match Referee;
  - two on-field umpires (one ICC appointee, one Home Board appointee);
  - a **third umpire**, appointed by the ICC for DRS matches or by the Home Board otherwise. The third umpire is the emergency on-field umpire in non-DRS matches;
  - a **fourth umpire** (Home Board appointee), who is the emergency on-field umpire in DRS matches.
- Neither team may object to the appointment of an umpire or referee (SRC-026, 2.1.4).

## 3. Classification and taxonomy

| Layer | Decision types |
|---|---|
| Ball-by-ball adjudication | Delivery legality (No ball modes, Wide), Dead ball, boundary 4/6, byes and leg byes, short runs, crossing and ends |
| Dismissal adjudication | Bowled, Caught, LBW, Run out, Stumped, Hit wicket, Hit the ball twice, Obstructing, Timed out; precedence (Laws Register §3.4) |
| Appeals process | Appeal timing and validity, jurisdiction, consultation, recall under misapprehension, withdrawal (Law 31) |
| Referral process | Umpire Review and Player Review to the third umpire (CMKB-13) |
| Fair play and conduct | Unfair play (Law 41), including dangerous and unfair bowling (41.6–41.8); players' conduct (Law 42) |
| Match management | Start and stop of play, intervals, fitness for play, light and weather, the result, interruptions (Laws 2.7, 11–16); interrupted-match targets (CMKB-14 §4) |

**Pending (WP-14 part 2):** Laws 41 and 42 in detail, Law 2.7–2.8 (fitness and dangerous conditions), the Spirit of Cricket, ICC fielding restrictions and concussion replacements.

## 4. Verified real-world characteristics

### 4.1 Jurisdiction matrix

**[K3 · VERIFIED · V1]** Sources: Law 31.5 and 27.3.2 (SRC-008); ICC Appendix D (SRC-026).

| Decision | Answered by | May consult or refer | Notes |
|---|---|---|---|
| Bowled, Caught, LBW, Hit the ball twice, Obstructing, Run out (bowler's end), Timed out | Bowler's end umpire | Striker's end umpire on points of fact (31.6); third umpire per §4.3 | If doubt remains after consultation → Not out (31.6) |
| Hit wicket; Stumped; Run out at the keeper's end | Striker's end umpire | Third umpire (Umpire Review, SRC-026 App. D 2.1) | — |
| Keeper position No ball (27.3) | Striker's end umpire | — | — |
| On-side fielder limit No ball (28.4) | Striker's end umpire | — | — |
| Front-foot No ball (21.5) | Bowler's end umpire. In ICC matches the **third umpire checks every delivery's front foot** and advises the bowler's end umpire, who calls it (SRC-026 App. D 2) | — | Playing-condition variation on the Law |
| Fielder encroaching on the pitch (28.5) | Bowler's end umpire | — | — |
| Thrown delivery (21.2) | Primarily the striker's end umpire; either may call (21.2) | — | — |
| Boundary 4/6; fielder–boundary contact; runs from an overthrow | Bowler's end umpire | Third umpire (SRC-026 App. D 2.3) | Inconclusive → **no boundary** (2.3.3) |
| Short run | Umpire at the relevant end (18.4, 18.5) | **The third umpire automatically reviews every Short run call** in ICC matches (SRC-026 App. D 2.5.1) | — |
| Ball striking an overhead camera or cable | On-field umpires | Third umpire (App. D 2.7) | Inconclusive → **no contact** |

### 4.2 Signals register

**[K3 · VERIFIED · V1]** (Law 2.13, SRC-008). Gestures are paraphrased. Communication rules:
- Signals are repeated to the scorers when the ball is dead, except Out, and each signal must be acknowledged (2.13.1.2, 2.13.2).
- Where there are several signals, they are given in the order the events occurred (2.13.2.1).

| Signal | When made | Gesture (paraphrase) |
|---|---|---|
| Dead ball | In play | Crossing and re-crossing the wrists below the waist |
| No ball | In play | One arm extended horizontally |
| Out | In play | Index finger raised above the head ("Not out" is called) |
| Wide | In play | Both arms extended horizontally |
| Boundary 4 | Ball dead, to scorers | Arm waved side to side, finishing across the chest |
| Boundary 6 | Ball dead, to scorers | Both arms raised above the head |
| Bye | Ball dead | Open hand raised above the head |
| Leg bye | Ball dead | Hand touches a raised knee |
| Short run | Ball dead | One arm bent upward, fingertips touching the nearer shoulder |
| Revoke last signal | Ball dead | Each hand touches the opposite shoulder |
| New ball | Ball dead | Ball held above the head |
| Commencement of last hour | Ball dead | Pointing to a raised wrist |
| 5 penalty runs to batting side | Ball dead | Repeated tapping of one shoulder with the opposite hand |
| 5 penalty runs to fielding side | Ball dead | One hand placed on the opposite shoulder |
| Level 3 / Level 4 conduct | Ball dead | Two-part signals (Law 42) |
| Free Hit | ICC ODI/T20I condition (SRC-032 21.18.5, 2.13.1.3) | After the No ball signal: one arm straight up, moved in a circle |
| Powerplay over / phase change | ICC ODI condition (SRC-032 2.13.1.3, 28.7.2.5) | Arm rotated in a large circle |
| Fast short delivery No ball | ICC condition (SRC-032 41.6.1.8) | No ball signal, then a tap on the head with the other hand |
| TV-screen shape (referral) | Playing condition | Shape of a TV screen drawn with the hands (SRC-026/SRC-032 App. D 2.1.2, 3.3.1) |
| Player Review request | Playing condition | A "T" made with the forearms at head height, by the player (SRC-026 App. D 3.2.1) |

**UMP-004 — Law vs ICC signal sets differ.** The ICC ODI list (SRC-032 2.13) **adds** Free Hit and Powerplay and keeps only the **Level 4** conduct signal. It **omits** the Law's New ball, Commencement of last hour and Level 3 signals (ICC discipline uses the ICC Code of Conduct). Test and T20I signal lists are to be compared in part 2.

### 4.2a Appeal → consultation → referral → review workflow (UMP-006)

[K3 · VERIFIED · V1 for each step's rule; the sequence is our synthesis]

1. **Ball becomes dead** (Law 20) or an incident occurs while the ball is in play.
2. **Appeal** by a fielder (31.1). It must be made before the next run-up starts or Time is called. An appeal made before the next over starts survives the call of Over (31.3).
3. **Jurisdiction:** the umpire with jurisdiction answers (31.5).
4. **Consultation:** on points of fact, with the other umpire (31.6). Doubt after consultation → Not out.
5. **Umpire Review (optional):** for run out, stumped, bowled or hit wicket the umpire refers (TV signal). For catches, bump balls and obstructing, the umpire first consults the colleague, then the third umpire. Boundary, same-end and camera-contact questions go by radio. The third umpire's front-foot and short-run checks are automatic (SRC-032 App. D §2).
6. **Decision signalled:** Out (finger) or Not out (called).
7. **Player Review window:** 15 s from dead ball, with a prompt at 10 s. Only the dismissed batter (for Out) or the fielding captain (for Not out) may request it. No outside input; no big-screen replays until 15 s have passed (App. D 3.1–3.2).
8. **Review:** the third umpire checks No ball modes and the evidence; the on-field umpire reverses or maintains; revoke last signal then the new signal (3.3–3.5).
9. **Categorise** the review and update the count (3.6).
10. **Recall or withdrawal:** a batter who left under a reasonable misapprehension may be recalled before the next ball comes into play (31.7). An appeal may be withdrawn with the umpire's consent before then (31.8).
11. **Signals to the scorers** in event order, each acknowledged (2.13.2). **Match state is updated.**

Machine-readable form: to be drafted with the event-ordering research (RN-001) — not an implementation.

### 4.3 Referral to the third umpire

The full protocol, including Player Reviews, is in CMKB-13. Defaults when the evidence is inconclusive **[K3 · VERIFIED · V1]**:
- for referrals, the **on-field decision stands** (App. D 3.3.6);
- for boundary questions, **no boundary** (2.3.3);
- for camera contact, **no contact** (2.7.3).

The third umpire **must not give answers in terms of likelihood or probability** (3.3.6).

## 5. Relevant Laws and regulations

Laws 2, 3, 20, 21, 22, 27.3, 28.4–28.5, 31, 41, 42 (SRC-008). ICC Men's ODI Playing Conditions clause 2 and Appendix D (SRC-026). The Test and T20I equivalents are **pending** (WP-10 / WP-14 part 2).

## 6. Scientific evidence

**Pending (WP-14 part 2; UMP-003, UMP-005).** The perception model needed for DRS-001 option (b) depends on this evidence: positioning, viewing angle, occlusion, and decision accuracy by decision type. To be researched: peer-reviewed studies of umpire decision accuracy (especially LBW), perceptual limits and observation angles. No claims are made until sourced.

## 7. Mathematical relationships

N/A for officiating as such — the reason is that the formulas live with the decisions they support. The geometric zones used in ball-tracking review are in CMKB-13 §4.4.

## 8. Practical examples

See the Laws Register validation scenarios (VS-L-001–046). Umpiring-process scenarios are in §15.

## 9. Important exceptions

- In ICC matches, playing conditions change **who** checks front-foot No balls (the third umpire, every ball) and short runs (an automatic third-umpire check). The Law text is unchanged. This is a K3 playing-condition variation that the rules-engine layering must represent (REQ-022).
- In non-DRS matches, the third umpire may use **camera replays only**. Ball-tracking and edge-detection tools are not used for Umpire Reviews (SRC-026 App. D 1.1.6).

## 10. Potential simulation implications

[K4 · PROPOSAL — none adopted; D-015 (Recommended, awaiting Founder approval) governs]

### 10.1 The seven-layer adjudication model (CM-000C)

| # | Layer | In a simulation | Determinism |
|---|---|---|---|
| 1 | Physical ground truth | The simulation's event log. This is **simulation truth, not real-world truth** (D-015) | Deterministic |
| 2 | Umpire observation | What a virtual umpire "perceives". It equals layer 1 in precision mode; in a human-like mode it is filtered by a configurable perception model | Deterministic given a seed and configuration |
| 3 | Interpretation of Laws | Laws engine applied to the observed facts (Laws Register) | Deterministic |
| 4 | Initial decision | On-field call, with signals and their order | Deterministic |
| 5 | Review evidence | Replays and "technology" views derived from layer 1, with the zones and tolerances of CMKB-13 | Deterministic |
| 6 | Final decision | Protocol outcome (CMKB-13), e.g. reversed, stands, Umpire's Call | Deterministic |
| 7 | Match-state consequences | Score, wickets, balls, ends, review counts | Deterministic |

### 10.2 Umpiring modes (research options, none selected — REQ-066)

| Mode | Description | Integrity considerations |
|---|---|---|
| **Precision** | Observation = ground truth; objective decisions within validated tolerances | Fully reproducible. **Finding: in this mode a review system has nothing to correct.** Reviews would only matter for judgement calls (§10.3) or as presentation |
| **Human-like** | Configurable, documented perception error (e.g. on LBW projection or faint edges), applied symmetrically to both sides, seeded and reproducible | Must be disclosed and fixed before the match (REQ-067). Must never depend on hardware or network. Risk of being perceived as unfair (RISK-015) |
| **Traditional (no review)** | Human-like or precision on-field calls with no referrals | Authentic for lower levels of cricket. With human-like errors, outcomes are less controllable |

### 10.3 Judgement calls needing explicit rules

Each is a configurable, transparent criterion (REQ-062), shared with the Laws Register open items:
- "finally settled" (20.1.2);
- "within reach of a normal cricket stroke" (22.1.2);
- "genuine attempt to play" (36.1.4, 23.2.1);
- control of the ball and of the fielder's own movement (33.3);
- deliberate vs accidental (21.9, 37, 41.4);
- inadvertent contact (23.2.2);
- intention to assist (19.5.1);
- overthrow vs misfield (19.8.2).

### 10.4 Performance

[K4 · HYPOTHESIS, unmeasured — EQ-009 rule] Adjudication over a per-delivery event log should be cheap compared with rendering. It is to be measured on RH-1 in the G2 experiment (RN-001).

## 11. Potential gameplay implications

[K5 · PROPOSAL]
- Umpire signals as animations and scorer acknowledgements, in event order.
- Appeals by human players (button) and AI fielders.
- Umpire mode selected per match, before it starts. Ranked play would probably use precision or a fixed, disclosed configuration. **This is a Founder decision** (competitive integrity).
- Explanations: every significant decision can show "why" (which Law, which facts), per D-015 principle 10.

## 12. Known uncertainties

- Test and T20I differences in officials and protocols (pending).
- How human umpire accuracy really varies (no scientific source yet).
- Whether a human-like mode is desirable at all (Founder and playtest question).

## 13. Further research requirements

WP-14 part 2:
- Laws 41 and 42 in full;
- dangerous and unfair bowling (41.6–41.8) and ICC bouncer limits;
- player safety and concussion;
- the Spirit of Cricket;
- fielding restrictions and powerplays (ICC);
- penalty administration;
- umpire training materials (MCC/ACO);
- umpire-accuracy literature;
- Test and T20I playing conditions.

## 14. Source references

SRC-008 (PR #1), SRC-026.

## 15. Validation and test scenarios

`VS-U-nnn` (research specifications):

| ID | Scenario | Expected | Source |
|---|---|---|---|
| VS-U-001 | LBW appeal; the bowler's end umpire is still doubtful after consulting the striker's end umpire | Not out | 31.6 |
| VS-U-002 | Run-out appeal at the keeper's end | Answered by the striker's end umpire | 31.5 |
| VS-U-003 | A delivery with both a Wide and a 5-run penalty event | Signals given to the scorers in event order; each acknowledged | 2.13.2 |
| VS-U-004 | Boundary referral; replays inconclusive | No boundary | SRC-026 App. D 2.3.3 |
| VS-U-005 | Non-DRS match; the third umpire is asked about a stumping | Camera replays only; no tracking or edge tools | SRC-026 App. D 1.1.6 |
| VS-U-006 | Precision mode vs human-like mode with the same seed and configuration | Identical outcomes on all clients and on replay | D-015, REQ-063 |
