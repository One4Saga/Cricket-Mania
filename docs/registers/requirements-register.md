# Requirements Register

| Field | Value |
|---|---|
| Status | DRAFT v0.1 |
| Maintainer | Claude (Lead Engineer) |
| Sources | CM-000A Directive v1.0 (§ refs below), CM-001 Charter, Founder decisions |
| Updated | 2026-11-30 |

Status values and IDs follow CM-012. "Gate" is where the requirement is first verified.

## 1. Platform and performance

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-001 | Browser-native; no mandatory installation | Confirmed | Dir §2 | G4 |
| REQ-002 | Real-time online multiplayer | Confirmed | Dir §2 | G10 |
| REQ-003 | Runs on standard PCs with integrated graphics. Minimum benchmark: Intel N150, integrated Intel UHD Graphics (24 EU), 8 GB RAM | Provisional | Dir §2 | G11 |
| REQ-004 | Stable 60 fps gameplay on the minimum benchmark | Provisional (high risk, see RISK-001) | Dir §2 | G11 |
| REQ-005 | Display policy: 1080p output with dynamic internal render resolution, floor 720p | Proposed | Lead Engineer (see Q-001) | G4 |
| REQ-006 | Modern, visually appealing graphics; art approach (premium 2D, 2.5D or stylised 3D) chosen by G4 comparative experiment | Confirmed (approach open) | Dir §2, §8 | G4 |
| REQ-007 | Responsive, intuitive controls; local input-to-visible ≤ 100 ms on minimum hardware | Confirmed (metric Proposed) | Dir §2 | G5/G6 |
| REQ-008 | First release: PC/laptop browsers, keyboard + mouse; gamepad optional | Confirmed | D-001 | G13 |
| REQ-009 | Mobile/touch deferred but not blocked architecturally | Confirmed | D-001 | G2 |
| REQ-010 | Browser support: Chrome, Edge, Firefox, Safari (latest two majors) | Proposed | CM-001 | G4 |
| REQ-011 | First playable download ≤ 30 MB compressed | Proposed | CM-001 | G4 |
| REQ-012 | Defined CPU, GPU, memory, load-time, bandwidth and sustained-thermal budgets | Confirmed (budgets open) | Dir §2, §8 | G4 |
| REQ-013 | Formal minimum-hardware acceptance is demonstrated only on the physical RH-1 reference hardware. Development hardware (e.g. DTM-1) may be used for exploratory benchmarking, profiling and optimisation, but its results are never presented as acceptance evidence (GOV-005) | Confirmed | Dir §2; CM-000 directive 2026-11-30 | Every gate |

## 2. Cricket authenticity and simulation

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-020 | Authentic cricket mechanics, independent of how existing games model cricket | Confirmed | Dir §1, §4 | G8 |
| REQ-021 | Laws implemented per MCC Laws, 2017 Code 4th Edition (2026), plus ICC playing conditions per format; every implemented Law traceable to the Laws Register | Confirmed | Dir §5 CMKB-01 | G8/G9 |
| REQ-022 | Laws engine separates fundamental Laws, competition playing conditions and game-specific variations, so custom formats never alter the core Laws | Confirmed | Dir §5 CMKB-01, CMKB-12 | G9 |
| REQ-023 | Physically convincing ball behaviour within sourced parameter ranges (CM-006) | Confirmed | Dir §2 | G3 |
| REQ-024 | Outcomes emerge from player input, physics, player attributes, conditions and Laws; no predetermined outcomes | Confirmed | Dir §7 | G6/G8 |
| REQ-025 | Randomness only represents genuine uncertainty or imperfect execution, and every outcome is explainable | Confirmed | Dir §7 | G8 |
| REQ-026 | Meaningful tactical and strategic depth | Confirmed | Dir §2 | G9 |
| REQ-027 | Virtual player attributes never automatically override human skill | Confirmed | Dir §5 CMKB-09 | G6 |
| REQ-028 | Easy to learn, difficult to master | Confirmed | Dir §1 | G12 |
| REQ-029 | Distinctive experience, not a reproduction of an existing cricket game | Confirmed | Dir §1 | G12 |

