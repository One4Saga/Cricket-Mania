# G0 Research Plan — Cricket Knowledge & Foundational Research

| Field | Value |
|---|---|
| Gate | G0 |
| Status | DRAFT v0.2 — awaiting Founder approval |
| Author | Claude (Lead Engineer) |
| Governing mandate | CM-000A Directive v1.0 §4–§6, §12–§13 |
| Proposed time-box | 4 weeks from Founder approval (Q-004) |

**Change history**
- v0.1: tiered plan with 8 Tier A areas.
- v0.2 (2026-11-30): re-based on the Directive's 12 CMKB domains and 15-section template. Graded depth replaces the tiers (D-008). Work packages and acceptance criteria added.

---

## 1. Purpose

G0 builds an authoritative, source-traceable Cricket Mania Knowledge Base (CMKB), plus the governance documents the Directive requires. It understands cricket **independently of existing cricket games** (Directive §4). It separates real-world knowledge, science, Laws, simulation models, gameplay abstractions and implementation decisions (categories K1–K6, CM-012 §2).

No production gameplay code is written in G0. Small research experiments (EXP-nnn) are allowed and labelled.

## 2. Domain template (all 12 domains)

Every CMKB domain file contains the Directive §12 sections:

1. Purpose and scope
2. Authoritative definitions
3. Classification and taxonomy
4. Verified real-world characteristics
5. Relevant laws and regulations
6. Scientific evidence
7. Mathematical relationships (where established)
8. Practical examples
9. Important exceptions
10. Potential simulation implications (K4, labelled PROPOSAL)
11. Potential gameplay implications (K5, labelled PROPOSAL)
12. Known uncertainties
13. Further research requirements
14. Source references (SRC IDs)
15. Validation and test scenarios

## 3. Depth grading (D-008)

All 12 domains receive every section. Depth is graded by how strongly the domain shapes the simulation and the earliest gate that depends on it. Sections at D1 may be brief, but must list their gaps explicitly in the Gap Analysis.

| Depth | Meaning |
|---|---|
| D3 | Full depth: quantitative parameters with ranges and confidence; test scenarios ready for G3/G5/G6 |
| D2 | Standard: complete taxonomy, key parameters, Laws references |
| D1 | Baseline: definitions, taxonomy and an explicit list of deferred research |

| Domain | Subject | Depth | Earliest dependent gate |
|---|---|---|---|
| CMKB-01 | Laws and Regulations | D3 for delivery legality, dismissals, scoring, dead ball; D2 for the rest | G5/G8 |
| CMKB-02 | Bowling | D3 | G3/G5 |
| CMKB-03 | Batting | D3 | G6 |
| CMKB-04 | Fielding | D2 | G7 |
| CMKB-05 | Wicketkeeping | D2 | G7 |
| CMKB-06 | Equipment | D3 for ball, bat, stumps and pitch dimensions | G3 |
| CMKB-07 | Playing Environment | D3 for pitch surfaces; D2 for weather, outfield, altitude | G3 |
| CMKB-08 | Cricket Physics | D3 | G3 |
| CMKB-09 | Player Characteristics | D2 | G5/G6 |
| CMKB-10 | Strategy | D2 | G9 |
| CMKB-11 | Umpiring and Statistics | D2 for adjudication procedures; D1 for statistics and DRS | G8/G9 |
| CMKB-12 | Formats | D2 for limited-overs; D1 for Test and custom formats | G9 |

## 4. Work packages

Each work package ends with a CM-012 §8 report. Order is by dependency, not domain number.

