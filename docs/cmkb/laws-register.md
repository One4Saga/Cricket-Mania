# Laws & Playing Conditions Register

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-02 part 1, revised after independent review 01) |
| Edition | MCC Laws of Cricket, 2017 Code, **4th Edition (2026)**, effective 1 October 2026 |
| Primary source | SRC-008 (full text; SHA-256 recorded in the Source Registry) |
| Secondary sources | SRC-002 (MCC change summary), SRC-001, SRC-004 |
| Category | K3 (Law) unless marked otherwise |
| Updated | 2026-11-30 |

**Change history**
- v0.1: index of 42 Laws plus entries for Laws 17–23 and 29–40, drafted from automated summaries of SRC-008 and SRC-002.
- v0.2: every entry was re-checked line by line against the extracted SRC-008 text. Corrections follow review 01 (F-001–F-010, see `docs/research/reviews/WP-02-review-01-resolution.md`) and the self-audit (SA-01–SA-14). New §3 covers cross-cutting rules. Scenarios moved to `docs/cmkb/law-validation-scenarios.md`. Implementation commitments were removed (§8).

**Copyright:** the Laws are © Marylebone Cricket Club. Everything below is a paraphrase cited by clause number; no Law text is reproduced. Read SRC-008 for the authoritative wording.

## Verification status (CM-012 §3a)

| Level | Meaning | This document |
|---|---|---|
| V0 | Primary-source extraction (read or summarised, not yet checked line by line) | — |
| V1 | Internally verified: Claude checked each paraphrase and clause number against the primary text | **All K3 entries in §1–§7** |
| V2 | Independently verified by a second reviewer against the primary text | Pending (review 02) |
| V3 | Founder approved | Pending |

Simulation notes are K4 and gameplay notes are K5. All are labelled PROPOSAL or ASSUMPTION and none are binding.

## Statement classes used in this register (Founder directive, 2026-11-30)

| Class | Marker | Meaning |
|---|---|---|
| Official legal requirement | K3 · VERIFIED | What the Law text says |
| Unresolved legal interpretation | K3 · **OPEN** (Q-L-nn) | The Law text alone does not settle the case; an authoritative interpretation is being sought. Never encoded as a requirement |
| Scientific finding | K2 | Not used in this register |
| Simulation assumption | K4 · ASSUMPTION / PROPOSAL | How the simulation might represent a Law; provisional |
| Gameplay proposal | K5 · PROPOSAL | A player-facing choice; needs a Founder decision |
| Implementation decision | K6 | None made in G0 (D-010, D-011) |

**Open interpretations:** Q-L-01 to Q-L-07 (`law-validation-scenarios.md` §3). The airborne-boundary cases (Q-L-02, Q-L-06, Q-L-07) are analysed across Laws 19.4, 19.5, 19.7, 19.8, 20.1, 33.2 and 33.3 in `docs/research/IA-01-law-19-airborne-boundary.md`, which also sets simulation assumptions SA-L-01–04 (K4, not Law). Per CM-000F, no external interpretation will be sought.

**Note on SRC-002.** The MCC change summary mis-attributes at least two clauses when compared with the full text: No ball revocation is 21.11, not 21.12; and the 21.9 description does not match the 2026 text. In this register the 2026-change column in §2 is therefore marked V0 wherever it has not been checked against SRC-008 (RISK-013).

---

## 1. Edition facts

- **[K3 · VERIFIED · V1]** The 2026 edition is the 4th edition of the 2017 Code. It has 73 material changes and takes effect on 1 October 2026 (SRC-001, SRC-002).
- **[K3 · VERIFIED · V1]** Law 29 is titled "The wicket is broken" and Law 30 "Batter out of their ground" (SRC-008).
- **[K1 · VERIFIED]** ICC's Cricket Committee was to consider adopting these changes into international playing conditions (SRC-004). Current ICC adoption is **unverified** (Q-003; WP-10).
- **[K1 · VERIFIED · V1]** MCC states that at least two 2026 changes, including the 19.5.2 boundary-catching change, had already been adopted by ICC before the 2026 edition (SRC-003). Reporting from June 2025 places ICC's adoption of the 19.5.2 change in that month (SRC-010). The ICC clause text has not yet been read (WP-10).

## 2. Index of all 42 Laws

Relevance codes:
- **S** — shapes physics or delivery-level adjudication
- **M** — match engine
- **A** — administrative or off-field
- **C** — conduct

The "2026 changes" column comes from SRC-002 (V0) unless a § reference shows the clause was checked against SRC-008.

| Law | Title (2026) | Rel. | Depth | 2026 changes per SRC-002 | Covered in |
|---|---|---|---|---|---|
| Pre. | The Spirit of Cricket | C | D2 | — | WP-10 |
| 1 | The players | M | D2 | 1.2 | WP-10 |
| 2 | The umpires | M | D2 | 2.4, 2.7.4, 2.13.2.2 (new) | §3.2 (2.13.2) |
| 3 | The scorers | A | D1 | — | WP-10 / CMKB-14 |
| 4 | The ball | S | D3 | 4.1, 4.4, 4.6 | §5 |
| 5 | The bat | S | D3 | 5.8; App. B.7 | §5 |
| 6 | The pitch | S | D3 | — | §5 |
| 7 | The creases | S | D3 | — | §5 |
| 8 | The wickets | S | D3 | 8.1 | §5 |
| 9 | Preparation and maintenance of the playing area | A | D2 | 9.2 | WP-09/10 |
| 10 | Covering the pitch | A | D1 | 10.2 | WP-10 |
| 11 | Intervals | A | D1 | — | WP-10 |
| 12 | Start of play; cessation of play | M | D2 | 12.2, 12.3, 12.5.2 | WP-10 |
| 13 | Innings | M | D2 | — | WP-10 |
| 14 | The follow-on | M | D1 | — | WP-10 |
| 15 | Declaration and forfeiture | M | D1 | 15.1, 15.2 | WP-10 |
| 16 | The result | M | D2 | 16.3.2 | WP-10 |
| 17 | The over | M | D3 | 17.5.2 | §4.1 |
| 18 | Scoring runs | M | D3 | 18.5.1, 18.5.2, 18.11.1, 18.13 | §3.5–§3.7, §4.2 |
| 19 | Boundaries | S | D3 | 19.5.2 (new), 19.8 | §4.3 |
| 20 | Dead ball | S | D3 | 20.1.1.1, 20.4.2.x | §3.1, §4.4 |
| 21 | No ball | S | D3 | 21.6, 21.7, 21.9, 21.12 (see note above) | §4.5 |
| 22 | Wide ball | S | D3 | 22.1.3 | §4.6 |
| 23 | Bye and Leg bye | S | D3 | 23.3 | §4.7 |
| 24 | Fielder's absence; substitutes | M | D2 | 24.2.1 (new), 24.2.8 | §3.9 (24.2.1) |
| 25 | Batter's innings; runners | M | D2 | 25.6.5, 25.6.6, 25.7.2, 25.8 | §3.9 (25.8) |
| 26 | Practice on the field | A | D1 | 26.4.1 | WP-10 |
| 27 | The wicket-keeper | S | D3 | 27.3.1, 27.4.1.1, 27.5 | §3.8 |
| 28 | The fielder | S | D3 | 28.2.1 | §3.9 |
| 29 | The wicket is broken | S | D3 | title | §4.8 |
| 30 | Batter out of their ground | S | D3 | — | §3.6, §4.9 |
| 31 | Appeals | M | D3 | 31.7 | §4.10 (umpiring depth → CMKB-11) |
| 32 | Bowled | S | D3 | 32.1.2 | §4.11 |
| 33 | Caught | S | D3 | 33.2.2 | §4.12 |
| 34 | Hit the ball twice | S | D3 | 34.3, 34.4 | §4.13 |
| 35 | Hit wicket | S | D3 | 35.1.1, 35.2 | §4.14 |
| 36 | Leg before wicket | S | D3 | terminology | §4.15 |
| 37 | Obstructing the field | S | D3 | 37.1.3 (new), 37.5.2 | §4.16 |
| 38 | Run out | S | D3 | 38.3, 38.5 | §4.17 |
| 39 | Stumped | S | D3 | — | §4.18 |
| 40 | Timed out | M | D2 | — | §4.19 |
| 41 | Unfair play | C | D2 | 41.4, 41.6–41.8, 41.16, 41.17.x | §3.9 (41.4, 41.5); rest WP-10 |
| 42 | Players' conduct | C | D1 | 42.3.1, 42.4.2.3.3 | WP-10 |
| App. A | Definitions and explanations | S | D3 | A2.7, A2.8, A.6.6, A9.4–A9.6, A10.2, A.12.3 | §3.10 |
| App. B | Law 5 (The bat) | S | D2 | B.7 | CMKB-06 |
| App. C | Laws 6 and 7 | S | D2 | — | CMKB-06 |
| App. D | Law 8 | S | D2 | — | CMKB-06 |
| App. E | Wicket-keeping gloves | S | D1 | — | WP-10 |

