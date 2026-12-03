# Risk Register

| Field | Value |
|---|---|
| Status | DRAFT v0.1 |
| Maintainer | Claude (Lead Engineer) |
| Updated | 2026-11-30 |

Likelihood (L) and impact (I): H / M / L.

| ID | Risk | L | I | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|
| RISK-001 | Stable 60 fps with "modern graphics" is not achievable on the N150. Independent reviewers describe its 24-EU graphics plus single-channel memory as suited only to old games at low resolution (SRC-006). | H | H | Physical N150 device before G3; art direction designed around the budget; dynamic resolution (REQ-005); G4 compares 2D / 2.5D / stylised 3D on N150 | Claude | Open |
| RISK-002 | Development machine (DTM-1) is far faster than the target, hiding performance debt | H | H | Physical N150 test device (RH-1) as the measured baseline from G3; DTM-1 used for development only | Founder / Claude | Open |
| RISK-003 | Cross-browser floating-point non-determinism breaks fairness and server verification | M | H | G2 determinism spike; fixed-point or controlled-math fallback | Claude | Open |
| RISK-004 | Fielding synchronisation under latency produces unfair or janky multiplayer | M | H | G2 latency model; server-authoritative fielding; early networking spike | Claude | Open |
| RISK-005 | Sustained performance drops from thermal throttling on fanless or small N150 devices | M | M | Measure 30-minute sustained runs, not short benchmarks (REQ-012) | Claude | Open |
| RISK-006 | MCC Laws (2026) and current ICC playing conditions diverge, creating ambiguity in the rules engine | H | M | Versioned law sets with playing-condition overlays (REQ-022); document divergences in the Laws Register | Claude | Open |
| RISK-007 | Physics reference data is scarce (ball-tracking data is not public) | H | M | Peer-reviewed literature; plausibility ranges; DISPUTED labelling; expert review | Claude | Open |
| RISK-008 | AI-produced research contains fabricated or misremembered facts | M | H | Every fact cited to a registered source; ChatGPT cross-review; no uncited VERIFIED items | Claude / ChatGPT | Open |
| RISK-009 | G0 scope (12 domains × 15 sections) causes long delay before any experiment | H | M | Depth tiers (G0 plan §3); time-box (Q-004); simulation-critical domains first | Founder / Claude | Open |
| RISK-010 | IP / licensing exposure (Laws text, real players, competitions, branding) | M | H | REQ-045; paraphrase-only policy; naming review at each gate | Claude | Open |
| RISK-011 | Integrated-GPU performance conflicts with "modern graphics" expectations | H | M | Founder agrees visual targets with reference images at G4 | Founder | Open |
| RISK-012 | Documents live only in the Claude Project until a repository exists | L | M | Repository adopted as single source of truth (D-004) | Founder / Claude | Closed 2026-11-30 |
| RISK-014 | Review features imitate proprietary ball-tracking or replay products (names, look, presentation) | M | H | REQ-065; original visual language; naming review at each gate | Claude | Open |
| RISK-015 | Human-like umpiring is perceived as unfair or arbitrary, undermining competitive integrity | M | H | REQ-062/063; transparent, configurable modes; deterministic mode for ranked play (to be researched in WP-14) | Claude / Founder | Open |
| RISK-016 | Documentation overhead slows meaningful progress | M | M | One canonical source per item; lean reports; parallel work packages (D-014); CM-000B §10 efficiency principle | Claude | Open |
| RISK-017 | Revised-target methods (DLS, VJD) are proprietary; commercial use without rights creates legal exposure | M | H | REQ-070; public-information research only (D-018); an independently developed alternative or deferral; Founder decision before G9 | Founder / Claude | Open |
| RISK-018 | Eight product-vision directives expand scope faster than core gameplay can be proven (analysis paralysis; contradicts CM-000M) | H | H | D-021: vision recorded in PV-001, design deferred past G0; G0 limited to prototype-enabling research; E/B/O/C/D classification | Claude / Founder | Open |
| RISK-019 | External facts relayed inside directives (e.g. 2027/2028 ICC event structures, July 2026 format changes) are treated as verified without primary sources | M | M | Treated as unverified until checked against public ICC sources (PV-001 §4); verified when championship design starts | Claude | Open |
