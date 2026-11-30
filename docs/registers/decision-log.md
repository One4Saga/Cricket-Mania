# Decision Log (Architecture & Project Decisions)

| Field | Value |
|---|---|
| Status | Living document |
| Maintainer | Claude (Lead Engineer) |
| Updated | 2026-11-30 |

Statuses: `Approved` · `Proposed` · `Superseded` · `Rejected`. Each decision records its alternatives.

| ID | Date | Decision | Alternatives considered | Status |
|---|---|---|---|---|
| D-001 | 2026-11-30 | First release targets PC/laptop browsers with keyboard + mouse. Mobile/touch deferred but must not be blocked architecturally. | Mobile in MVP; mobile-first | Approved (Founder) |
| D-002 | 2026-11-30 | Founder's laptop (DTM-1: HP, Ryzen 5000-series, AMD integrated graphics, 16 GB) is the **development** machine. It is not valid evidence for minimum-hardware performance. | Use DTM-1 with a calibration factor (original v0.2 proposal, superseded by D-003) | Proposed (revised) |
| D-003 | 2026-11-30 | Minimum reference hardware RH-1 is an Intel N150 system (24-EU integrated graphics, 8 GB RAM, single-channel memory). This replaces the UHD 620 reference in CM-001 v0.2. | Intel 8th-gen U-series with UHD 620 | Approved (Founder, via Directive §2) — values Provisional |
| D-004 | 2026-11-30 | The Git repository One4Saga/Cricket-Mania is the single source of truth from 2026-11-30. The Claude Project holds a read-only mirror, refreshed at the end of each work package. Work packages are delivered on branches with pull requests for Founder approval. | Keep documents in the Claude Project until G0 close (original proposal) | Approved (Founder) |
| D-005 | 2026-11-30 | Adopt knowledge categories K1–K6 and evidence labels from CM-012 §2–3 for all research. | Free-form notes | Proposed |
| D-006 | 2026-11-30 | Data formats: Markdown (human), TOON (LLM-facing), JSON + schema (canonical machine data from G3). | JSON everywhere | Proposed |
| D-007 | 2026-11-30 | Gate amendments: G2 includes a determinism and networking spike; Founder playtests at G5–G8; minimum-hardware measurement from G3; G0 time-boxed. | Original CM-000 sequence (as listed in Directive §11) | Proposed (see Q-005) |
| D-008 | 2026-11-30 (rev. 2026-11-30) | G0 covers all **14** CMKB domains (CMKB-01 to CMKB-14, incl. CMKB-13 and CMKB-14 per D-013) with the 15-section template at graded depth (D3/D2/D1) by simulation impact. Non-applicable sections are marked N/A with a reason (CM-012 §9a). | Equal full depth for all domains; Tier A only | Proposed (revised per GOV-003) |
| D-009 | 2026-11-30 | Acquire a physical N150 test device before G3 starts (e.g. a GMKtec NucBox G3 Plus, 8 GB configuration). | Wait until G11; rely on DTM-1 calibration | Proposed |
| D-012 | 2026-11-30 | Review roles: Founder = Product Owner and final authority; Claude = Lead Engineer & Development Orchestrator; **ChatGPT = Independent Research, Architecture and Quality Reviewer** (with direct read access to the repository); Codex = supplementary automated code reviewer. Codex availability is not a prerequisite for review. A failed or unavailable automated review is never evidence of verification. Resolves Q-006. | ChatGPT advisory only; Codex as primary reviewer | Approved (Founder, CM-000B §1) |
| D-013 | 2026-11-30 | CMKB restructure: CMKB-11 = Umpiring and Officiating; new CMKB-13 = Decision Review System; new CMKB-14 = Scoring, Statistics and Analytics. Existing IDs preserved. | Umpiring and statistics inside CMKB-11 | Approved (Founder, CM-000B §4, CM-000C) |
| D-014 | 2026-11-30 | Independent work packages may run in parallel on separate branches. Dependencies are tracked in the G0 plan §5. Conclusions that depend on unverified (< V2) findings are marked provisional. | Strictly sequential work packages | Approved (Founder, CM-000B §3, §7) |
| D-015 | 2026-11-30 (rev. 2026-11-30) | **Umpiring and adjudication principles:** <br>(1) Objectively measurable events are adjudicated deterministically **within validated numerical tolerances**. "Exact" adjudication is not claimed until tolerances, event ordering, collision accuracy, trajectory prediction and cross-client determinism have been investigated. <br>(2) Subjective decisions use transparent, documented, configurable criteria. <br>(3) Hidden umpire bias is prohibited. <br>(4) Artificial manipulation of difficulty or match outcomes is prohibited. <br>(5) Hardware performance confers no competitive advantage. <br>(6) Competitive match rules and umpiring configuration are fixed before the match begins. <br>(7) Final authoritative adjudication is identical for all participating clients. <br>(8) Human-like umpiring and umpire errors remain optional research directions. <br>(9) The review system (DRS) gets first-class research. <br>(10) Significant decisions are explainable and reproducible. <br>**Simulation ground truth is distinct from real-world physical truth;** the simulation is a model. No final algorithms are selected in G0. | Pure precision umpiring only; opaque probabilistic umpire errors | **Recommended (independent reviewer, 2026-11-30); awaiting Founder approval** |
| D-016 | 2026-11-30 | **Leadership structure** (Founder directive CM-000D): Sagar Joshi — Founder, Owner & Product Director (final authority over vision, strategy, IP, commercial decisions, major architectural commitments, product acceptance); Claude — Lead Engineer & Development Orchestrator (substantial engineering autonomy within the mandate); ChatGPT — Independent Research, Architecture & Quality Advisor; Codex — Supplementary Engineering Reviewer. Routine engineering and administrative decisions need no Founder intervention; escalation criteria in CM-012 §12a. **Supersedes the role names in D-012**; D-012's review rules remain. | D-012 role titles | **Approved (Founder, explicit — APR-006)** |
| D-017 | 2026-11-30 | **Expanded regulations research** (Founder directive CM-000E): a new work package, **WP-15 Exceptional match situations & competition regulations**, covering interruptions, revised targets (DLS, VJD, alternatives), Super Overs, tie-breaks, net run rate, points, powerplays, free hits, quotas, over rate and stop clock, substitutions, declarations and follow-ons, bad light, and ball replacement. It includes an IP and licensing investigation and the eight-layer separation as a research direction. Integrated into CMKB-01/10/11/12/14; no new domain. **Research scope only; no feature or MVP commitment.** | Fold into WP-10 and WP-14 | **Approved (Founder, explicit — APR-007)** |

