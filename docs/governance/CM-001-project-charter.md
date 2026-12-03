# CM-001 — Project Charter

| Field | Value |
|---|---|
| Project | Cricket Mania |
| Status | DRAFT v0.4 — awaiting Founder approval |
| Owner | Sagar Joshi — Founder, Owner & Product Director |
| Author | Claude (Lead Engineer & Development Orchestrator) |
| Governing mandate | CM-000A Foundational Directive v1.0, as amended by CM-000B (Progression), CM-000C (Umpiring) and CM-000D (Founder leadership directive) |
| Current gate | G0 — Cricket Knowledge & Foundational Research |

**Change history**
- v0.1 (2026-11-30): first draft.
- v0.2 (2026-11-30): added DTM-1 and a calibration rule.
- v0.3 (2026-11-30): aligned with the Foundational Directive v1.0. Minimum hardware changed to Intel N150 (D-003). Requirements moved to the Requirements Register. Calibration rule replaced by a physical N150 test device (D-009).
- v0.4 (2026-11-30): leadership structure per CM-000D (D-016); review roles (D-012); umpiring, DRS and scoring as first-class domains (D-013, REQ-060–066); parallel work packages (D-014).

---

## 1. Mission and vision

Develop Cricket Mania into an exceptional, modern, browser-based multiplayer cricket game. It should capture the authenticity, skill, tactics and unpredictability of real cricket, and run on ordinary home and office computers without a dedicated graphics card.

**Authentic Cricket. Modern Graphics. Intelligent Simulation. Accessible Hardware. Global Multiplayer.**

Guiding order of priorities (Directive §15): research before architecture; evidence before commitment; gameplay quality before graphical extravagance; accessibility without compromising ambition.

## 2. Objectives

1. Cricket outcomes **emerge from simulated physics, player skill, player attributes, conditions and the Laws**, never from predetermined results.
2. Smooth play in a browser on an **Intel N150-class** machine with no installation.
3. **Fair real-time online play**: neither network latency nor hardware decides matches.
4. An **original IP** free of licensing dependencies.
5. A **modular, tested, maintainable** codebase for a long lifecycle.
6. Easy to learn, difficult to master; a distinctive game, not a copy of an existing one.

## 3. Scope — first release (MVP, G13)

### In scope
- Desktop/laptop/mini-PC browsers: Chrome, Edge, Firefox, Safari (latest two majors).
- Keyboard + mouse (primary); gamepad optional.
- Single-player match against AI, plus 1v1 real-time online.
- One limited-overs format (T20 or shorter; chosen at G9).
- Original teams, players, venues and branding.

### Out of scope for the first release (not precluded)
- Mobile and touch browsers (D-001).
- Native apps.
- Multi-day formats in gameplay (still researched in G0).
- Licensed players, teams or competitions.
- Real-money features.

## 4. Requirements

All requirements now live in the **Requirements Register** (REQ-001 onward), with status, source and verification gate. The charter's former N1–N14 list is superseded by that register.

## 5. Test hardware

### 5.1 RH-1 — Minimum reference hardware (Directive §2, D-003)

| Component | Specification | Source |
|---|---|---|
| CPU | Intel Processor N150: 4 cores / 4 threads, up to 3.6 GHz | SRC-005 |
| GPU | Integrated Intel UHD Graphics, 24 EU, up to 1.0 GHz | SRC-005, SRC-006 |
| Memory | 8 GB, **single channel** (the N150 supports only one memory channel) | SRC-005 |
| Display | 1920×1080 (see Q-001 on render resolution) | Proposed |
| Browser | Current stable Chrome or Edge on Windows 11 | Proposed |
| Network | 10 Mbps down; 150–250 ms RTT to the game server | Proposed |
| Target | Stable 60 fps (Provisional, REQ-004) | Directive §2 |

Performance targets must be validated on a **physical** RH-1 device, never on estimates or faster machines (REQ-013).

### 5.2 DTM-1 — Development test machine (D-002)

