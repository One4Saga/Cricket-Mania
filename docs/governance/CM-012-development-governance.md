# CM-012 — Development Governance Framework

| Field | Value |
|---|---|
| Status | DRAFT v0.1 — awaiting Founder approval |
| Author | Claude (Lead Engineer) |
| Governs | All Cricket Mania research, design and engineering work |
| Created | 2026-11-30 |

---

## 1. Document hierarchy and precedence

When documents conflict, the higher one wins until the conflict is resolved and recorded in the Decision Log.

| Rank | Document | Role |
|---|---|---|
| 1 | Founder decisions recorded in the Decision Log | Final authority |
| 2 | CM-000A Foundational Directive v1.0, amended by CM-000B (Progression) and CM-000C (Umpiring) | Governing mandate; a later directive prevails where they differ |
| 3 | CM-001 Project Charter | Vision, scope, principles, test hardware |
| 4 | Registers (Requirements, Risk, Decision, Source) | Single source of truth for their subject |
| 5 | CM-002 to CM-015 and the CMKB | Specifications and knowledge |
| 6 | CM-000 Project Framework | Historical; superseded where later documents differ |

## 2. Knowledge categories (Directive §4)

Every CMKB entry and design statement is tagged with exactly one category. Categories are never mixed in one statement.

| Code | Category | Example |
|---|---|---|
| K1 | Real-world cricket knowledge | "Off-spinners usually bowl over the wicket to right-handers." |
| K2 | Scientific / physical model | "Conventional swing depends on an asymmetric boundary layer." |
| K3 | Official law or playing condition | "Law 21: a no ball is called when…" (paraphrased) |
| K4 | Proposed digital simulation model | "Swing force modelled as a lateral force curve against speed." |
| K5 | Proposed gameplay abstraction | "Shot timing is shown as a release window." |
| K6 | Technical implementation decision | "Simulation runs at a fixed 240 Hz step." |

K1–K3 describe the world. K4–K6 are our proposals and always need a decision record before they become binding.

## 3. Evidence labels (Directive §6, §10)

| Label | Meaning | Minimum support |
|---|---|---|
| VERIFIED | Established fact | Authoritative source in the Source Registry (law text, peer-reviewed paper, official specification) |
| OBSERVED | Empirical observation or measurement | Recorded data, method and conditions; repeatable |
| HYPOTHESIS | Scientific explanation not settled in the literature | Cited source(s) stating it as a hypothesis |
| ASSUMPTION | Modelling or working assumption we chose | Rationale + planned validation |
| PROPOSAL | Engineering or design proposal | Decision record when adopted |
| DISPUTED | Authoritative sources disagree | All positions cited; disagreement documented |

**Confidence** (for numeric parameters): `high` (regulation or peer-reviewed measurement) · `medium` (multiple consistent secondary sources) · `low` (single secondary source or expert estimate) · `pending` (not yet researched).

**Conventional cricket beliefs** (e.g. "cloud cover helps swing") are recorded as K1 + HYPOTHESIS or DISPUTED until scientific evidence supports or rejects them.

## 4. Identifier conventions

| Prefix | Item | Lives in |
|---|---|---|
| REQ-nnn | Requirement | Requirements Register |
| RISK-nnn | Risk | Risk Register |
| D-nnn | Decision | Decision Log |
| SRC-nnn | Source | Source Registry |
| Q-nnn | Open question | Requirements Register §Open questions |
| CMKB-dd-nnn | Knowledge item (domain dd) | CMKB domain file |
| LAW-nn.n | Law register entry | Laws & Playing Conditions Register |
| EXP-nnn | Research experiment | `experiments/` + Decision Log reference |
| TD-nnn | Technical debt item | Technical Debt Register (from G3) |
| APR-nnn | Founder approval | Decision Log |

IDs are never reused. Withdrawn items keep their ID with status `Withdrawn`.

## 5. Requirement statuses

`Confirmed` (Founder-approved) · `Provisional` (Founder-stated, to be validated by evidence) · `Proposed` (Lead Engineer recommendation awaiting approval) · `Rejected` · `Withdrawn`.

## 6. Gate process

Each gate closes only when:

1. Acceptance criteria are written and approved **before** work starts.
2. An evidence pack exists (measurements, test results, recordings, citations).
3. Claude self-assesses each criterion as met / partially met / not met, with no rounding up.
4. ChatGPT gives an independent review (optional G0–G2; required from G3).
5. The Founder approves in writing, recorded as APR-nnn in the Decision Log.

Gates are never silently bypassed. Work on a later gate may start early only as a labelled research experiment (EXP-nnn).

## 7. Research experiments

- Live in `experiments/<area>/EXP-nnn-<slug>/` with a README stating the question, method, result and conclusion.
- Are never imported by production code.
- May be thrown away; their conclusions are recorded in the Decision Log or CMKB.

## 8. Work-package reporting (Directive §14)

Every meaningful work package ends with a report containing:

```toon
report{completed,verified,sources,findings,assumptions,open_questions,risks,files,recommendations,founder_decisions}
```

Rules: never exaggerate progress; never claim a test ran when it did not; never call research comprehensive when gaps remain.

## 9. Sources and copyright

- No fabricated sources, quotations, findings, laws or measurements.
- Every source is entered in the Source Registry with title, publisher, URL, publication date, version and access date.
- The Laws of Cricket are copyright MCC: paraphrase and cite by Law number; never reproduce Law text beyond a short phrase.
- Copyrighted papers are summarised, not reproduced.

## 10. Data formats

| Use | Format |
|---|---|
| Human-facing documents and registers | Markdown |
| LLM-facing structured context, parameter sheets, agent hand-offs | TOON |
| Canonical machine data used by code and tests (from G3) | JSON with a schema |
| APIs, network messages, storage | JSON (or binary where measured to be necessary) |

## 11. Document storage and versioning

- The repository `One4Saga/Cricket-Mania` (`docs/`) is the single source of truth (D-004).
- The Cricket Mania Claude Project holds a read-only mirror, refreshed at the end of each work package.
- Each work package is delivered on a branch (`wp-nn-<slug>`) and merged through a pull request after Founder approval.
- Draft versions are v0.x; Founder-approved versions are v1.0+.
- Each document records its own change history at the top.

## 11a. Parallel work and dependencies (D-014)

- Independent work packages may run in parallel, each on its own focused branch and pull request.
- Dependencies are tracked in the G0 Research Plan §5 (DEP-nnn).
- A conclusion that relies on findings below V2 is marked **provisional** and is not presented as final.
- Efficiency: one canonical source per requirement, decision or fact; other documents refer to it.

## 12. Roles in governance

| Role | Governance duties |
|---|---|
| Founder | Approves requirements, decisions and gates; final authority |
| Claude (Lead Engineer & Development Orchestrator) | Maintains all registers and the CMKB; proposes decisions with evidence; escalates material decisions |
| ChatGPT (Independent Research, Architecture and Quality Reviewer) | Independent review with direct repository access; findings logged against the relevant REQ/D/CMKB IDs (D-012) |
| Codex (supplementary automated code reviewer) | Automated pull-request review when available. Not a prerequisite. A failed or unavailable run is never evidence of correctness (D-012) |