| WP | Content | Output | Est. |
|---|---|---|---|
| WP-01 | Governance foundation: charter, governance framework, registers, CMKB structure, this plan | Done in draft 2026-11-30 | — |
| WP-02 | Laws I: read the 2026 edition and its change list; Laws Register skeleton (all 42 Laws); full entries for delivery legality, dismissals, scoring, dead ball | Laws & Playing Conditions Register v0.1; CMKB-01 part 1 | 3 days |
| WP-03 | Equipment: ball, bat, stumps, bails, creases, pitch dimensions; legal limits vs typical values | CMKB-06 | 2 days |
| WP-04 | Physics I (flight): gravity, drag, conventional/reverse swing, Magnus, spin axis, drift and dip | CMKB-08 part 1; Physics Research Report draft | 4 days |
| WP-05 | Physics II (contact): pitch bounce, friction, restitution, skid, turn, seam movement; bat–ball collision; rolling; stump collisions | CMKB-08 part 2; CMKB-07 pitch sections | 4 days |
| WP-06 | Bowling taxonomy and parameters (attributes → technique → physical delivery → ball behaviour) | CMKB-02 | 2 days |
| WP-07 | Batting taxonomy and parameters (intent → mechanics → execution quality → physical outcome); timing and reaction-time science | CMKB-03 | 3 days |
| WP-08 | Fielding, wicketkeeping, running between wickets | CMKB-04, CMKB-05 | 2 days |
| WP-09 | Environment and conditions: weather, altitude, dew, outfield; evidence vs conventional belief | CMKB-07 remainder | 1 day |
| WP-10 | Laws II: remaining Laws; Spirit of Cricket; ICC playing conditions per format; MCC/ICC divergences | Laws Register v0.2; CMKB-01 complete | 2 days |
| WP-11 | Players, strategy, umpiring/statistics, formats | CMKB-09 to CMKB-12 | 3 days |
| WP-12 | Terminology and taxonomy consolidation (glossary across all domains) | Terminology & Taxonomy | 1 day |
| WP-13 | Gap analysis, risk update, recommendations, G0 summary, evidence pack | Gap Analysis; G0 Summary; Recommendations | 2 days |

Estimated total: about 29 working days of research effort. Elapsed time depends on review turnaround.

## 5. Candidate sources (not yet consulted)

These are leads to retrieve and verify. They are **not** citations until they are entered in the Source Registry.

- MCC Laws of Cricket, 2017 Code 4th Edition (2026), full text and the "changes explained" document.
- ICC playing conditions for Test, ODI and T20I (current editions).
- Peer-reviewed work on cricket ball aerodynamics, notably R. D. Mehta's papers on swing.
- Peer-reviewed studies of bat–ball impact, pitch behaviour and bounce, and fast-bowling biomechanics.
- Research on interceptive timing and visual reaction time in batting.
- National governing body coaching material (e.g. ECB, Cricket Australia).

## 6. G0 deliverables (Directive §13)

| Deliverable | Document | Status |
|---|---|---|
| Project Charter | `docs/governance/CM-001-project-charter.md` | Draft v0.3 |
| Development Governance Framework | `docs/governance/CM-012-development-governance.md` | Draft v0.1 |
| Project Requirements Register | `docs/registers/requirements-register.md` | Draft v0.1 |
| Initial Risk Register | `docs/registers/risk-register.md` | Draft v0.1 |
| Architecture Decision Log | `docs/registers/decision-log.md` | Living |
| Knowledge Source Registry | `docs/registers/source-registry.md` | Living |
| Cricket Mania Knowledge Base | `docs/cmkb/CMKB-00-index.md` + 12 domain files | Structure only |
| Laws & Playing Conditions Register | `docs/cmkb/laws-register.md` | WP-02 |
| Terminology & Taxonomy | `docs/cmkb/terminology.md` | WP-12 |
| Physics Research Report | `docs/research/physics-research-report.md` | WP-04/05 |
| Research Gap Analysis | `docs/research/gap-analysis.md` | WP-13 |
| Proposed G0 Acceptance Criteria | §7 below | Draft |
| G0 Research Summary | `docs/research/G0-summary.md` | WP-13 |
| Recommendations for subsequent research | `docs/research/recommendations.md` | WP-13 |

## 7. Proposed G0 acceptance criteria

G0 closes only when all of these are met (or a shortfall is explicitly accepted by the Founder):

1. All 12 CMKB domain files exist and contain all 15 template sections.
2. D3 sections: ≥ 90% of numeric parameters at medium confidence or better; every low or pending entry has a validation plan for G3.
3. Every VERIFIED statement cites a registered source. No uncited VERIFIED statements (spot-check by ChatGPT or the Founder on ≥ 20 random items).
4. The Laws Register covers all 42 Laws against the 2026 edition, with full entries for delivery legality, dismissals, scoring and dead ball, and documents known MCC/ICC divergences.
5. Conventional beliefs are labelled HYPOTHESIS or DISPUTED unless they are supported by evidence.
6. The Physics Research Report proposes candidate real-time approximations (labelled PROPOSAL) with their accuracy and cost trade-offs, and **selects no engine**.
7. A draft of the G3 physics acceptance criteria is derived from the parameter sheets.
8. The Gap Analysis lists every known gap, with its impact and the gate by which it must close.
9. Q-001 to Q-006 are answered or explicitly deferred by the Founder.
10. A physical RH-1 (N150) device is ordered or available (D-009).
11. Founder approval is recorded (APR-nnn).
