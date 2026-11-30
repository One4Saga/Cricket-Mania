# PV-001 — Product Vision & Feature Backlog (Gameplay First)

| Field | Value |
|---|---|
| Status | DRAFT v0.2 — **classifications are proposals for Founder approval** |
| Governing principle | **CM-000M Gameplay First** (D-019): research comprehensively, simulate selectively, prioritise gameplay |
| Inputs | CM-000G (geography and environment), CM-000H (ground geometry), CM-000I (broadcasting and replays), CM-000J (Test cricket), CM-000K (career and manager modes), CM-000L-a/b (championships), CM-000N (gameplay completeness) |
| Canonical for | Product directions and feature classification. Research facts stay in the CMKB; requirements stay in the Requirements Register |
| Updated | 2026-12-01 |

## 0. Product directions at a glance (Founder summary, 2026-12-01)

| Area | Product direction | Canonical home | Proposed class / phase |
|---|---|---|---|
| Product philosophy | Gameplay first; authenticity inspired by simulation, not a simulator | CM-000M; D-019 | Governs everything |
| Geography | Regional and venue-specific playing conditions, from physics, never nationality | CMKB-07 (WP-09); REQ-076 | **E** (a few profiles) → B (catalogue) |
| Ground geometry | Variable dimensions and asymmetric boundaries; rope set per match | CMKB-07; EXP-002 | **B** (in the first release if affordable) |
| Bowling physics | Reverse swing, seam, drift, dip, turn and bounce from one compact parameter set | CMKB-08 (WP-04/05/06); EXP-001 | **E** |
| Presentation | Cinematic broadcasting, commentary and replays reconstructed from authoritative events | PV-001 §3; REQ-074/078 | B (replays, director, graphics) · O (commentary) · post-G0 design |
| Test cricket | Sessions, atmosphere, nerves, pressure and temperament — pressure on the human, never hidden manipulation | CM-000J; REQ-077 | B → D for the MVP; post-G0 design |
| International tours | Home and away experiences through conditions and adaptation | CM-000J/K; CMKB-07 | D (needs a career or series layer) |
| Career Mode | Individual cricketing progression that complements skill | CM-000K | D |
| Manager Mode | Team development and management without micromanagement | CM-000K | D |
| International championships | Five original championship concepts on one configurable competition system | CM-000L-a/b; CMKB-12 | D (structure) · O (presentation) |
| Cricket ecosystem | Persistent calendars, rankings, records and qualification pathways | CM-000K/L | D |

**Reading the classes:** E/B items shape the first prototypes and the architecture evaluation (G2). D items are recorded product directions. Their design happens after the core game is playable. They are kept in mind architecturally, so the core does not rule them out (e.g. event logs that support replays, competition rules as data), but they are not built early.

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
| Conditions | Non-circular boundary geometry (per-direction distances) | **B** | Distinct venues and tactics; cheap (a polygon or radial table) | CM-000H |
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
