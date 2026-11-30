# G0 Research Plan — Cricket Knowledge & Foundational Research

| Field | Value |
|---|---|
| Gate | G0 |
| Status | v0.5 — §8 superseded by the approved G0 exit criteria (D-022) |
| Author | Claude (Lead Engineer) |
| Governing mandate | CM-000A §4–§6, §12–§13; CM-000B; CM-000C |
| Planning allocation | **Maximum** 5 weeks from Founder approval; no minimum. G0 closes as soon as its acceptance criteria are met. Critical research is never rushed to meet the date (GOV-007, Q-004) |

**Change history**
- v0.1: tiered plan with 8 Tier A areas.
- v0.2: re-based on the Directive's 12 CMKB domains and 15-section template; depth grading (D-008).
- v0.3 (2026-11-30): CMKB-11 becomes Umpiring and Officiating; CMKB-13 (Decision Review System) and CMKB-14 (Scoring, Statistics and Analytics) are added (D-013, CM-000C). WP-03 scope expanded (CM-000B §3). New WP-14. Parallel streams and a dependency register added (D-014). Time-box raised from 4 to 5 weeks.
- v0.4 (2026-11-30): **Gameplay First filter** (CM-000M, D-019) applied to all remaining WPs. Primary focus moves to WP-04–WP-09 (review 05). WP-09 expanded for geography, venues and ground geometry (CM-000G/H, D-020; §4.4). Product-vision directives recorded in PV-001 and deferred past G0 (D-021). CM-000N mechanics allocated to WP-06/07/08 (§4.5).

---

## 1. Purpose

G0 builds an authoritative, source-traceable Cricket Mania Knowledge Base (CMKB) and the governance documents the Directives require. It studies cricket independently of existing games, and separates real-world knowledge, Laws, science, models, simulation proposals, gameplay abstractions and implementation decisions (K1–K6, CM-012 §2).

No production gameplay code is written in G0. Small, labelled research experiments (EXP-nnn) are allowed.

> **Efficiency principle (CM-000B §10):** research thoroughly, validate intelligently, document efficiently. One canonical source per requirement or decision; other documents refer to it.
>
> **Dependencies limit conclusions, not learning** (Founder directive, 2026-11-30 §8). Literature research may start in any domain at any time. Only conclusions, requirements and implementation commitments wait for verified dependencies, and dependent findings are labelled provisional.
>
> Template sections that do not apply are marked "N/A — reason" (CM-012 §9a).

## 2. Domain template (all domains)

Directive §12 sections:
1. Purpose and scope
2. Authoritative definitions
3. Classification and taxonomy
4. Verified real-world characteristics
5. Relevant laws and regulations
6. Scientific evidence
7. Mathematical relationships
8. Practical examples
9. Important exceptions
10. Potential simulation implications (K4)
11. Potential gameplay implications (K5)
12. Known uncertainties
13. Further research requirements
14. Source references
15. Validation and test scenarios

Every K1–K3 statement carries an evidence label and a verification level V0–V3 (CM-012 §3, §3a).

## 3. Domains and depth (D-008, D-013)

Existing identifiers are preserved. CMKB-11 is renamed; its statistics content moves to CMKB-14.

| Domain | Subject | Depth | Earliest dependent gate |
|---|---|---|---|
| CMKB-01 | Laws and Regulations | D3 delivery, dismissal, scoring and dead ball; D2 rest | G5/G8 |
| CMKB-02 | Bowling | D3 | G3/G5 |
| CMKB-03 | Batting | D3 | G6 |
| CMKB-04 | Fielding | D2 | G7 |
| CMKB-05 | Wicketkeeping | D2 | G7 |
| CMKB-06 | Equipment | D3 ball, bat, wicket, field geometry; D2 protective equipment | G3 |
| CMKB-07 | Playing Environment | D3 pitch surfaces; D2 weather, outfield, altitude | G3 |
| CMKB-08 | Cricket Physics | D3 | G3 |
| CMKB-09 | Player Characteristics | D2 | G5/G6 |
| CMKB-10 | Strategy | D2 | G9 |
| **CMKB-11** | **Umpiring and Officiating** (renamed) | **D3** for adjudication of delivery, dismissal, boundary and crease decisions, and for appeals; D2 for match management and conduct | G8 |
| CMKB-12 | Formats | D2 limited-overs; D1 Test and custom | G9 |
| **CMKB-13** | **Decision Review System** (new) | D2 protocols and eligibility; D2 ball tracking and contact detection; D1 broadcast presentation | G8/G10 |
| **CMKB-14** | **Scoring, Statistics and Analytics** (new) | D2 scoring conventions and attribution; D1 records and analytics | G9 |

## 4. Work packages and parallel streams (D-014)

Work packages run in parallel where their dependencies allow. Each is delivered as its own branch and pull request. Each ends with a CM-012 §8 report and goes to independent review.