## 3. Cross-cutting rules

These rules apply across individual Laws. A single Law paraphrase is not enough wherever one of them applies (review 01 §2). All are **[K3 · VERIFIED · V1]** unless marked otherwise.

### 3.1 Ball lifecycle and dead-ball timing
- The ball comes into play when the bowler starts the run-up, or starts the bowling action if there is no run-up (20.5).
- The ball becomes dead when any of the following happens (20.1.1):
  - it is finally settled;
  - a boundary is scored;
  - a batter is dismissed — dead from the **instant of the incident** causing the dismissal (20.1.1.3);
  - it becomes trapped between a batter's bat and person, or lodges in a batter's or umpire's clothing or equipment;
  - a penalty-run offence occurs under 24.4 or 28.2 (that ball does not count in the over);
  - a fielding-side helmet is struck (28.3);
  - the match is concluded.
- **Finally settled** means the ball is in any fielder's hand(s) or stationary on the ground, **and** the bowler's-end umpire determines it is no longer in play (20.1.2). This is a matter for the umpire alone (20.2).
- When an umpire calls Dead ball under 20.4.2.1–20.4.2.14, the ball is dead from the instant of the causing incident (20.4.2).
- Some calls are delayed so that the non-offending side is not disadvantaged. For these the ball is dead at the moment of the call: 23.3, 25.7, 34.4, 41.2.1 and 42.1.2. Under 34.4 the call is delayed further so that a catch can be completed.
- Over and Time are never called until the ball is dead (20.3). Once the ball is dead, no revoked decision can bring it back into play (20.6).
- **Counting in the over** (20.7, 17.3):
  - A delivered ball that becomes dead before the striker had an opportunity to play it does not count.
  - Otherwise it is a valid ball unless No ball or Wide was called, or it falls under 20.4.2.6, 24.4, 28.2, 41.4 or 41.5.
  - Under 20.4.2.5 (striker not ready) the ball does not count only if the striker made no attempt to play it **and** had an adequate reason (20.7.2).
  - A ball that is not delivered never counts, even if a batter is dismissed (17.3.1).

### 3.2 Several contraventions in one delivery
- When more than one contravention occurs in the same delivery, each Law's sanctions are applied independently unless the Laws state otherwise. If the sanctions contradict each other, those for the **first** contravention apply (2.13.2.2).
- Signals to the scorers are given in the order the events occurred (2.13.2.1).
- **[K4 · PROPOSAL]** These two rules make the order of events legally significant. This is the main reason event-ordered adjudication is being investigated (RN-001).

### 3.3 No ball / Wide precedence and revocation
- A No ball call overrides a Wide call at any time (21.12). The Wide is revoked if the delivery is called No ball (22.3.2).
- **No ball revocation is 21.11, not 21.12** (corrects v0.1).
  - The No ball is revoked if Dead ball is called under 20.4.2.4 (bails fall before the striker could play the ball), 20.4.2.5 (striker not ready), 20.4.2.8 (bowler accidentally drops the ball) or 20.4.2.10 (ball not delivered). It is also revoked if the ball was dead for any reason before the bowler released it (21.11.1).
  - It is revoked under 20.4.2.6 (striker distracted) **unless** the No ball was called under 21.6, the bowler breaking the wicket (21.11.2).
- A Wide is revoked if the ball touches the striker's bat or person before touching any fielder (22.3.1).
- A No ball called during a deliberate fielder distraction or obstruction under 41.4 still stands (41.4.2).
- Neither a No ball nor a Wide call makes the ball dead by itself (21.13, 22.5).

### 3.4 Dismissal precedence
- Bowled takes precedence over every other method (32.2).
- Caught takes precedence over every method except Bowled (33.5).
- Stumped takes precedence over Run out when Stumped's conditions are met (39.1.2, 38.2.2.1).
- Obstructing the field: wilful obstruction that prevents a catch → the striker is out Obstructing (37.3.1). Off a No ball, the batter who caused it is out (37.3.3), except a striker making a lawful second strike in defence of the wicket.
- After a No ball only Laws 34, 37 and 38 can dismiss a batter (21.17). After a Wide only Laws 35, 37, 38 and 39 can (22.9).

### 3.5 Penalty runs
- 5-run or 1-run penalties are awarded under 18.5, Laws 21 and 22, 24.4, 26.4, 27.4.2, 28.2, 28.3, 28.6.3, 41 and 42 (18.6).
- Penalties are restricted under 18.5, 23.3, 25.7, 28.3, 34, 41.14 and 41.15 (18.6).
- When runs are disallowed, the 1-run No ball or Wide penalty stands and 5-run penalties are still allowed, **except** those under 28.3, the helmet penalty (18.2).
- On a dismissal, penalty runs awarded to either side stand (18.8).
- Penalty-run scoring is not affected by a boundary (19.7.5).
- Boundaries from an overthrow or wilful act include penalty runs to either side (19.8.1).

