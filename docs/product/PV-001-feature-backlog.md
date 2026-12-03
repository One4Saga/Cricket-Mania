# PV-001 — Product Vision & Feature Backlog (Gameplay First)

| Field | Value |
|---|---|
| Status | v0.3 — §0 register **Approved (Founder, APR-013)**; §3 classes are implementation-phase guidance |
| Governing principle | **CM-000M Gameplay First** (D-019): research comprehensively, simulate selectively, prioritise gameplay |
| Inputs | CM-000G (geography and environment), CM-000H (ground geometry), CM-000I (broadcasting and replays), CM-000J (Test cricket), CM-000K (career and manager modes), CM-000L-a/b (championships), CM-000N (gameplay completeness) |
| Canonical for | Product directions and feature classification. Research facts stay in the CMKB; requirements stay in the Requirements Register |
| Updated | 2026-12-01 |

## 0. Product priority register — two axes (v0.3, review 06)

**Strategic importance and implementation phase are separate.** A later phase never means lower importance (review 06 §1). Every long-term direction below shapes the architecture now, even when it is built later.

| Feature | Strategic importance | Implementation phase | Canonical home |
|---|---|---|---|
| Enjoyable, skill-based gameplay | Essential | Prototype | CM-000M; D-019 |
| Responsive batting and bowling controls | Essential | Prototype | WP-06/07 (CMKB-02/03) |
| Cricket physics (swing, seam, drift, dip, turn, bounce) | Essential | Prototype | CMKB-08 |
| Pitch characteristics | Essential | Prototype | CMKB-07/08 |
| **Ground dimensions and boundary geometry** | **Essential** (changed from B: geometry drives batting, fielding, running and scoring) | Prototype | CMKB-07; EXP-002 |
| Geographical conditions | High | Prototype (a few contrasting profiles) | CMKB-07; REQ-076 |
| Intelligent fielding | Essential | Early development | WP-08 |
| Competitive multiplayer | Essential | Early development | CM-000A |
| Cricket AI (decision and execution quality, never cheating) | Essential | Early development | REQ-075 |
| Instant replays | High | Early development | REQ-074 |
| Cinematic broadcasting | High | Phased; **in architecture planning from G2** (event log, camera hooks, replay data) | CM-000I |
| Advanced replays and analytics | High | Phased | CM-000I; CMKB-14 |
| Test Match cricket | High | After core gameplay | CM-000J |
| Home and away tours | High | Product expansion | CM-000J/K |
| International championships | High | Product expansion | CM-000L-a/b; CMKB-12 |
| Career Mode | High | Product expansion | CM-000K |
| Manager Mode | High | Product expansion | CM-000K |
| Persistent cricket world | High | Product expansion | CM-000K/L |
| Minimum-hardware performance | Non-negotiable | Throughout development | REQ-013 |

Status: **Approved (Founder, APR-013).** §3's E/B/O/C/D classes are read as *implementation* phase only, not importance.

**Extensibility, not speculative infrastructure (review 07 §6):** avoid architectural choices that would **prevent** Career Mode, Manager Mode, championships or cinematic replays later. Do **not** build their infrastructure before the core game is proven.

**Development progression (review 06 §8):** research → individual mechanics → integrated playable cricket → Founder playtesting → refinement → production architecture → full game development.

## 1. Why this document exists (Lead Engineer recommendation)

Eight product-vision directives arrived together. Folding each into G0 as new research scope would contradict CM-000M ("avoid analysis paralysis"; "progress towards technical experiments and playable prototypes"). So:

1. **G0 keeps researching only what the first prototypes need.** That is CM-000M's "foundational knowledge": Laws, equipment, ball and contact physics, bowling, batting, fielding, pitch and conditions, umpiring basics, and format rules.
2. **Product-vision directions** — broadcasting, Test experience, career and manager modes, championships, persistent world — are recorded here and classified. Their detailed research and design happens in **product design work packages after G0**, timed so they never block the core gameplay prototypes (G3–G8).
3. Geography and ground geometry (CM-000G, CM-000H) **are** physics-relevant, so they stay in G0 under **WP-09** (CMKB-07 canonical). Their research is limited to what changes ball, field or tactical behaviour.

## 2. Evaluation criteria (CM-000M, CM-000N)

Each feature is scored against:
1. enjoyment;
2. skill and strategy;
3. noticeable authenticity;
4. replayability;
5. accessibility;
6. competitive fairness;
7. development complexity;
8. computational cost;
9. whether a simpler approach achieves the same.

**Classes:**
- **E**ssential — the core game is not credible without it.
- **B**eneficial — clear value; likely in the first release if affordable.
- **O**ptional — nice to have.
- **C**osmetic — presentation only, no gameplay effect.
- **D**eferred — after the first release, or only if evidence of demand.