| WP | Content | Output | Depends on | Status |
|---|---|---|---|---|
| WP-01 | Governance foundation | Charter, CM-012, registers, plan, index | — | Done (on `main`) |
| WP-02 | Laws I: index of 42 Laws; delivery, scoring, dismissal and dead-ball Laws; validation scenarios | Laws Register; CMKB-01 part 1 | — | PR #1 — v0.2 awaiting review 02 |
| **WP-03** | **Equipment** (expanded, CM-000B §3): see §4.1 | CMKB-06 | Laws 4–8 values from WP-02 (V1, pending V2) | **Next — parallel** |
| WP-04 | Physics I (flight): gravity, drag, swing, reverse swing, Magnus, spin axis, drift and dip | CMKB-08 part 1; Physics Research Report draft | WP-03 (ball properties) | **Primary — next** |
| WP-05 | Physics II (contact): bounce, friction, restitution, seam, skid and turn; bat–ball; rolling; wicket interaction | CMKB-08 part 2; CMKB-07 pitch | WP-03, WP-04 | **Primary — next** |
| WP-06 | Bowling | CMKB-02 | WP-04 | **Primary — next** |
| WP-07 | Batting | CMKB-03 | WP-03, WP-05 | **Primary — next** |
| WP-08 | Fielding, wicketkeeping, running | CMKB-04, CMKB-05 | WP-02 | **Primary — next** |
| **WP-09** | **Environment, geography, venues, pitch, outfield and ground geometry** (CM-000G/H, D-020): see §4.4 | CMKB-07 (canonical) | WP-04, WP-05 | **Primary — next** |
| WP-10 | Laws II: remaining Laws, Spirit of Cricket, ICC playing conditions and divergences; 2022 vs 2026 diff | Laws Register complete; CMKB-01 | WP-02 | Planned |
| WP-11 | Players, strategy, formats | CMKB-09, CMKB-10, CMKB-12 | WP-06, WP-07 | Planned |
| WP-12 | Terminology and taxonomy consolidation | Terminology | all | Planned |
| WP-13 | Gap analysis, risks, recommendations, G0 summary | G0 closure pack | all | Planned |
| **WP-14** | **Umpiring, DRS, scoring** (CM-000C): see §4.2 | CMKB-11, CMKB-13, CMKB-14 | WP-02 (V2 for final conclusions), WP-10 (ICC conditions) | Part 1 in PR #4 |
| **WP-15** | **Exceptional match situations & competition regulations** (CM-000E, D-017): see §4.3 | Additions to CMKB-01, CMKB-10, CMKB-11, CMKB-12, CMKB-14; validation scenarios `VS-X-nnn` | WP-02; uses SRC-026 (ICC ODI conditions) directly | Next |

### 4.0 Gameplay First filter (CM-000M, D-019)

Every remaining WP answers, for each phenomenon: **(a)** what it is (evidence, V-level); **(b)** does it noticeably change play or tactics; **(c)** the simplest model that reproduces that change; **(d)** compute cost on RH-1; **(e)** class E/B/O/C/D. Phenomena with no noticeable gameplay effect are documented briefly and classed D or C — they are not modelled further. Target: the **smallest variable set** per domain that still lets skill and conditions matter.

### 4.1 WP-03 scope (CM-000B §3)

| Area | Coverage |
|---|---|
| **Balls** | Red, white and pink balls; construction and materials; mass and dimensions (Law 4); seam geometry; surface roughness; hardness and elasticity; rotational properties; aerodynamic characteristics; moisture absorption; surface deterioration and behaviour through an innings; implications for conventional and reverse swing |
| **Bats** | Legal dimensions (Law 5, App. B); typical real-world dimensions; mass and mass distribution; materials and construction (including the 2026 laminated Type D bats); centre of mass; moment of inertia; sweet spot; bat speed and angle; energy transfer; collision behaviour; edges and mishits; handle flexibility |
| **Wickets and bails** | Dimensions and construction (Law 8, App. D); stump and bail characteristics; interaction with the ball, bat and players; Law requirements for breaking the wicket (Law 29) |
| **Creases and playing area** | Pitch, crease and wicket geometry (Laws 6–8, App. C); boundary geometry; field markings; format-specific playing-area requirements (ICC conditions → WP-10) |
| **Other equipment** | Wicket-keeping gloves (Law 27, App. E); batting gloves; pads; helmets (including Law 28.3 and A.2.3); protective equipment; footwear; any other equipment that materially affects play |

Each item is classified as one of: legal specification (K3), typical real-world measurement (K1), scientific finding (K2), or proposed simulation parameter (K4). **No arbitrary values:** gaps stay `pending`.

### 4.2 WP-14 scope (CM-000C)

