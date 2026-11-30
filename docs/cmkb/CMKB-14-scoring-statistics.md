# CMKB-14 — Scoring, Statistics and Analytics

| Field | Value |
|---|---|
| Status | DRAFT v0.1 — **structure and first findings** (WP-14 part 1). Revised-target and tournament content is extended in WP-15 (CM-000E) |
| Risk class | **R1** for scoring, attribution and revised targets; **R2** for descriptive statistics background |
| Verification | V1 unless marked |
| Updated | 2026-11-30 |

## 1. Purpose and scope

This domain covers:
- how runs, extras, wickets and overs are **recorded and attributed** (scorecards and ball-by-ball records);
- statistical definitions and records;
- analytics;
- **revised targets for interrupted matches** — DLS and alternatives, including their IP and licensing position.

The Law-level attribution rules (Laws 18–23, 18.10) are canonical in the Laws Register §3.7. This domain refers to them and does not copy them.

## 2. Authoritative definitions

- **Scorers (Law 3):** two scorers record all runs, wickets and, where appropriate, overs. They must agree their records with the umpires (Laws 2.15, 3.2; SRC-008). [K3 · VERIFIED · V1]
- **Attribution:** Laws Register §3.7 (18.10, 21.15, 22.7, 23) [K3 · V1, PR #1].

## 3. Classification and taxonomy (to be completed)

| Area | Content | Status |
|---|---|---|
| Ball-by-ball record | Delivery outcome, extras type, runs, dismissal mode, bowler and fielder involvement, ends, review outcomes | Part 2 |
| Batting statistics | Runs, balls, strike rate, average, dismissals | Part 2 |
| Bowling statistics | Overs, maidens, runs conceded, wickets, economy, average, strike rate; **bowler credit** (below) | Part 2 |
| Team and tournament | Net run rate, points, tie-breaks | **WP-15** |
| Revised targets | DLS, VJD, other methods; par scores | §4; WP-15 |

### Bowler credit for dismissals (SA-09 follow-up)

- The Laws state **no bowler credit** for Hit the ball twice, Obstructing the field, Run out and Timed out (34.5, 37.6, 38.6, 40.2).
- **They contain no clause crediting the bowler for Bowled, Caught, LBW, Stumped or Hit wicket.**
- Crediting those to the bowler is a **scoring convention** [K1 · pending source]. A scoring authority's published conventions (e.g. ICC or a national board scorers' guide) must be found before this is VERIFIED.

## 4. Revised targets for interrupted matches

### 4.1 Duckworth–Lewis–Stern (DLS)

- **Status in international cricket** [K1 · VERIFIED · V1]: ICC ODI playing conditions set revised targets for the team batting second using DLS. A suspended match that cannot resume is decided by comparing with the DLS **par score** at the instant of suspension (SRC-026, clause 16.4 context).
- The ICC publishes methodology documents and a Standard Edition table (SRC-027).
- **Software:** ICC released **DLS 6.0**, effective for matches from 29 September 2025. A 2019 agreement aimed at wider distribution, and the software is a free download via member boards (SRC-028).
- **IP and licensing** [K1 · **OPEN** — escalated to the Founder as commercial/IP, CM-012 §12a]:
  - None of the sources read states licence terms for **commercial implementation** in a game.
  - Free availability for cricket administration **does not imply** permission to embed the method, its tables or its software in a commercial product (CM-000E).
  - **Rights must be analysed by layer (review 04 §3):** (i) the **method or idea** (generally not protected by copyright; patent status unknown); (ii) **published tables** (Standard Edition) and (iii) **software** (Professional / DLS 6.0), both potentially copyright or database right; (iv) **names** ("Duckworth–Lewis–Stern", "DLS"), potentially trade marks; (v) any **contract or licence** terms attached to the download. The rights holders are not yet verified (ICC, the method's custodians, or others). **No legal conclusion is drawn — legal advice required (RISK-017).**
  - **Way forward (Founder directive CM-000F — public sources only, no licensing enquiries):** (a) research publicly available IP and licensing information only; (b) where rights cannot be established, an **original, independently developed** resource-based method (clean-room), legally and technically distinct, under its own name; or (c) simple public rules (e.g. average run rate) for casual modes; or (d) **defer the feature**. A licence would be a commercial decision for the Founder alone; no enquiry is to be made.

### 4.2 VJD (Jayadevan) method

- [K1 · VERIFIED · V1 for what the sources state]:
  - An alternative revised-target method devised by V. Jayadevan.
  - Used in Indian domestic limited-overs cricket since 2007 (SRC-029).
  - The ICC considered it and kept Duckworth–Lewis (SRC-030).
  - Press reports describe a later one-time payment from the BCCI to the developer (SRC-031, tier 7). **SCR-002: a payment report does not establish ownership or rights.** Who holds any rights in VJD (developer, BCCI or others), and what form they take (copyright in tables or software, contract, trade mark), is **unverified (OPEN)**. Primary evidence — licence documents, registrations or statements from the rights holders — is required.

### 4.3 Other methods

Average run rate, Most Productive Overs and others are historical. Research is in WP-15.

## 5–15. Remaining template sections

**N/A at v0.1** — this file is a structure-and-first-findings draft; sections 5–15 are filled in WP-14 part 2 and WP-15. Validation scenarios for revised targets (`VS-S-nnn`) will be specified against **published** examples only, so that no proprietary tables are reproduced.

## Source references

SRC-008, SRC-026, SRC-027, SRC-028, SRC-029, SRC-030, SRC-031.
