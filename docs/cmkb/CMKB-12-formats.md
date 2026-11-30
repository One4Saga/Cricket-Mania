# CMKB-12 — Cricket Formats and Competition Regulations

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-15 part 1; review 05 FMT-001–010 resolved — `docs/research/reviews/WP-15-review-05-resolution.md`) |
| Depth | D2 limited-overs (men's international); D1 Test, women's, domestic and custom formats (pending) |
| Risk class | **R1** (playing conditions and result rules) |
| Primary sources | ICC Men's ODI (SRC-032), T20I (SRC-034) and Test (SRC-033) Playing Conditions, **effective October 2026**. Verification **V1** (checked against the extracted text) |
| Public sources only | Per CM-000F: no external enquiries; unresolved points become labelled simulation assumptions or deferrals |
| Updated | 2026-11-30 |

## Classification used in this domain (CM-000E)

| Tag | Meaning |
|---|---|
| **LAW** | MCC Laws, which apply to all cricket |
| **FPC** | Format playing condition (ICC Test / ODI / T20I) |
| **COMP** | Competition- or event-specific regulation (e.g. points tables, reserve days for an event) |
| **OPT** | Optional gameplay feature or custom format (K5) |
| **PROP** | Proprietary method (e.g. DLS) — subject to REQ-070 |

---

## 1. Purpose and scope

How formats differ, and how exceptional situations are handled:
- overs, quotas and fielding restrictions;
- free hits and the over-rate clock;
- interruptions and reduced matches; minimum overs for a result;
- ties and Super Overs; reserve days;
- points, net run rate and tie-breaks.

**Out of scope here:** the revised-target methods themselves (CMKB-14 §4) and umpire procedures (CMKB-11).

## 2–3. Definitions and taxonomy: men's international format matrix

[FPC · K3 · VERIFIED · V1] (SRC-032, SRC-034; Test items from SRC-033 only where stated)

| Item | ODI (Oct 2026) | T20I (Oct 2026) | Clause |
|---|---|---|---|
| Overs per innings (uninterrupted) | 50 | 20 | — |
| Max overs per bowler | **10** | **4** | 13.9.1 |
| Quota in reduced matches | Base quota q = ⌊N/5⌋ overs. If N is not divisible by 5, **only r = N mod 5 bowlers** may bowl q + 1 (just enough to make up the balance) | Innings of ≥ 10 overs: same rule. **5–9 overs: max 2 per bowler** | ODI 13.9.2–3; T20I 13.9.2–3 |
| Part over when a bowler breaks down | Counts as a full over for the bowler's limit only | Same | 13.9.4 |
| Overs-per-hour rate for revising overs | **14.28** | **14.11** | 13.7.2.1.1 |
| Minimum overs to the side batting second to constitute a match | **20**, **unless a result is achieved earlier** (team 1 or team 2 all out, or team 2 reaches the target, within 20 overs) | **5**, same exceptions | 13.7.2.2.3; 16.1.2–16.1.3 |
| Fielding restriction area | Two 30-yard (27.43 m) semicircles centred on the middle stumps, joined by parallel lines | Same | 28.7.2.1 / 28.7.3 |
| Fielders allowed outside the area | **PP1** (overs 1–10): 2 · **PP2** (11–40): 4 · **PP3** (41–50): 5 | **Powerplay** (overs 1–6): 2 · other overs: 5 | 28.7.2.2 / 28.7.4–5 |
| Powerplay in reduced innings | Pending (ODI table to be extracted) | Table in overs.balls: 5→1.3, 6→1.5, 7→2.1, 8→2.2, 9→2.4, 10→3.0, 11→3.2, 12→3.4, 13→3.5, 14→4.1, 15→4.3, 16→4.5, 17→5.1, 18→5.2, 19→5.4 | 28.7.6 |
| Free hit | After **any** No ball (all modes), for whichever batter faces it. Repeats if the free-hit delivery is any No ball or a Wide. The striker can be dismissed only as for a No ball, **even if the free hit is called Wide** (so stumped and hit wicket are excluded). No field changes or swaps of fielders, except (a) on a change of striker (cl. 41.2 applies) or (b) to correct the fielding-restriction breach that caused the No ball. The bowler may change mode (cl. 21.1 applies). Signal: No-ball signal, then one arm raised and circled | Same | 21.18.1–21.18.5 |
| Over-rate clock (official requirement, FPC) | Unless prevented by the umpires or batters, the fielding side starts each over within **60 s**. The third umpire starts a visible count-up clock at the **later** of the ball becoming dead and the completion of any review of the last ball. 1st breach per innings → warning; 2nd → final warning; **3rd and later → 5 penalty runs** each. Clock not required (or cancelled) for: a new batter between overs, an official drinks interval, approved injury treatment, causes beyond the fielding side's control. Independent of the time-wasting warnings in 41.9.2–3. Also in the Test conditions (SRC-033) | Same | 41.9.4 |
| Tie | Super Over(s) until a winner; if they cannot be completed → Tie | Same | 16.3.1.1 |
| Points — **default** for an ICC-approved league of > 2 teams (COMP; events override) | Win 2 · Tie/NR/abandoned 1 · Loss 0 | Same | 16.10.1 |
| Tie-break on equal points — **default only** | Most wins → wins among the tied teams → **net run rate** | Same | 16.10.1. **Competition-specific:** the T20 World Cup 2026 uses wins → NRR → head-to-head → rankings (SRC-036 16.10.4) |

**Test (SRC-033, partial):**
- 3 Unsuccessful reviews per innings (CMKB-13 §4.0).
- New ball after 80 overs (Law 4.4).
- Umpires may add 30 minutes (minimum 8 overs) of extra time (SRC-033).
- The rest is pending (WP-15 part 2).

## 4. Verified characteristics

### 4.1 Super Over

[FPC · V1] (SRC-032 Appendix F; **identical text in SRC-034**, checked by diff)

**Format:**
- one six-ball over per team, ended early by the loss of 2 wickets;
- **most runs wins, irrespective of wickets lost**;
- the team batting second in the match bats first.

**Players, officials and equipment:**
- only nominated players (including concussion replacements) may take part; penalty time carries over;
- umpires stay at the ends where they finished the match;
- the fielding captain chooses a ball from the match balls (no new balls), and the other side may use the same ball or choose another;
- the fielding side chooses its bowling end;
- fielding restrictions are those of the last over of an uninterrupted match;
- **one Unsuccessful review per team per Super Over innings**, regardless of reviews used in the match.

**Timing:**
- it starts 5 minutes after the match, with a 5-minute interval between the two overs;
- extra time is the greater of (a) the time between the match's end and the latest possible scheduled finish, or (b) 20 minutes;
- if time lost exceeds the extra time → abandoned → **Tie**.

**Repeat Super Overs:**
- unlimited, unless the Match Referee limits them for unavoidable time constraints, announced in advance;
- batting order reverses each time, and each team keeps the same ball;
- the fielding side bowls from the **opposite end** to the previous Super Over;
- **eligibility is asymmetric:** a batter dismissed in **any** previous Super Over cannot bat again (para 22); a bowler who bowled in the **immediately previous** Super Over cannot bowl the next one, but may bowl a later one (para 23);
- the Match Referee may **limit the number** of Super Overs for unavoidable time constraints (e.g. floodlight curfew), announced before the first (para 26);
- clause 16.3.1.1 cites "paragraph 25" for exceptional circumstances; the limit itself is para 26 (para 25 is abandonment → Tie). A cross-reference slip, no effect on the rule.

**Competition-specific (COMP, SRC-036):** if a T20 World Cup 2026 semi-final Super Over cannot be completed, the Super Eights group winner progresses; in the final, the teams are joint winners. These are event rules, not FPC.

### 4.2 Net run rate (NRR)

[FPC · V1] (SRC-032 16.10.2)

- **Definition:** NRR = (runs scored ÷ overs faced) − (runs conceded ÷ overs bowled), across the competition.
- **All out:** counted as the **full quota** of overs, not the overs actually faced.
- **Excluded:** only matches with a result count; No Result matches are excluded.
- **Super Overs:** SRC-032/034 16.10.2 are **silent**. The T20 World Cup 2026 conditions state explicitly that the Super Over is **not** included in NRR (SRC-036 16.10.7). Treated as COMP; adopted as **SA-F-02 (K4):** Super Overs are excluded from NRR in all game competitions unless a competition definition says otherwise.
- **Forfeits (COMP, SRC-036):** the defaulting team is charged its full overs; the match is ignored for the team awarded it.
- **DLS adjustments:**
  - Abandoned with a DLS result: Team 1 is credited with Team 2's **par score** at abandonment, off the same overs faced by Team 2.
  - Completed after DLS was applied earlier: Team 1 is credited with **target − 1** off Team 2's allocated overs.
  - Both adjustments depend on DLS (PROP, REQ-070).
- **Canonical representation (FMT-010, K6 PROPOSAL):** store **integer legal-delivery counts** (balls). "Overs" in NRR = balls ÷ 6. Cricket notation (e.g. 47.3 = 47 overs 3 balls) is **display only** and is never used in arithmetic. Runs per over = runs × 6 ÷ balls follows directly from the definition "average runs per over"; this is our derivation [K4], so no notation source is needed.

### 4.3 Reserve day and interruptions

[FPC/COMP · V1] (SRC-032 Appendix G)

- On the scheduled day, the umpires use the extra time and reduce overs to try to finish, as if there were no reserve day.
- If the minimum cannot be reached by the cut-off, play is abandoned for the day. The reserve day then **continues** the match from the last ball (same hours), or **replays** it, as the Appendix specifies.

**Context check (FMT-003):**
- Appendix G applies **only where a reserve day is scheduled** (13.6.1–13.6.3). It governs when the scheduled day is abandoned and the reserve day used.
- Its "minimum of five (5) overs for a result" sentence conflicts with 13.6.2, 13.7.2.2.3 and 16.1.2–16.1.3 of the same document, which all require **20 overs** for a result.
- The ODI Appendix G body is **word-for-word identical** to the T20I Appendix G, except that the T20I version adds two 20-over worked examples (diff of SRC-032 vs SRC-034). That strongly suggests the ODI text was carried over from T20I, where 5 overs is correct.

**Conclusion:** not a contradiction between two rules for the same question in general play. It is a **scope-limited inconsistency, probably editorial**, affecting only reserve-day ODI matches. **SA-F-01 (K4), retained:** ODI results require 20 overs (main-body clauses prevail); reserve days are a COMP option that is **deferred** (REQ-071).

### 4.4 Revised overs (interruptions)

[FPC · V1] (SRC-032 13.7)

- Lost time is converted to overs at **14.28 overs/hour (ODI)** or **14.11 (T20I)**, including drinks; fractions of an over are ignored.
- Both teams should face equal overs where possible. Team 2 may not face more overs than Team 1, unless Team 1 was all out early.
- **ODI:** the first innings is terminated when the minutes remaining fall below Team 1's completed overs × **4.2**.
- **Detailed worked rules and their interaction with DLS:** part 2.

### 4.5 T20I addendums (FMT-007)

[FPC · V1] (SRC-035) Variations for matches between **"Green" status Members**. Most only replace the Match Referee with the umpires, or the home board. Gameplay-relevant items:
- **Boundaries (19.1.3):** men **65–90 yd** (59.43–82.29 m); women **60–70 yd** (54.86–64 m), from the centre of the pitch in use. Venues may apply to the ICC for an exemption from the minimum. (The main T20I men's range is also 65–90 yd, plus a 3 yd run-off, SRC-034 19.1.3–4.) Feeds CMKB-07 ground geometry.
- **Pitches:** natural turf or artificial; hybrid with ICC approval; no PVA or adhesives.
- **Balls:** at least 4 new balls (instead of 6) available.
- **No drinks intervals**; covers only where available; Appendix D does not apply.
- **Equipment:** stump alternatives with ICC approval where stumps cannot be placed in the ground; sightscreens optional, but at both ends if used.

Implication: the boundary ranges give per-format **validation bounds** for venue profiles (CMKB-07), not fixed values.

## 5. Relevant Laws and regulations

- Laws 12–16 (match structure and result) and 21 (No ball → free hit is FPC).
- SRC-032 clauses 13, 16, 21.18, 28.7, 41.9 and Appendices F and G; SRC-034 equivalents; SRC-033 (Test).

## 6–7. Scientific evidence; mathematical relationships

- Scientific evidence: **N/A** — these are administrative regulations.
- Mathematical relationships:
  - NRR (§4.2);
  - over-revision rates (§4.4);
  - quota: q = ⌊N/5⌋; r = N mod 5 bowlers may bowl q + 1 (13.9.2–3). The earlier "⌈N/5⌉ for everyone" reading was **wrong** — it overstates the allowance (FMT-001).

## 8. Practical examples

See §15.

## 9. Important exceptions

- The free-hit rule overrides Law 21.17 dismissal options on the **following** delivery.
- Super Over eligibility is asymmetric: dismissed batters are barred from **all** later Super Overs; bowlers only from the **next** one.
- Abandoned Super Overs → Tie.

## 10. Potential simulation implications

[K4 · PROPOSAL; the REQ-069 eight-layer separation is a research direction only]

| Layer (REQ-069) | Items in this domain |
|---|---|
| 1. Laws | Laws 12–17, 21 |
| 2. Format playing conditions | Quotas, powerplays, free hit, over-rate clock, minimum overs, Super Over rules |
| 3. Competition regulations | Points, tie-breaks, reserve days, Super Over limits |
| 4. Match configuration | Overs, ball choice, umpiring mode, DRS on or off |
| 5. Interruption management | Over-revision rates; termination rule (× 4.2) |
| 6. Revised-target calculation | **PROP** — isolated behind an interface; DLS only if rights are established (REQ-070) |
| 7. Result determination | Win/tie/no result; Super Over chain |
| 8. Tournament management | Points, NRR, qualification |

**Observation [K4]:** almost every rule here is **discrete and deterministic** (counts, thresholds, sequences), so it is well suited to data-driven configuration plus exhaustive scenario tests. The over-rate clock is the exception: it involves **real time**. In online play it must be server-timed and latency-fair, as for the DRS review window (CMKB-13 §10.1 DRS-003).

## 11. Potential gameplay implications

[K5 · OPT]
- Format presets (T20I, ODI, custom), each fixed before the match (REQ-067).
- **Official vs gameplay (FMT-009):** 41.9.4 is an official requirement (FPC) on real elapsed time between overs. Game pacing is a separate **K5 proposal**: e.g. a between-overs decision timer with auto-continue, scaled to the game's compressed time. A game timer is not an implementation of 41.9.4 and must not be labelled as one. Whether the official clock (warnings, +5 runs) is offered as an option in multiplayer is a Founder decision.
- **MVP scope** (REQ-071): one limited-overs format. Super Over and NRR are likely needed for tournaments. Reserve days and interruptions are probably deferred (no weather in the MVP?). This is a Founder decision at G9.

## 12. Known uncertainties

- Appendix G (5 overs) vs the main-body 20 overs: resolved as a probable editorial carry-over; SA-F-01 retained.
- The ODI reduced-innings powerplay table: not yet extracted.
- Test and women's Appendix F differences (ODI = T20I confirmed).
- SA-F-02 (Super Overs excluded from NRR) holds for the T20 World Cup 2026 but is not stated in the bilateral FPC.

## 13. Further research requirements

WP-15 part 2:
- concussion and substitute replacements (cl. 1.2.x, 24);
- tactical substitutions (COMP, e.g. franchise leagues — public rules only);
- retirement, declaration, forfeiture and follow-on (Laws 13–15; Test);
- bad light and dangerous conditions (Law 2.7–2.8, FPC);
- ball replacement and new-ball eligibility (Law 4, FPC 4.x, ODI ball-usage rule);
- dangerous bowling and bouncer limits (41.6);
- penalties and disciplinary rules;
- DLS public documentation and an independent-method feasibility study (CMKB-14).

## 14. Source references

SRC-032, SRC-033, SRC-034, SRC-035 (read — §4.5), SRC-036.

## 15. Validation scenarios (`VS-X-nnn`, research specifications)

| ID | Scenario | Expected | Tag / source |
|---|---|---|---|
| VS-X-001 | ODI reduced to 43 overs per side; bowler quotas | q = 8, r = 3: **at most 3 bowlers may bowl 9**; everyone else ≤ 8 (3×9 + 2×8 = 43). A 4th bowler attempting a 9th over is not permitted | FPC 13.9.2–3 |
| VS-X-002 | T20I reduced to 8 overs per side | Max **2** overs per bowler; powerplay **2.2** overs (2 overs, 2 balls) | FPC 13.9.3, 28.7.6 |
| VS-X-003 | T20I: the free-hit delivery is called Wide | The next delivery is also a free hit. On the Wide, the striker can be out only in ways allowed for a No ball **and** for a Wide (run out, obstructing) | FPC 21.18.1–2 with Laws 21.17 and 22.9 |
| VS-X-004 | Fielding side not ready when the clock reaches 60 s for the 1st, 2nd and 3rd time in an innings | Warning; final warning; **+5 penalty runs** to the batting side | FPC 41.9.4 |
| VS-X-005 | ODI tie; Super Over 1 tied (Team A 12/1, Team B 12/2) | Super Over 2: batting order reversed; dismissed batters and the bowlers of SO1 ineligible; fielding sides bowl from the opposite ends | FPC App. F 17–23 |
| VS-X-006 | Super Over: Team A 10/2 after 4 balls; Team B 10/0 after 6 balls | Team A's innings ended on the 2nd wicket. Equal runs → **another Super Over** (wickets irrelevant) | FPC App. F 1–3 |
| VS-X-007 | NRR: Team X scored 250 all out off 272 balls (50-over quota = 300 balls); conceded 251 off 292 balls | For X: 250×6/300 − 251×6/292 = 5.000 − 5.158 = **−0.158** (all out → full 300 balls) | FPC 16.10.2; integer balls (FMT-010) |
| VS-X-008 | ODI: Team 2 has faced 119 balls (19.5 overs) when rain ends play, still short of target, not all out | **No Result** (fewer than 20 overs) | FPC 13.7.2.2.3, 16.1.3 |
| VS-X-010 | ODI: Team 1 all out for 90 in 18 overs; Team 2 reaches 91/2 in 15 overs | **Team 2 wins** — results achieved before 20 overs stand | FPC 13.7.2.2.3, 16.1.2 |
| VS-X-011 | Super Overs: batter B dismissed in SO1, not used in SO2; bowler P bowled SO1, not SO2; SO2 tied | SO3: **B still ineligible**; **P eligible** to bowl again | FPC App. F 22–23 |
| VS-X-012 | Free hit called Wide; batter misses, keeper breaks the wicket with the striker out of his ground | **Not out** (stumping is not possible on a free hit); 1 Wide; next ball is a free hit | FPC 21.18.1–2 |
| VS-X-013 | T20I reduced to 7 overs per side | Max **2** overs per bowler | T20I 13.9.3 |
| VS-X-009 | Points: three teams level on points with equal wins; head-to-head is circular | Decided by NRR | COMP 16.10.1 |