### 3.6 Crossing, grounds and ends
- **Crossed** means the whole of one batter's person and bat has passed the whole of the other's (A.6.6).
- The **original end** is where a batter was when the ball came into play (A.6.7). The **wicket they have left** is the end where they were at the start of the run in progress (A.6.8).
- A batter's ground is the whole area behind the popping crease at that end (A.6.5). Which ground belongs to which batter is set by 30.2.
- **Return to original end** (18.11):
  - after dismissal Bowled, Stumped, Hit the ball twice, LBW, Hit wicket, Caught, or under 25.6.4 or 25.6.5;
  - after a boundary, unless it came from an overthrow or wilful act;
  - when runs are disallowed (except under 18.5.2).
- **Return to the wicket left** (18.12):
  - after Run out (other than 25.6.4/25.6.5), or Obstructing that does not prevent a catch — only if the batters had not crossed at the instant of the incident (18.12.1);
  - if the ball becomes dead during a run for any reason other than a dismissal, and the batters had not crossed (18.12.2).
  - For an overthrow, 18.12.2 applies from the instant of the throw or wilful act (19.8.1).
- **Players decide the end or striker** (18.13; corrects v0.1's "three fielder-decided situations"):
  - Obstructing that prevents a catch — the fielding captain decides where the not-out batter goes (18.13.1, 37.5.2).
  - Deliberate short running — the fielding captain decides who faces (18.13.2).
  - Deliberate distraction, deception or obstruction of a batter under 41.5 — **the batters** decide who faces (18.13.3).
- A run that is **disallowed** is cancelled and the batters are returned to their original ends. A run that is **not scored** (e.g. a short run) is simply not recognised, and the batters are not returned on that account (A.11).

### 3.7 Score attribution
- If the ball was struck by the bat, all runs go to the striker, except 5-run penalties (scored as Penalty runs) and the 1-run No ball penalty, which is a No ball extra (18.10.1).
- If the ball was not struck by the bat, runs are Penalty runs, Byes, Leg byes, No ball extras or Wides. Byes or leg byes off a No ball: only the 1-run penalty is a No ball extra; the rest are byes or leg byes (18.10.2).
- The bowler is debited with the striker's runs, No ball extras and Wides (18.10.3). All runs from a Wide are Wides, debited to the bowler except 5-run penalties (22.7).
- On a dismissal only penalty runs stand (18.8), except:
  - Obstructing: runs completed before the offence count, unless the obstruction prevented a catch;
  - Run out: runs completed before the wicket was broken count; the run in progress does not (18.8.2, 38.5).
- When the ball becomes dead other than at a dismissal, completed runs count plus the run in progress if the batters had crossed (18.9), subject to 23.3, 28.3 and 41.5.8.
- **Unintentional short run** (18.4):
  - the short run is not scored unless a boundary results;
  - a boundary does **not** excuse short running if it came from an overthrow or wilful act (18.4.2; corrects v0.1);
  - two batters short on the same run count as one short run.
- **Deliberate short run** (18.5.1.1): an attempt to make it look as if more than one run was taken while a batter deliberately fails to make good their ground. Abandoning a run is not deliberate short running when there was no intent to deceive (18.5.1.2).
  - Penalty (18.5.2): all runs disallowed; 5 runs to the fielding side; other applicable 5-run penalties except 28.3; the fielding captain chooses the striker.

### 3.8 Wicket-keeper rules
- The keeper is the only fielder allowed gloves and external leg guards. These count as part of their person for 28.2 (27.1).
- A keeper who, by their actions and position when the ball comes into play, plainly cannot perform normal keeping duties loses keeper status for 33.2, 39, 28.1, 28.4 and 28.5 (27.1).
- **Position (27.3):** from the instant of delivery, the keeper must stay wholly behind the striker's wicket until the ball touches the striker's bat or person, passes the striker's wicket, or the striker attempts a run. Breach → No ball, called by the striker's-end umpire (27.3.2).
- **Movement (27.4):** after the ball comes into play and before it reaches the striker, the keeper may move:
  - a few paces forward, unless this brings them within reach of the wicket;
  - laterally, in response to the line of the delivery;
  - in response to the stroke being played or intended.

  Any other significant movement is unfair → Dead ball, the No ball or Wide penalty if applicable, and 5 penalty runs to the batting side (27.4.2).
- **Interference (27.5):**
  - Keeper interfering with the striker's right to play the ball → 20.4.2.6 applies.
  - Keeper or another fielder interfering with a legal second strike → Dead ball; the striker is not dismissed; the ball counts in the over.
  - Wilful interference → 41.4 also applies.
- **Striker interfering with the keeper** while playing or defending the wicket → not out, except under 37.3 (27.6).
- **Stumped:** a rebound from the keeper's person or equipment, or a ball kicked or thrown on by the keeper, counts as the keeper breaking the wicket (39.2).

### 3.9 Fielder restrictions and fielding-side offences
- **Fielder intercepting a delivery (21.9; corrects v0.1).** Except in 27.3 circumstances, if a delivered ball touches any part of a fielder's person before it touches the striker's bat or person or passes the striker's wicket → No ball and immediately Dead ball. If the fielder's action is a **deliberate attempt to obstruct the striker** from playing the ball, 41.4 applies instead.
- **41.4** (deliberate attempt to distract or obstruct the striker while preparing to receive or receiving):
  - immediate Dead ball and 5 penalty runs to the batting side;
  - neither batter can be dismissed and the ball does not count;
  - any No ball call stands.
- **41.5** (wilful distraction, deception or obstruction of either batter after the striker has received the ball):
  - Dead ball; no dismissal; 5 penalty runs (subject to the Law 42 route under 41.5.5);
  - completed runs scored (41.5.8);
  - the batters choose the striker (18.13.3).
- **Illegal fielding (28.2):** wilfully fielding with anything other than the person, using deliberately extended clothing, or contact with a deliberately discarded object.
  - Consequences: immediate Dead ball; the No ball or Wide penalty stands; completed runs plus the run in progress if crossed; the ball does not count; 5 penalty runs.
  - Contact with an item that fell or was dropped accidentally is not illegal (28.2.2).
- **Fielding helmet struck (28.3):** Dead ball; the No ball or Wide signal if applicable; 5 penalty runs; completed runs plus the run in progress if crossed. Under 23.3, 25.7 or 34 circumstances, all runs are disallowed instead.
- **On-side limit (28.4):** at the instant of delivery, no more than two fielders other than the keeper may be behind the popping crease on the on side. A fielder counts as behind unless their whole person, grounded or airborne, is in front of the line. Breach → No ball.
- **Encroaching (28.5):** no fielder other than the bowler may be grounded on or extended over the pitch until the ball touches the striker's bat or person or passes the bat. Breach by a non-keeper → No ball (for the keeper see 27.3).
- **Fielder movement (28.6):** unfair movement before the ball reaches the striker → Dead ball, the No ball or Wide penalty if applicable, and 5 penalty runs.
- **Fielders inside the boundary (24.2.1):** a fielder may be outside the boundary when the ball comes into play, but all fielders must be inside it at the instant of delivery.
- **Striker within the pitch (25.8):** the striker may only attempt to play the ball while some part of their bat or person, grounded or raised, is within the pitch. If none is, from the ball coming into play until the striker has finished receiving it → Dead ball (also 20.4.2.13).

### 3.10 Key definitions (Appendix A)
- **A.2.7–A.2.8 Held / complete control of the ball.** The ball is held when it is completely controlled in a fielder's palm or fingers, or in the palm or fingers of the keeper's glove. Complete control means that, without contact with any other person or object, the fielder could keep holding the ball as long as they choose or dispose of it as they choose.
- **33.3 Completing a catch** requires complete control of **both the ball and the fielder's own movement** (see §4.12).
- **A.6.6 Crossing** — see §3.6.
- **A.6.10 Normal batting position** — one from which a striker could reasonably be expected to defend the wicket. It is used in 22.1.1.
- **A.6.11 Waist height** — where the top of the trousers would conventionally sit with the batter standing upright at the popping crease.
- **A.9.3 Delivery stride:** begins when the back foot lands for that stride and ends when the front foot lands. The following stride ends when the back foot lands again (this matters for 21.6).
- **A.9.4–A.9.5 Back foot / front foot:** the back foot is on the same side as the bowling arm; the front foot is on the opposite side.
- **A.9.6 Foot landing:** a foot lands at the moment some part of it first touches the ground. Only that first point of contact counts as grounded at landing (this matters for 21.5).
- **A.12.1 Person:** the body plus clothing and legitimate external protective equipment worn, excluding a batter's bat.
  - A batter's hand not holding the bat is part of the person. A glove held but not worn is part of a batter's person.
  - An item held in a fielder's hand is **not** part of the fielder's person. Only attached items count.
- **A.13** defines off side, on side, and in front of / behind the popping crease.

## 4. Law entries

Format: **Rules** (K3 · V1), **Sim** (K4 · PROPOSAL/ASSUMPTION), **Scenarios** (IDs in `law-validation-scenarios.md`). Corrections from v0.1 are marked ⚑.

### 4.1 LAW-17 The over
- **Rules:**
  - An over is 6 valid balls from alternate ends (17.1). It starts when the bowler starts the run-up or action (17.2).
  - Ball validity is set by 17.3 and 20.7 (see §3.1). Over is called only when the ball is dead (17.4, 20.3). The umpire's count stands (17.5).
  - No bowler may bowl consecutive overs, or parts of consecutive overs, in one innings (17.6). An unfinished over is completed after an interval (17.7.2).
  - An incapacitated or suspended bowler's over is completed by another bowler (17.8), who may not have bowled any part of the previous over or bowl any part of the next.
- **Sim:** The over is a count of valid balls, with validity derived from §3.1. Balls per over is a playing-condition parameter.
- **Scenarios:** VS-L-031.

### 4.2 LAW-18 Scoring runs
- **Rules:**
  - A run is scored when the batters cross and make good their ground from end to end, when a boundary is scored, or when penalty runs are awarded (18.1).
  - A run is short if a batter fails to make good their ground when turning for a further run. A short run does not make the next run short, and the striker may start the first run from in front of the popping crease (18.3).
  - For short-run, crossing, ends and attribution rules, see §3.5–§3.7.
- ⚑ v0.1 summarised 18.4 incompletely (it missed the overthrow exception). It also misstated 18.13 as three fielder-decided cases (one is decided by the batters).
- **Sim:** Crossing (A.6.6) and making good the ground (30.1) are geometric tests on whole-body and bat extents. The engine must track, for each batter, the original end and the wicket left at the start of each run.
- **Scenarios:** VS-L-001–VS-L-005, VS-L-032.

### 4.3 LAW-19 Boundaries
- **Rules:**
  - **Ball grounded beyond the boundary (19.4):** it touches the boundary or a boundary marker, the ground beyond, or an object grounded beyond. It is also regarded as grounded beyond if a fielder who is grounded beyond the boundary touches it, or if a fielder who caught it within the boundary becomes grounded beyond while in contact with it before completing the catch.
  - **Fielder grounded beyond the boundary (19.5.1):** some part of their person touches the boundary or marker, the ground beyond, an object touching the ground beyond, or another fielder grounded beyond — the last only if the umpire considers the contact was intended to assist fielding.
  - ⚑ **Airborne fielders (19.5.2; replaces v0.1's "one jump" summary):**
    - An airborne fielder counts as grounded beyond the boundary if, **before their first contact with the ball**, their final contact with the ground was not entirely within the boundary. This applies to any fielder touching the ball after delivery, whether or not another fielder touched it first.
    - **19.5.2.1:** if that first contact was lawful, the fielder may then jump from outside the boundary to touch the ball while airborne. After that airborne contact, **every later ground contact by that fielder until the ball is dead must be within the field of play**. Any ground contact outside the boundary during that delivery, whether or not touching the ball, results in a boundary.
    - **19.5.2.2:** a fielder who has jumped from outside and returns the ball into the field (to another fielder or onto the ground) must land within the boundary **and remain there** until the ball is dead; otherwise a boundary is scored.
  - **Boundary values:** 6 and 4 unless agreed otherwise (19.6).
    - A 6 needs the ball struck by the bat and first grounded beyond the boundary without touching the ground within the field. A previous touch by a fielder does not matter (19.7.1).
    - A 4 is a ball grounded beyond that first grounded within, or was not struck by the bat (19.7.2).
    - Except under 19.8, the batting side gets the greater of the allowance or the runs completed plus any run in progress on which the batters had crossed when the boundary was scored (19.7.3). If runs exceed the allowance, they replace it for 18.12.2 (19.7.4).
    - Penalty runs are unaffected by a boundary (19.7.5).
  - ⚑ **Overthrow or wilful act (19.8.1; corrects v0.1).** Runs = penalty runs to either side + the boundary allowance + runs completed at the instant of the throw or act + **the run in progress if the batters had crossed at that instant**. 18.12.2 applies from the instant of the throw or act.
  - **Definitions (19.8.2):**
    - An overthrow is when, in the umpire's opinion, a fielder directs the ball towards the wickets to run out a batter or prevent further runs, and it then crosses the boundary.
    - It is **not** an overthrow when the ball crosses the boundary from an attempt to stop it, or from a short pass to another fielder near the boundary.
    - A wilful act, for this Law only, is any deliberate fielder action not intended to prevent runs, effect a run out or complete a catch.
- **Sim (K4 · PROPOSAL):** The adjudicator needs:
  - per-fielder ground-contact history for the delivery (inside/outside, timestamps);
  - the time of each fielder's first ball contact;
  - a per-fielder "jumped from outside and touched the ball airborne" flag that imposes a remain-inside obligation until the ball is dead;
  - intent-to-assist judgement for fielder–fielder contact (a subjective judgement → CMKB-11);
  - the batters' crossing state at the instant of any throw;
  - throw classification (directed at the wickets / stopping / short pass) for 19.8.2, which is a judgement call.

  A simple jump counter is insufficient.
- **Scenarios:** VS-L-001–VS-L-012.

### 4.4 LAW-20 Dead ball
- **Rules:** see §3.1.
  - The listed Dead ball calls (20.4.2.1–20.4.2.14) cover: unfair play; possibly serious injury; umpire consultation; bails falling unaided before the striker could play; striker not ready; striker distracted; deliberate distraction under 41.4 or 41.5; bowler accidentally dropping the ball; bowler throwing at the striker's end before the delivery stride; ball not delivered (other than a 38.3 run-out attempt); ball unrecoverable; interference by a person, animal or object (the boundary stands if both umpires agree it would have been reached anyway); striker playing with no part within the pitch; and any other Law requiring the call.
  - ⚑ v0.1 implied a keeper-specific Dead ball rule in 20.4.2.4. The actual condition is bails falling **without intervention from any player or their equipment**.
- **Sim:** "Finally settled" needs an umpire determination (20.1.2). → K4 ASSUMPTION: a deterministic settle rule, to be designed and validated with CMKB-11.
- **Scenarios:** VS-L-033, VS-L-034.

### 4.5 LAW-21 No ball
- **Rules:**
  - **Mode (21.1):** the umpire confirms the arm and over/round the wicket. An undeclared change → No ball. Underarm bowling is allowed only by prior agreement.
  - **Arm (21.2):** once the arm reaches shoulder level in the delivery swing, the elbow must not straighten, partially or completely, until release. Wrist flexion and rotation are allowed. Thrown or underarm deliveries: first a warning, then suspension for the innings (21.3).
  - **Throw before the delivery stride (21.4):** the bowler throws at the striker's end before entering the delivery stride → not a No ball; Dead ball under 20.4.2.9.
  - **Feet (21.5):**
    - the back foot must land within, and not touching, the return crease on the declared side;
    - ⚑ the front foot must land with some part of it, **grounded or raised**, both on the same side of the line joining the middle stumps as that return crease **and** behind the popping crease.

    Landing is defined at first contact (A.9.6).
  - **Breaking the wicket (21.6):** the bowler breaks the wicket after the ball comes into play and before the stride after the delivery stride is complete → No ball. This includes clothing or objects falling from the bowler. It does not apply if the non-striker is dismissed under 38.3.
  - ⚑ **Bouncing or off the pitch (21.7):** applies only to a ball that has **not previously touched the striker's bat or person**. No ball if it:
    - bounces more than once, or rolls, before reaching the popping crease (21.7.1); or
    - **first lands or subsequently bounces, wholly or partially, off the pitch** before reaching the line of the striker's wicket (21.7.2). On non-turf pitches the same applies to the artificial surface.
  - **Stops or too wide (21.8):** the ball comes to rest in front of the line of the striker's wicket, or is so far from the pitch that the striker would have to leave the pitch to play it → No ball and immediate Dead ball.
  - ⚑ **Fielder intercepting (21.9):** see §3.9. Ordinary interception → No ball and immediate Dead ball. The keeper's position is handled by 27.3. Deliberate obstruction → 41.4.
  - **Other Laws requiring No ball (21.10):** 27.3, 28.4, 28.5, 41.6, 41.7 and 41.8.
  - ⚑ **Revocation (21.11)** and **No ball overriding Wide (21.12):** see §3.3. v0.1 mislabelled revocation as 21.12.
  - **Effects:**
    - the ball stays in play (21.13);
    - 1-run penalty, instant, stands even on a dismissal unless revoked (21.14);
    - scored as a No ball extra debited to the bowler; runs off the bat go to the striker, otherwise they are byes or leg byes (21.15);
    - does not count in the over (21.16);
    - only Laws 34, 37 and 38 can dismiss (21.17).
- ⚑ v0.1 attributed "a distraction No ball stands" to 21.6. The actual rule is 21.11.2: a distraction Dead ball revokes a No ball unless the No ball was under 21.6.
- **Sim (K4):**
  - foot-landing events (first contact point) relative to the crease lines;
  - per-bounce landing footprints (whole ball vs partial contact) against the pitch rectangle (6.1), up to the line of the striker's wicket;
  - a bounce counter up to the popping crease;
  - "previously touched bat or person" gating.

  **Throwing (21.2):** K5 PROPOSAL — the game never generates illegal arm actions, rather than adjudicating them. This is a Founder decision for later.
- **Scenarios:** VS-L-013–VS-L-017, VS-L-024–VS-L-028, VS-L-041–VS-L-044.

### 4.6 LAW-22 Wide ball
- **Rules:**
  - **Judging a Wide (22.1.1):** the ball (not a No ball) passes wide of where the striker is standing, or has stood at any point since the ball came into play, **and** would also have passed wide of a striker in a normal batting position.
  - **"Wide"** means not sufficiently within reach to be hit with the bat by a normal cricket stroke (22.1.2). Any delivery that, after landing, passes or would pass over the head height of the striker standing upright at the popping crease is also wide (22.1.3).
  - **Call and effect (22.2):** called as the ball passes the striker's wicket, but it is a Wide from the moment of the delivery stride.
  - **Revocation (22.3):** see §3.3.
  - **Not a Wide (22.4):** the striker's own movement takes the ball wide or brings it within reach, or the ball touches the striker's bat or person only as it passes.
  - **Effects:**
    - the ball stays in play (22.5);
    - 1-run penalty, instant, stands on a dismissal unless revoked (22.6);
    - all runs are Wides, debited to the bowler except 5-run penalties (22.7);
    - does not count (22.8);
    - only Laws 35, 37, 38 and 39 can dismiss (22.9).
- **Note:** SRC-002 describes the over-head-height Wide (22.1.3) as new in 2026; this is V0 until checked against the 3rd edition.
- **Sim:**
  - the reach envelope for a "normal cricket stroke" from both the actual and a normal batting position;
  - the striker's standing height at the popping crease (a player attribute);
  - the trajectory at the striker's plane.

  "Reach" is a judgement → CMKB-11 (deterministic vs configurable).
- **Scenarios:** VS-L-024, VS-L-025, VS-L-036.

### 4.7 LAW-23 Bye and Leg bye
- **Rules:**
  - **Byes (23.1):** a non-Wide ball passes the striker without touching bat or person. Runs and boundaries are byes, plus the No ball penalty if applicable.
  - **Leg byes (23.2.1):** if the ball first strikes the striker's person, runs count only if the umpire is satisfied the striker either attempted to play it with the bat or tried to avoid being hit.
  - ⚑ **Attribution when the condition is met (23.2.2; corrects v0.1):**
    - If there is no further contact with the striker's bat or person, or only **inadvertent** further contact, runs are leg byes. However, if that inadvertent further contact was with the **bat**, the runs go to the striker (23.2.2.1).
    - A **wilful** lawful second strike is governed by 34.3 and 34.4: no runs may be scored (23.2.2.2).
    - Runs not credited to the striker are leg byes, plus the No ball penalty if applicable (23.2.3).
  - **Leg byes not awarded (23.3):** if neither condition is met, no leg byes are scored. If the ball does not otherwise become dead, Dead ball is delayed until the ball reaches the boundary or the first run is completed. Then:
    - all runs are disallowed;
    - the batters return to their original ends;
    - a No ball is signalled if applicable (its 1-run penalty stands, 18.2);
    - any applicable 5-run penalty is awarded, except 28.3.
- **Sim (K4 · PROPOSAL, strong candidate):** "Attempted to play" and "tried to avoid" can be derived from the controlling player's input state (shot or evasion initiated). "Inadvertent vs wilful" second contact can also be input-derived. → CMKB-11 for the subjective-judgement policy.
- **Scenarios:** VS-L-018–VS-L-023.

### 4.8 LAW-29 The wicket is broken
- **Rules:**
  - The wicket is broken when at least one bail is completely removed from the top of the stumps, or at least one stump is removed from the ground (29.1).
  - It is broken **fairly** (29.2.1) by:
    - the ball;
    - the striker's bat, held or not in hand, or a detached part of it;
    - the striker's person or detached clothing or equipment (not the helmet);
    - a fielder's hand or arm, with the ball held in the hand(s) used or in the hand of the arm used — including a fielder striking or pulling a stump out that way.
  - Disturbing a bail is not complete removal, but a bail lodging between two stumps is (29.2.2).
  - With one bail off, removing the other bail or a stump suffices (29.3).
  - The wicket is not remade by an umpire while the ball is in play, but fielders may replace bails or stumps (29.4).
  - Without bails, the umpire decides whether the wicket has been broken (29.5).
- ⚑ v0.1 proposed rigid-body stump and bail modelling. That proposal is withdrawn; see §8.
- **Scenarios:** VS-L-029, VS-L-030.

### 4.9 LAW-30 Batter out of their ground
- **Rules:**
  - A batter is out of their ground unless some part of their person or bat is grounded behind the popping crease at that end (30.1.1).
  - ⚑ **Exception (30.1.2):** a batter **running or diving towards their ground and beyond**, who has grounded some part of their person or bat beyond the popping crease, is not out of their ground if contact is subsequently lost — between the ground and the person or bat, or between the bat and the person.
  - **Ground ownership (30.2):**
    - if only one batter is in a ground, it is theirs;
    - if both are in one ground, it belongs to the one who stays;
    - if neither is in a ground, each belongs to the nearer batter (if level, the batter who was nearer just before).
  - Special rules apply for a striker with a runner (30.2.5).
  - The non-striker should stand on the opposite side of the wicket to the bowling arm unless the umpire permits otherwise (30.3).
- **Sim (K4 · ASSUMPTION, provisional; corrects v0.1's "latch"):** the 30.1.2 protection is tied to a specific running or diving movement. It is **not** a persistent safe state. The Law text does not define when the protection ends. Proposed rule:
  - **Activation:** grounding beyond the popping crease during a running or diving movement towards that ground.
  - **Retention:** only while that same continuous movement carries on with momentum towards or beyond the ground, without the batter re-establishing a stationary stance.
  - **Ends:** when the movement ends (the batter regains a controlled stance), when the batter sets off for a further run or turns back, or when the batter intentionally moves out of the ground for any other purpose (e.g. to inspect the pitch).
  - After the protection ends, 30.1.1 applies again in full. The separate injury-avoidance exception in 38.2.1.1 and 39.3.1 is a different rule.
  - This must be validated against umpiring guidance and expert review in WP-14 / CMKB-11 before it becomes a requirement.
- **Scenarios:** VS-L-037–VS-L-040.

### 4.10 LAW-31 Appeals
- **Rules:**
  - No batter is given out without a fielder's appeal, but a batter who is out and leaves the wicket is dismissed (31.1–31.2).
  - **Timing (31.3):** an appeal is valid before the bowler starts the run-up or action for the next ball, and before Time is called. The call of Over does not invalidate an appeal made before the next over starts, if Time has not been called.
  - "How's That?" covers all methods (31.4).
  - **Jurisdiction (31.5):** the striker's-end umpire answers Hit wicket, Stumped and Run out at the keeper's end; the bowler's-end umpire answers all others. After a Not out, either umpire may answer a further appeal on a matter within their jurisdiction.
  - **Consultation (31.6):** consultation is on points of fact; if doubt remains after consultation → Not out.
  - **Misapprehension (31.7):** Dead ball and recall of a batter who left under a reasonable misapprehension. The recall is possible until the next ball comes into play, or, for the final wicket, until the umpires leave the field.
  - **Withdrawal of an appeal (31.8):** only with the consent of the umpire whose jurisdiction it is, and before the next ball comes into play (or before the umpires leave the field if the innings is complete).
- ⚑ v0.1 omitted 31.8 and the Over/Time detail in 31.3.
- **Sim:** full umpiring treatment → CMKB-11 (umpiring work package).

### 4.11 LAW-32 Bowled
- **Rules:**
  - The striker is out Bowled if their wicket is broken by a delivery that is not a No ball, even if the ball first touched the striker's bat or person (32.1.1).
  - Not out Bowled if, before hitting the wicket, the ball touched **any other player**, the non-striker's wicket, or an umpire. The striker can still be out under Laws 37, 38 or 39 (32.1.2).
  - Bowled takes precedence over all other methods (32.2).
- **Scenarios:** VS-L-028, VS-L-029.

### 4.12 LAW-33 Caught
- **Rules:**
  - **Out Caught (33.1):** a non-No-ball touches the striker's bat (without touching a fielder first) and is held as a fair catch before touching the ground.
  - **Fair catch (33.2.1):** neither the ball, at any time, nor any fielder in contact with it, is grounded beyond the boundary before the catch is completed (see 19.4 and 19.5).
  - **Also fair (33.2.2):**
    - the ball is held even when the holding hand touches the ground, is hugged to the body, or lodges in protective equipment or, accidentally, in clothing;
    - the catch follows lawful multiple strikes, provided the ball has not been grounded since the first strike (a "strike" includes contact with the person, as long as at least one is with the bat);
    - the catch follows contact with the wicket, an umpire, another fielder, a runner or the other batter;
    - the catch follows the ball crossing the boundary in the air, provided 33.2.1 is met;
    - the catch comes off an in-field obstruction not designated as a boundary.
  - ⚑ **Making a catch (33.3; corrects v0.1):** the catch starts at the first contact between the ball and a fielder's person. It ends only when a fielder has **complete control over both the ball and their own movement**. Ball control is defined in A.2.7–A.2.8.
  - **Runs (33.4):** no runs, only penalties. The non-striker returns to their original end.
  - **Precedence (33.5):** see §3.4.
- **Sim (K4 · PROPOSAL):**
  - Two independent completion conditions: (a) ball control per A.2.8, as a hold state; (b) movement control, meaning the fielder's motion is no longer involuntary (momentum, stumble, slide).
  - Both are judgements; candidate deterministic proxies go to CMKB-11.
  - Boundary checks (19.4, 19.5) apply throughout the catch window for **every** fielder in contact with the ball.
- **Scenarios:** VS-L-006–VS-L-012.

### 4.13 LAW-34 Hit the ball twice
- **Rules:**
  - **Out (34.1):** while the ball is in play, after it has struck the striker's person or been struck by the bat, and before a fielder touches it, the striker wilfully strikes it again with the bat or person (other than a hand not holding the bat), except solely to guard the wicket. This applies whether or not a No ball is called.
  - **Not out (34.2):** striking it to return it to a fielder (see 37.4), or after a fielder has touched it.
  - **Lawful repeat strikes (34.3):** allowed solely to guard the wicket, even off a No ball, but not to prevent a catch (37.3). A fielder interfering with a legal second strike → Dead ball, no dismissal, the ball counts.
  - **No runs (34.4):** Dead ball is delayed until the boundary or the first run is completed, and further delayed to allow a catch. Then all runs are disallowed, the batters return to their original ends, a No ball is signalled if applicable, and 5-run penalties are awarded except 28.3.
  - **No bowler credit (34.5).**
- **Scenarios:** VS-L-021.

### 4.14 LAW-35 Hit wicket
- **Rules:**
  - **Out (35.1.1):** after the bowler enters the delivery stride and while the ball is in play, the striker breaks their own wicket with the bat or person (as in 29.2.1.2–29.2.1.4) while:
    - preparing to receive or receiving the delivery;
    - recovering balance after receiving it;
    - setting off for the first run immediately after playing at the ball;
    - setting off immediately for the first run without having attempted to play it;
    - making a lawful second strike to guard the wicket.
  - Breaking the wicket before the delivery stride → Dead ball (35.1.2).
  - **Not out (35.2):**
    - the wicket is broken after receiving is complete (other than in the balance-recovery and setting-off cases);
    - detached equipment, or a bat not held, touched another person first;
    - the break is a direct consequence of contact with a fielder;
    - the striker was running, other than setting off immediately for the first run;
    - the striker was avoiding a run out, stumping or throw-in;
    - the bowler did not deliver after entering the stride;
    - the delivery was a No ball.
  - **Runs (35.3):** only the Wide penalty and any 5-run penalties.
- **Sim:** a batter-phase state machine (prepare → receive → recover balance → set off) with explicit phase-end proxies. K4 ASSUMPTION, to be validated with CMKB-11.

### 4.15 LAW-36 Leg before wicket
- **Rules:** out LBW only if all of these apply (36.1):
  1. the delivery is not a No ball;
  2. the ball, unless intercepted without landing, first lands between wicket and wicket or on the off side;
  3. without touching the bat first, it is intercepted by the striker's person;
  4. the impact point (even above bail height) is between wicket and wicket — or, if no genuine attempt was made to play the ball with the bat, between wicket and wicket or outside the line of off stump;
  5. but for the interception, the ball would have hit the wicket.
  - Only the first interception counts. Simultaneous bat-and-person contact counts as bat first (36.2.1–36.2.2).
  - ⚑ **Projection rule (36.2.3; corrects v0.1):** the ball's path before the interception is assumed to continue after it, whether or not it would subsequently have landed. The extrapolation basis is therefore set by the Law itself, not freely chosen. How "path" is modelled (e.g. including any modelled aerodynamic curvature) remains a K4 question shared with CMKB-13 (ball-tracking).
  - The off side is set by the striker's batting position when the ball comes into play (36.3; A.13).
- **Scenarios:** VS-L-035.

### 4.16 LAW-37 Obstructing the field
- **Rules:**
  - **Out (37.1):**
    - either batter wilfully attempts to obstruct or distract the fielding side by word or action while the ball is in play (37.1.1);
    - the striker, while receiving (including a defensive second strike), wilfully strikes the ball with a hand not holding the bat (37.1.2);
    - the striker, while receiving, deliberately drops or throws the bat to hit the ball or to avoid any dismissal other than Hit wicket (37.1.3);
    - this applies whether or not a No ball is called (37.1.4).
  - **Not out (37.2):** the act was accidental, was to avoid injury, or was a lawful second strike (subject to 37.3).
  - **Preventing a catch (37.3):** see §3.4.
  - **Returning the ball (37.4):** returning the ball to a fielder with the bat or person without a fielder's consent → out.
  - **Runs (37.5):** completed runs before the offence count, plus penalties — unless a catch was prevented. In that case no runs except 5-run penalties, and the fielding captain chooses who faces.
  - **No bowler credit (37.6).**
- **Sim:** model only through explicit, input-attributable actions; never infer intent from outcomes. K4 PROPOSAL.

### 4.17 LAW-38 Run out
- **Rules:**
  - **Out (38.1):** either batter, out of their ground while the ball is in play, whose wicket is fairly broken by a fielder's action or by the ball rebounding off a fielder. This applies even off a No ball (except 38.2.2.2), and whether or not a run is being attempted.
  - **Not out (38.2):**
    - the batter had been in their ground and left it to avoid injury;
    - the delivered ball had not touched a fielder before the wicket was broken;
    - the striker is out Stumped instead;
    - off a No ball, the striker is out of their ground but not attempting a run, and the keeper breaks the wicket unassisted — unless the striker's runner is out of their ground.
  - **Non-striker leaving early (38.3):** liable from the ball coming into play until the bowler's arm reaches the highest point of the normal delivery swing, by the bowler throwing at, or breaking with the hand, the wicket. After that point it is no longer possible.
    - Ball not delivered: the umpire decides on appeal, otherwise Dead ball; the ball does not count.
    - Ball delivered: if not out, play continues and 21.6 applies; if out, the ball does not count.
  - **Which batter (38.4):** the batter whose ground is at the end where the wicket is broken (30.2).
  - **Runs (38.5):** the run in progress is not scored; completed runs and penalties stand. Special rules apply with runners.
  - **No bowler credit (38.6).**
- **Scenarios:** VS-L-029, VS-L-032.

### 4.18 LAW-39 Stumped
- **Rules:**
  - **Out (39.1):** off a non-No-ball, the striker is out of their ground (other than to avoid injury after receiving the delivery) and not attempting a run, and the keeper breaks the wicket without another fielder's intervention. This applies even if Run out is also justified. See 25.6.2, 25.6.5 and 27.3.
  - **Keeper rebounds (39.2):** a rebound from the keeper, or a ball kicked or thrown on by the keeper, counts as the keeper breaking the wicket.
  - **Not out (39.3):** if not Stumped, the striker may still be Run out where 38.1 applies (except 38.2.2.2).
  - **Wide (39.4):** stumped off a Wide → the 1-run penalty stands. If that Wide penalty itself wins the match, no stumping is possible.
- **Scenarios:** VS-L-026, VS-L-027.

### 4.19 LAW-40 Timed out
- **Rules:**
  - The incoming batter must be ready to receive, or the other batter ready for the next ball, within **3 minutes** of the dismissal or retirement, unless Time has been called. Otherwise the incoming batter is out Timed out (40.1.1).
  - For extended delays, 16.3 applies from the end of the 3 minutes (40.1.2).
  - No bowler credit (40.2).
- **Sim:** in multiplayer, this maps to an inactivity or disconnect policy at the game-variation layer (REQ-022). That is a K5 decision.

## 5. Equipment and field dimensions (Laws 4–8)

**[K3 · VERIFIED · V1]** (SRC-008). These move to CMKB-06 in WP-03.

```toon
law_dims[22]{id,law,item,min,max,unit}:
  LAW-4.1a,4.1,ball_size1_mass_new,156,163,g
  LAW-4.1b,4.1,ball_size1_circumference,22.4,22.9,cm
  LAW-4.1c,4.1,ball_size2_mass,142,149,g
  LAW-4.1d,4.1,ball_size2_circumference,21.5,22.0,cm
  LAW-4.1e,4.1,ball_size3_mass,133,140,g
  LAW-4.1f,4.1,ball_size3_circumference,20.5,21.0,cm
  LAW-5.7a,5.7.1,bat_overall_length,,96.52,cm
  LAW-5.7b,5.7.2,bat_blade_width,,10.8,cm
  LAW-5.7c,5.7.2,bat_blade_depth,,6.7,cm
  LAW-5.7d,5.7.2,bat_edge_thickness,,4.0,cm
  LAW-5.7e,5.7.3,bat_handle_share_of_length_over_size6,,52,%
  LAW-6.1a,6.1,pitch_length,20.12,20.12,m
  LAW-6.1b,6.1,pitch_width,3.05,3.05,m
  LAW-7.2,7.2,bowling_crease_length,2.64,2.64,m
  LAW-7.3,7.3,popping_crease_to_bowling_crease,1.22,1.22,m
  LAW-7.4,7.4,return_crease_offset_from_centre,1.32,1.32,m
  LAW-8.1,8.1,wicket_width,22.86,22.86,cm
  LAW-8.2a,8.2,stump_top_height_above_surface,71.12,71.12,cm
  LAW-8.2b,8.2,stump_diameter,3.50,3.81,cm
  LAW-8.3a,8.3.1,bail_max_projection_above_stumps,,1.27,cm
  LAW-8.3b,8.3.2,bail_overall_length,10.95,10.95,cm
  LAW-4.4,4.4,new_ball_after_overs_multiday,80,,overs
```

Notes:
- All values in the table were checked against the extracted text of SRC-008. Ball values are for a new ball.
- The bat has no mass limit in Law 5.
- 6.1: where an adjacent artificial pitch is closer than 1.52 m to the middle-stump line, the pitch on that side ends at the junction of the two surfaces.

## 6. Dismissal matrix

**[K3 · VERIFIED · V1]** (21.17, 22.9, 31.5 and the individual Laws).

```toon
dismissals[9]{law,mode,off_no_ball,off_wide,laws_state_no_bowler_credit,answering_umpire}:
  32,Bowled,no,no,not_stated,bowler_end
  33,Caught,no,no,not_stated,bowler_end
  34,Hit the ball twice,yes,no,yes,bowler_end
  35,Hit wicket,no,yes,not_stated,striker_end
  36,Leg before wicket,no,no,not_stated,bowler_end
  37,Obstructing the field,yes,yes,yes,bowler_end
  38,Run out,yes,yes,yes,striker_end_if_keeper_end_else_bowler_end
  39,Stumped,no,yes,not_stated,striker_end
  40,Timed out,n/a,n/a,yes,not_specified_in_31.5
```

- ⚑ **Bowler credit (resolves a v0.1 "pending" item).** The Laws only state the **absence** of bowler credit (34.5, 37.6, 38.6, 40.2). They contain **no** clause positively crediting the bowler for Bowled, Caught, Hit wicket, LBW or Stumped. Crediting those to the bowler is a scoring convention [K1 · pending source] → CMKB-14.
- "Retired out" (Law 25) → WP-10.

## 7. Simulation-relevant points in the 2026 edition

The clause content below is V1. The "new in 2026" status relies on SRC-002 (V0) until compared against the 3rd edition.

| Clause | Content (V1) | Why it matters |
|---|---|---|
| 22.1.3 | Over head height of a striker standing upright → Wide | Short-ball adjudication; needs a standing-height attribute |
| 19.5.2–19.5.2.2 | Airborne fielder rules; continuing obligation to remain inside | Per-fielder contact history (§4.3) |
| 19.8.2 | Overthrow, misfield and wilful act defined | Run attribution; judgement classification |
| 32.1.2 | Not Bowled if the ball touched another player, the non-striker's wicket or an umpire first | Deterministic edge cases |
| 35.1.1, 35.2 | Receiving phases; detached equipment and fielder-contact exceptions | Batter-phase state machine |
| 21.9 / 41.4 | Fielder interception → No ball; deliberate obstruction → 41.4 | Intent from inputs |
| 37.1.3 | Dropping or throwing the bat → Obstructing | Input-attributable action |
| 24.2.1 | All fielders inside the boundary at delivery | Positional check at release |
| 25.8 | Striker must have some part within the pitch | Positional check during receiving |
| 27.3.1 | Keeper wholly behind from the instant of delivery | Keeper positioning (CMKB-05) |
| 20.1.2 | Finally settled = held by any fielder or stationary, plus the umpire's determination | Settle rule (CMKB-11) |
| 2.13.2.2 | Several contraventions: independent sanctions; first contravention wins on conflict | Event ordering (RN-001) |

## 8. Modelling approach options — not selected (F-009)

**[K4 · PROPOSAL]** No modelling or implementation approach is committed in G0. All options remain open for comparative experiments at G2/G3 (D-010). Each must respect RH-1 (Intel N150, integrated graphics), determinism (REQ-034) and the fixed step (REQ-033).

| Concern | Analytical / closed-form | Event-based (discrete contacts and states) | Physics-based (numerical or rigid-body) |
|---|---|---|---|
| Ball flight | Parametric trajectories; very cheap; limited fidelity | — | ODE integration of drag, lift and swing forces; fidelity scales with step and cost |
| Ball–pitch and ball–bat contact | Restitution/friction maps applied at the contact instant | Contact events with impulse rules on simplified geometry | Full collision solver |
| Wicket break (29) | Probability or threshold of bail dislodgement from impact parameters | "Bail removed / disturbed / lodged" outcome events | Rigid-body stumps and bails |
| Fielder–boundary (19.4, 19.5) | — | Contact-history events per fielder | Body–ground contact from an animation or physics rig |
| Batter grounding (30) | — | Grounding and crossing events from pose sampling | Contact from a skeletal physics rig |

Evaluation criteria for G2/G3:
- adjudication accuracy against the validation scenarios;
- determinism across browsers;
- CPU cost per delivery on RH-1;
- implementation complexity.

## 9. Validation scenarios

Moved to `docs/cmkb/law-validation-scenarios.md` (VS-L-001 onwards), using the F-010 template. These are research-stage specifications, not executable tests.

## 10. Open items

| Item | Next step |
|---|---|
| Independent (V2) review of v0.2 | Review 02 (ChatGPT/Codex or Founder) |
| Confirm which 2026 changes are new by diffing against the 3rd edition (2022) | WP-10 |
| Settle-rule, movement-control, reach-envelope and phase-end proxies | CMKB-11 (umpiring WP) |
| Boundary value when 19.5.2.1 or 19.5.2.2 is breached (4 vs 6) — **OPEN**, not settled by public MCC material (SRC-003, SRC-009) | Simulation assumption SA-L-01 (IA-01); revisit if a public interpretation appears |
| Laws 24–26 (runners, retirements), 27.1 forfeiture detail, 41.6–41.8 (dangerous bowling) | WP-10 / CMKB-11 |
| ICC playing conditions and divergences | WP-10 (Q-003) |
| Bowler-credit convention source | CMKB-14 |