| Component | Recorded value (`chrome://gpu`, 2026-11-30) |
|---|---|
| Make | HP laptop |
| GPU | AMD Radeon integrated (Ryzen 5000-series, Vega-class); no discrete GPU |
| CPU | 8 cores / 16 threads |
| RAM | 16 GB |
| Display | 1920×1080, 60 Hz |
| Graphics APIs | WebGL2 (ANGLE/D3D11) and WebGPU (D3D12) both available |

DTM-1 may be used for development, debugging, exploratory benchmarking, profiling and optimisation. It is several times faster than RH-1, so its results are **never** acceptance evidence. Formal minimum-hardware acceptance is demonstrated on the physical RH-1 (REQ-013, GOV-005).

### 5.3 Test device plan (D-009)

1. Acquire a physical N150 device before G3 starts. A GMKtec NucBox G3 Plus in its 8 GB configuration matches RH-1 (SRC-007).
2. From G3, every gate's performance evidence is measured on RH-1, including 30-minute sustained runs for thermal throttling (RISK-005).
3. If RH-1 results make REQ-004 unachievable with acceptable visuals, the trade-off goes to the Founder with measurements, not estimates.

## 6. Architectural principles (binding, technology-neutral)

1. **Deterministic, fixed-step simulation core.** The same inputs and seed give identical results on every machine, independent of frame rate (REQ-032 to REQ-034).
2. **Separation of concerns.** Investigate separating physics, rules and adjudication, match state, human interaction, AI, rendering and animation, audio, multiplayer synchronisation, and statistics and persistence (REQ-040). Rendering never changes outcomes.
3. **Server authority with local responsiveness.** A delivery is fully determined at release, so its parameters can be sent ahead and played locally by the batter. The server re-simulates every delivery to verify the result. Fielding is the highest networking risk and is spiked early.
4. **Layered Laws engine.** Fundamental MCC Laws, competition playing conditions and game-specific variations are separate layers (REQ-022).
5. **Data-driven cricket knowledge.** Constants, attributes and law parameters live in versioned, sourced data files.
6. **Evidence before commitment.** No engine, framework or major library without a decision record backed by experiments (REQ-046).
7. **Mobile is not blocked** (D-001).

## 7. Development gates

The gate sequence is G0–G15 as listed in Directive §11. Proposed amendments (D-007, awaiting reconfirmation via Q-005):
- G2 includes a determinism and networking spike.
- Founder playtests at G5, G6, G7 and G8, in addition to G12.
- RH-1 measurement is an exit criterion from G3 onward.
- G0 has a **maximum** planning allocation, not a mandatory duration (G0 plan; GOV-007).

## 8. Roles

| Role | Responsibility | Decision rights |
|---|---|---|
| Sagar Joshi — Founder, Owner & Product Director | Product vision, strategic direction, intellectual property, commercial decisions, major architectural commitments, product acceptance | Final authority |
| Claude — Lead Engineer, Principal Architect, Technical Researcher & Development Orchestrator | Research, architecture, engineering, testing, optimisation, documentation; challenges assumptions; escalates material decisions | Proposes with evidence |
| ChatGPT — Independent Research, Architecture & Quality Advisor | Independent research, technical advice, architectural evaluation, critical assessment, quality assurance; reads the repository directly | Advisory; findings recorded against REQ/D/CMKB IDs (D-016) |
| Codex — Supplementary Engineering Reviewer | Automated review when available | Advisory; never a prerequisite, and a failed run is never evidence of verification (D-016) |

## 9. Governance

Governed by **CM-012 Development Governance Framework**: document precedence, knowledge categories K1–K6, evidence labels, ID conventions, gate process, reporting format and copyright rules.

## 10. Risks and decisions

See the **Risk Register** (RISK-001 onward) and the **Decision Log** (D-001 onward). The top risk is RISK-001: stable 60 fps with modern graphics on N150.

## 11. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Sagar Joshi — Founder, Owner & Product Director | | ☐ Approve ☐ Approve with changes ☐ Reject | |
