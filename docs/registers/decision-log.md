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
| D-008 | 2026-11-30 | G0 covers all 12 CMKB domains with the full 15-section template, at graded depth (D3/D2/D1) by simulation impact. | Equal full depth for all domains; Tier A only | Proposed |
| D-009 | 2026-11-30 | Acquire a physical N150 test device before G3 starts (e.g. a GMKtec NucBox G3 Plus, 8 GB configuration). | Wait until G11; rely on DTM-1 calibration | Proposed |
| D-010 | 2026-11-30 | No physics or modelling approach (analytical, event-based or physics-based) is committed in G0. Options are recorded in Laws Register §8 and compared by experiment at G2/G3 against RH-1, determinism and adjudication accuracy. | Rigid-body wicket model (v0.1 proposal, withdrawn) | Proposed |
| D-011 | 2026-11-30 | Event-based adjudication (RN-001) is a candidate rules-engine approach, to be compared with the state-machine, snapshot and hybrid options in a G2 experiment. Not selected. | Select now; ignore | Proposed |

## Founder approvals

| ID | Date | Item approved | Recorded by |
|---|---|---|---|
| APR-001 | 2026-11-30 | D-001 (PC/laptop first) | Claude |
| APR-002 | 2026-11-30 | Foundational Directive v1.0 issued (incl. N150 minimum benchmark, 60 fps target) | Claude |
| APR-003 | 2026-11-30 | D-004 (repository as single source of truth; initial commit to `main`) | Claude |