## 3. Fairness and integrity

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-030 | Skill-based, fair competition | Confirmed | Dir §2 | G10 |
| REQ-031 | No pay-to-win advantages | Confirmed | Dir §2 | G13 |
| REQ-032 | Superior hardware gives no competitive advantage | Confirmed | Dir §8 | G10/G11 |
| REQ-033 | Simulation runs on a fixed time step, independent of frame rate | Proposed (derived from REQ-032) | Lead Engineer | G3 |
| REQ-034 | Simulation is deterministic and server-verifiable | Proposed | CM-001 §6 | G2/G10 |
| REQ-035 | Clients are untrusted; the server decides scores, wickets, attributes and other authoritative outcomes | Confirmed | Dir §9 | G10 |
| REQ-036 | Input validation, replay protection, rate limiting, automation detection, disconnect and reconnection handling | Confirmed | Dir §9 | G14 |
| REQ-037 | 1v1 match fair and playable at ≤ 250 ms round-trip time | Proposed | CM-001 | G10 |

## 4. Engineering

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-040 | Secure, maintainable, extensible architecture; investigate separation of physics, rules, match state, interaction, AI, rendering/animation, audio, multiplayer sync, statistics/persistence | Confirmed | Dir §2, §7 | G2 |
| REQ-041 | Simulation core has no dependency on rendering, input or network layers | Proposed | CM-001 §6 | G2 |
| REQ-042 | Comprehensive automated testing; simulation core ≥ 90% line coverage; CI on every change | Confirmed (metric Proposed) | Dir §2 | G3 |
| REQ-043 | No unnecessary complexity or infrastructure; every dependency justified in a decision record | Confirmed | Dir §9, §10 | Every gate |
| REQ-044 | Traceability between requirements, research, decisions and tests | Confirmed | Dir §10 | Every gate |
| REQ-045 | Original IP: no real players, teams, competitions, likenesses or logos; Laws paraphrased | Confirmed | Dir §2 | Every gate |
| REQ-046 | Do not select a physics engine, game engine or framework prematurely | Confirmed | Dir §5 CMKB-08, §7 | G2/G4 |

## 5. Scope

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-050 | MVP: single-player vs AI and 1v1 online; one limited-overs format (T20 or shorter) | Proposed | CM-001 §3 | G13 |
| REQ-051 | Research covers all formats (Test, ODI, T20, T10, custom) even though the MVP ships one | Confirmed | Dir §5 CMKB-12 | G0 |

## 6. Umpiring, review and scoring (CM-000C)

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-060 | Umpiring, the Decision Review System, and scoring and statistics are first-class domains, researched to the same standard as batting, bowling, fielding and physics | Confirmed | CM-000C; D-013 | G0 |
| REQ-061 | Objectively measurable events (e.g. foot position, bounce location, contact, crossing, grounding, wicket broken, boundary contact) are adjudicated deterministically from simulation ground truth **within validated numerical tolerances** | Proposed | CM-000C; D-015 | G8 |
| REQ-062 | Subjective decisions use transparent, documented and configurable rules. No hidden umpiring bias, arbitrary decisions or artificial difficulty manipulation | Confirmed | CM-000C | G8 |
| REQ-063 | Umpiring and review outcomes do not depend on client hardware, frame rate or network conditions | Confirmed | CM-000C; REQ-032 | G10 |
| REQ-064 | Models distinguish physical ground truth, observation, interpretation, initial decision, review evidence, final decision and match-state consequences | Confirmed (research) | CM-000C | G0/G8 |
| REQ-065 | Review interfaces and visualisations are original; no proprietary review-technology branding, interfaces or copyrighted assets without permission | Confirmed | CM-000C; REQ-045 | Every gate |
| REQ-066 | Precision umpiring, human-like umpiring and traditional (no-review) umpiring are evaluated as options; none is selected in G0 | Confirmed (research) | CM-000C | G0 → G12 |
| REQ-067 | Competitive match rules and umpiring configuration are fixed and visible to all participants before a match begins | Proposed | D-015 (reviewer recommendation) | G10 |
| REQ-068 | Final adjudication is identical on all participating clients. Significant decisions are explainable to players and reproducible from the match record | Proposed | D-015 (reviewer recommendation) | G10 |