| Domain | Deliverables |
|---|---|
| CMKB-11 Umpiring and Officiating | Terminology and taxonomy; officials, responsibilities and **jurisdiction matrix**; positioning, movement and observation; **signal register**; **decision and adjudication register** (delivery legality, Wide, all dismissals, catches and boundaries, crease, dead ball, precedence); appeals, consultation and withdrawal workflows; dangerous and unfair bowling; player safety; conduct; match management; interruptions; scoring communication; exceptional and disputed scenarios |
| CMKB-13 Decision Review System | Third-umpire referrals; player reviews; **protocol matrix** by format; eligibility and allocations; Umpire's Call; ball tracking; bat and body contact detection; replays; crease and grounding replays; boundary and catch reviews; front-foot monitoring; evidence interpretation; final decision and match-state update |
| CMKB-14 Scoring, Statistics and Analytics | Scoring notation and attribution conventions (including bowler credit, SA-09); scorecards; statistics definitions; records; analytics metrics |
| Match management (added 2026-11-30) | All officials (on-field, third, fourth, match referee); the Spirit of Cricket; fielding restrictions; penalties; dangerous and unfair bowling; player conduct; interrupted matches and rain rules, including the **Duckworth–Lewis–Stern** method and its **intellectual-property and licensing** position; computational and gameplay implications |
| Cross-cutting | **Seven-layer adjudication model**: physical ground truth → observation → interpretation → initial decision → review evidence → final decision → match-state consequences. Feasibility of precision, human-like and traditional (no-review) umpiring. Competitive-integrity analysis. Performance implications on RH-1. **Original** review interface and visualisation concepts (no proprietary branding or assets). Validation scenarios (`VS-U-nnn`, `VS-R-nnn`, `VS-S-nnn`). |

WP-14 conclusions that depend on WP-02 entries below V2 are marked **provisional** (D-014).

### 4.3 WP-15 scope (CM-000E)

| Group | Topics | Home domain |
|---|---|---|
| Interruptions and revised targets | DLS (Standard/Professional), VJD, other methods; resources and par scores; single and multiple interruptions; reduced overs; minimum overs; reserve days; abandonment and no result | CMKB-14 (methods), CMKB-12 (format rules), CMKB-11 (umpire procedures) |
| Results and tournaments | Super Overs (and repeats); tie-breaks; net run rate; points and qualification | CMKB-14, CMKB-12 |
| In-match regulations | Powerplays and fielding restrictions; free hits; bowling quotas; over rate and the stop clock; concussion and substitute replacements; tactical substitutions (competition-specific); retirements; declarations, forfeitures and follow-ons; bad light and dangerous conditions; ball replacement and new-ball eligibility | CMKB-01 (Laws), CMKB-12 (format), CMKB-10 (strategy implications) |
| IP and licensing | Rights in DLS and VJD (software, tables, names); lawful alternatives | CMKB-14; RISK-017; REQ-070 |
| Architecture research | The eight-layer separation (REQ-069) — feasibility only | RN-002 (to be written) |

Classification used throughout: **mandatory Law** / **format playing condition** / **competition regulation** / **optional gameplay feature** / **proprietary method**.

### 4.4 WP-09 scope (CM-000G, CM-000H; D-020)

| Group | Topics | Gameplay-first question |
|---|---|---|
| Regions and climate | Representative cricket climates; seasonal patterns; altitude | Which conditions change ball behaviour enough to notice? |
| Venues | Original fictional venue catalogue built from public data on real-ground archetypes (large, compact, elongated, asymmetric, high-altitude, coastal) | How few profile parameters make venues feel distinct? |
| Pitch | Classification (soil, grass, moisture, hardness); spin/pace interaction; wear, footmarks, rough, cracks; evolution over a match | Which pitch parameters drive bounce, pace, seam and turn? |
| Atmosphere | Temperature, air density, humidity (aerodynamically negligible, CMKB-06), wind, cloud, dew, light | Which matter for swing, grip and visibility at game scale? |
| Ground geometry | Area, shape, asymmetry; min/max and directional boundaries; rope position; pitch offset and strips; slope; circles; format/competition requirements and exceptions; stadium vs playing area | Circular / elliptical / polygonal / radial-table models compared — **no selection in G0** |
| Outfield | Grass length/density, rolling resistance, friction, hardness, moisture/dew, slope, bounce, traction, in-match change — kept separate from pitch contact | What is the simplest rolling-and-bounce model with venue parameters? |
| Player adaptation | Adaptation through decisions and characteristics, not nationality (REQ-076) | — |
| Statistical validation | Venue/condition statistics with confounders named; correlation is not mechanism | Used to sanity-check, never to script outcomes |

Deliverables (CM-000G §1–10) are sections of CMKB-07, not separate documents.

### 4.5 CM-000N mechanics allocation