## 3. Proposed classification (first pass — for Founder approval)

| Area | Feature | Class | Rationale | Source directive |
|---|---|---|---|---|
| Core | Skill-based batting, bowling, fielding and running with authentic Laws adjudication | **E** | The game itself | CM-000A, M, N |
| Core | 1v1 online multiplayer (fair, server-authoritative) | **E** | Founding requirement | CM-000A |
| Core | Single-player match vs AI; AI difficulty from decision and execution quality, never cheating | **E** | Founding requirement; REQ-075 | CM-000N |
| Conditions | A small set of pitch and venue profiles that change ball behaviour (bounce, pace, seam, spin, swing conditions) | **E** | The biggest authenticity and replayability lever at low cost | CM-000G, H |
| Conditions | Non-circular boundary geometry (per-direction distances) | **E** (review 06) | Distinct venues and tactics; cheap (a polygon or radial table) | CM-000H |
| Conditions | Pitch wear over a match (footmarks, rough, variable bounce) | **B** (limited overs) / **E** (Test) | Central to Test cricket; less so for T20 | CM-000G, J |
| Conditions | Dew, temperature, wind | **O** | Small effects for the cost; humidity's aerodynamic effect is negligible (CMKB-06) | CM-000G |
| Conditions | Full weather and soil simulation | **D** (rejected for now) | CM-000G §10 itself discourages it | CM-000G |
| Formats | One limited-overs format (T20) | **E** | MVP scope (REQ-050) | — |
| Formats | ODI | **B** | Low marginal cost once T20 exists | — |
| Formats | Test match (sessions, declarations, follow-on, wear) | **B → D** for MVP | High value but needs session play, save/resume and an accelerated mode; design-heavy | CM-000J |
| Presentation | Event-driven replays reconstructed from the authoritative event log | **B** | Cheap given RN-001 event logs; never recomputes results (REQ-074) | CM-000I |
| Presentation | Virtual broadcast director (camera selection) | **B** | High "feel" value; gameplay cameras stay fixed and predictable | CM-000I |
| Presentation | Broadcast graphics (scorebar, wagon wheel, pitch map) | **B** | Data already exists (CMKB-14) | CM-000I |
| Presentation | Event-driven commentary (template- or line-based) | **O** | Valuable, but large content cost; generative commentary **D** | CM-000I |
| Presentation | Crowd and sound atmosphere, event-reactive | **B** | High immersion for low compute | CM-000I |
| Modes | Practice nets and tutorials | **E** | Easy to learn, hard to master | CM-000N |
| Modes | Quick match, custom match, private multiplayer | **E/B** | Basic modes | CM-000N |
| Modes | Ranked competition | **B** | Needs fairness infrastructure | CM-000N |
| Modes | Tournaments (configurable: groups, knockouts, NRR, Super Over) | **B** | Reuses the CMKB-12 rules engine | CM-000L |
| Modes | Five international championships (original identities) | **D** (structure) / **O** (presentation) | Built on the configurable tournament system; real-world structures researched as references only | CM-000L-a/b |
| Modes | Career mode | **D** | Large design surface; after core gameplay is proven | CM-000K |
| Modes | Manager mode (squad, finance, auctions) | **D** | Same | CM-000K |
| Modes | Persistent cricket world and calendar | **D** | Depends on career and manager modes | CM-000K, L |
| Modes | Spectating, replay theatre, shareable moments | **O/D** | After core multiplayer | CM-000I |
| Systems | Umpiring precision mode | **E** | Integrity | D-015 (pending) |
| Systems | Human-like umpiring and DRS as a resource | **O** | Authentic "feel"; needs the perception model (CMKB-13 §10.1) | D-015 |
| Systems | DLS-equivalent revised targets | **D** | IP risk (RISK-017); not needed without weather | CM-000E/F |
| Psychology | Pressure created through presentation and situation, never hidden control or physics manipulation | **E** (as a principle) | CM-000J §4, REQ-077 | CM-000J |

## 4. External facts in the championship directives

CM-000L-a cites the reviewer's account of ICC event structures (e.g. a 14-team 2027 ODI World Cup with a "Super Seven" stage, and a 20-team T20 World Cup with a "Super Ten" stage in 2028). Per CM-012 these are **unverified** until checked against public ICC sources. Because championships are classed **D**, verification is scheduled with the tournament design work, not G0. Real structures are **reference material only**; all competitions in the game are original (REQ-080).

## 5. Next step

The Founder approves or amends the classes. Approved **E** and **B** items feed the G2 architecture evaluation and the G3–G8 prototype plans. **D** items are parked here with their directive references, so nothing researched is lost.