## 6a. Match regulations and proprietary methods (CM-000E)

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-069 | Research must separate mandatory Laws, format playing conditions, competition regulations, match configuration, interruption management, revised-target calculation, result determination and tournament management (research direction; extends REQ-022) | Confirmed (research) | CM-000E; D-017 | G0 → G2 |
| REQ-070 | No proprietary method (e.g. DLS, VJD), its tables, software or name is implemented or shipped without rights established from public information. Where rights cannot be established, an independently developed alternative is used, or the feature is deferred | Confirmed | CM-000E | Every gate |
| REQ-072 | Research relies exclusively on publicly accessible information; no external contact or licensing enquiries. Unresolved interpretations are handled by labelled simulation assumptions or deferral | Confirmed | CM-000F; D-018 | Every gate |
| REQ-071 | Researched regulations are not automatically MVP features. MVP inclusion is a separate Founder decision | Confirmed | CM-000E | G9/G13 |

## 6b. Gameplay first and product vision (CM-000G–N)

| ID | Requirement | Status | Source | Gate |
|---|---|---|---|---|
| REQ-073 | Every substantial feature proposal records a CM-000M/N evaluation (enjoyment, skill/strategy, noticeable authenticity, replayability, accessibility, fairness, development cost, compute cost, simpler alternative) and a class E/B/O/C/D | Confirmed | CM-000M/N; D-019 | Every gate |
| REQ-074 | Replays are reconstructed from authoritative events and states and never recompute or alter a match result | Confirmed | CM-000I §3 | G8+ |
| REQ-075 | AI difficulty comes from decision quality and execution only; AI never receives hidden physics, outcome or information advantages | Confirmed | CM-000N | G8+ |
| REQ-076 | No nationality-, country- or home-team-based modifiers. Differences arise only from conditions, venue, player characteristics and decisions | Confirmed | CM-000G, J, K, L | Every gate |
| REQ-077 | Pressure is created through situation and presentation, never by secretly altering controls, physics or outcomes | Confirmed | CM-000J §4 | G8+ |
| REQ-078 | Presentation (cinematics, replays, commentary, graphics, spectating) never delays authoritative play beyond agreed limits, is skippable where it would interrupt, and never discloses information an opponent should not yet have (incl. DRS evidence) | Confirmed | CM-000I §8 | G8+ |
| REQ-079 | Persistent progression (career, manager, championship) is separated from balanced ranked play; no pay-to-win (extends REQ-031) | Confirmed | CM-000K §7, CM-000L-b | G13 |
| REQ-081 | Hardware performance confers no gameplay advantage: input timing is frame-rate independent (timestamped against the simulation timeline), consistent across display refresh rates, and fair across network latency. Better hardware may improve visuals only | Confirmed | Review 07 §4; D-015(5); APR-013 | Every gate |
| REQ-080 | All venues, competitions, trophies, broadcast identities and commentary are original; real structures are reference only (extends REQ-045/065) | Confirmed | CM-000G–L | Every gate |

## 7. Open questions

| ID | Question | Raised by | Blocks |
|---|---|---|---|
| Q-001 | Does "stable 60 fps" on N150 mean at native 1080p, or is dynamic internal resolution (REQ-005) acceptable? | Claude | REQ-004, G4 |
| Q-002 | Is the N150 target a mini PC, a laptop, or both? (Most N150 devices use single-channel memory; laptop versions add thermal limits.) | Claude | RH-1 definition |
| Q-003 | Which ICC playing conditions are authoritative while ICC has not yet adopted all 2026 MCC changes? | Claude | REQ-021 |
| Q-004 | Is G0 time-boxed, and if so for how long? | Claude | G0 plan |
| Q-005 | Do the CM-001 §7 gate amendments still stand? (The Directive §11 lists the original gate sequence.) | Claude | Gate plan |
| Q-006 | ~~Does ChatGPT remain the independent reviewer?~~ **Resolved by D-012** (2026-11-30) | Claude | — |