## Founder approvals

| ID | Date | Item approved | Recorded by |
|---|---|---|---|
| APR-001 | 2026-11-30 | D-001 (PC/laptop first) | Claude |
| APR-002 | 2026-11-30 | Foundational Directive v1.0 issued (incl. N150 minimum benchmark, 60 fps target) | Claude |
| APR-004 | 2026-11-30 | CM-000B Progression Directive: D-012, D-013, D-014; WP-03 in parallel. Evidence: directive sent by the Founder in chat, 2026-11-30 20:01. **Provenance check (GOV-008):** the Founder is asked to confirm that CM-000B is endorsed as their own instruction | Claude |
| APR-007 | 2026-11-30 | **CM-000E** expanded regulations research directive (Sagar Joshi, chat 2026-11-30 20:47). Approves D-017 research scope only | Claude |
| APR-006 | 2026-11-30 | **CM-000D Founder leadership directive.** Explicit Founder instruction by Sagar Joshi (chat, 2026-11-30 20:44). Approves D-016 only; not a blanket approval of other decisions or PRs | Claude |
| APR-005 | 2026-11-30 | CM-000C Umpiring Directive: umpiring, DRS and scoring as first-class domains. Evidence: Founder's chat message, 2026-11-30 19:57 (written as the Founder's own instruction) | Claude |
| APR-003 | 2026-11-30 | D-004 (repository as single source of truth; initial commit to `main`) | Claude |