| Topic | WP |
|---|---|
| Bowling angles, crease position, release height, actions, disguise, delivery sequences | WP-06 |
| Batter handedness, height, reach, stance, guard, footwork, balance, reaction, bat speed, specialisation | WP-07 |
| Ball deterioration, seam compression, visibility, moisture, lawful maintenance | WP-03 part 2 / WP-04 |
| Localised pitch behaviour, rough, footmarks, cracks, variable bounce | WP-05 / WP-09 |
| Fielding intelligence, interception, catching, throwing, relays, backing up, communication; keeping; running and run-out risk | WP-08 |
| Captaincy, team composition, match-ups, powerplays, death bowling; AI decision-making | WP-11 (strategy) |
| Controls, tutorials, accessibility, game modes | Post-G0 design (PV-001; D-021) |

## 5. Dependency register

| ID | Dependent item | Depends on | Status of dependency | Effect |
|---|---|---|---|---|
| DEP-001 | WP-03 Law 4–8 values | Laws Register §5 | V1 (PR #1) | Values usable; marked V1 until review 02 |
| DEP-002 | WP-14 adjudication register | Laws Register §3–§4 | V1 (PR #1) | Conclusions provisional until V2 |
| DEP-003 | WP-14 DRS protocol matrix | ICC playing conditions | Not yet researched (WP-10) | WP-14 retrieves ICC conditions directly; WP-10 reuses them |
| DEP-004 | WP-04/05 physics | WP-03 ball and bat properties | Not started | Sequenced after WP-03 |
| DEP-005 | Judgement proxies (settled ball, reach, control of movement, inadvertent contact) | WP-14 (CMKB-11) | Not started | Laws Register K4 notes stay ASSUMPTION |

## 6. Candidate sources (not yet consulted)

These are not citations until they are entered in the Source Registry.

- MCC Laws (2026 and 2022 editions); MCC Law interpretations and umpiring guidance.
- ICC playing conditions (Test, ODI, T20I) and ICC DRS playing conditions.
- Official umpire training material (MCC/ACO and national boards).
- Peer-reviewed work on cricket ball aerodynamics (e.g. R. D. Mehta), ball wear, bat performance, bat–ball impact, pitch behaviour and bowling biomechanics.
- Peer-reviewed or official studies on ball-tracking accuracy and decision accuracy.

## 7. G0 deliverables (Directive §13, CM-000C)

| Deliverable | Document | Status |
|---|---|---|
| Project Charter | `docs/governance/CM-001-project-charter.md` | Draft v0.4 |
| Development Governance Framework | `docs/governance/CM-012-development-governance.md` | Draft |
| Requirements, Risk, Decision, Source registers | `docs/registers/` | Living |
| CMKB index + 14 domain files | `docs/cmkb/` | In progress |
| Laws & Playing Conditions Register (+ scenarios) | `docs/cmkb/laws-register.md` | PR #1 |
| Umpiring deliverables (jurisdiction matrix, signal register, adjudication register, workflows, exceptional scenarios) | `docs/cmkb/CMKB-11-*` | WP-14 |
| DRS research and protocol matrix | `docs/cmkb/CMKB-13-*` | WP-14 |
| Terminology & Taxonomy | `docs/cmkb/terminology.md` | WP-12 |
| Physics Research Report | `docs/research/physics-research-report.md` | WP-04/05 |
| Gap Analysis; G0 Summary; Recommendations | `docs/research/` | WP-13 |

## 8. G0 acceptance criteria

> **Superseded (D-022, APR-013):** G0 now closes on the prototype-sufficient criteria in `docs/research/G0-exit-proposal.md` v0.3. The list below is kept for history only.

### 8.1 Original proposed criteria (historical)

1. All 14 CMKB domain files exist, with all 15 template sections.
2. D3 sections: ≥ 90% of numeric parameters at medium confidence or better; every low or pending entry has a validation plan for G3.
3. Every factual statement cites a registered source. Independent verification follows CM-012 §3b: **exhaustive V2 for R1** content (Laws, playing conditions, dismissals, umpiring, DRS, scoring, critical physical models, competitive integrity) and **sampled V2 for R2** content, reported as such.
4. The Laws Register covers all 42 Laws (2026 edition) and the known MCC/ICC divergences.
5. Conventional beliefs are labelled HYPOTHESIS or DISPUTED unless supported by evidence.
6. The Physics Research Report presents modelling options with accuracy and cost trade-offs, and **selects no engine** (D-010).
7. A draft of the G3 physics acceptance criteria exists.
8. Umpiring and DRS deliverables (§4.2) are complete, including the seven-layer adjudication model and the competitive-integrity analysis.
9. The Gap Analysis lists every known gap, with its impact and the gate by which it must close.
10. The open questions are answered or explicitly deferred by the Founder.
11. A physical RH-1 (N150) device is ordered or available (D-009).
12. Founder approval is recorded (APR-nnn).
