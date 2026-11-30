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
| 2 | CM-000A Foundational Directive v1.0, amended by CM-000B (Progression), CM-000C (Umpiring), CM-000D (Leadership), CM-000E (Regulations research) and CM-000F (Public research only) | Governing mandate; a later directive prevails where they differ |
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

### 3a. Verification levels (added 2026-11-30, review 01 §3)

The evidence label states **what kind of support** a statement has. The verification level states **how far that support has been checked**. Every K1–K3 statement carries both.

| Level | Meaning |
|---|---|
| V0 | Primary-source extraction: read or summarised from the source, not yet checked line by line |
| V1 | Internally verified: the Lead Engineer checked the statement and its clause or page reference against the primary source text |
| V2 | Independently verified: a second reviewer (ChatGPT or another qualified reviewer) checked it against the primary source |
| V3 | Founder approved |

Rules:
- Nothing is described as independently verified below V2.
- K3 Law statements are drafted from the primary Law text only, never from secondary summaries (RISK-013).
- A failed or unavailable automated review leaves the level unchanged and is never evidence of correctness.

### 3b. Risk-based independent verification (GOV-006, 2026-11-30)

Independent verification is proportionate to the consequence of an error.

| Risk class | Scope | Independent verification required |
|---|---|---|
| **R1 — Critical** | Laws and playing conditions; dismissal, umpiring and review (DRS) decisions; scoring and attribution; critical physical models and the parameters they use; competitive integrity; any requirement that materially affects the product | **Exhaustive V2:** every statement checked against the primary source |
| **R2 — Descriptive** | Background or descriptive knowledge not used directly as a rule, parameter or requirement (e.g. history, terminology, typical equipment ranges used only for context) | **Sampled V2:** a recorded random sample of size **n = min(N, max(10, ⌈0.20 × N⌉))**, where N is the number of eligible R2 statements (so sets of 10 or fewer are reviewed in full). Plus **targeted** checks on anything that later becomes a simulation parameter (it is then reclassified as R1) (GOV-009) |

Rules:
- Every factual statement still has supporting evidence (§3), whatever its class.
- A sampled review is recorded as **V2-sampled (n of N)** and is never presented as exhaustive.
- If a sample finds any material error, the whole set is reviewed exhaustively.
- Risk class may be assigned at **document, section, parameter or statement** level (GOV-010). A document containing **any** R1 content (a Law requirement or a simulation parameter) is never classified R2 as a whole. Mixed documents mark their R1 sections or items explicitly, and everything unmarked defaults to R1.
- When in doubt, use R1.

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
4. Independent review (ChatGPT) according to §3b, at **every** gate including G0–G2: exhaustive V2 for R1 content and sampled V2 for R2 content (GOV-001; supersedes the earlier "optional G0–G2" wording).
5. The Founder approves in writing, recorded as APR-nnn in the Decision Log.

Gates are never silently bypassed. Work on a later gate may start early only as a labelled research experiment (EXP-nnn).

## 6a. Approval provenance (GOV-008)

- A **Founder approval** (APR-nnn) is recorded only when the Founder explicitly approves a specific item, or issues an instruction in their own name.
- Recommendations from the independent reviewer (ChatGPT) or from Codex are recorded as **Recommended (reviewer)**, even when the Founder forwards them, until the Founder states approval.
- Where a forwarded directive mixes Founder instructions with reviewer recommendations, only the parts the Founder confirms are recorded as approved; the rest stay Proposed or Recommended.
- Every APR-nnn entry records its evidence: the message or document and its date.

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

- **Public sources only (D-018, CM-000F):** all research uses publicly accessible information. **No contact** with external authorities, rights holders, researchers or manufacturers, for any purpose.
- **Unresolved interpretations:** record the competing readings (K3 · OPEN) and assess their practical significance. Where needed, adopt a **simulation assumption** labelled K4 · ASSUMPTION with its rationale, kept distinct from official regulation. Defer non-essential features where the uncertainty creates material legal or technical risk.

- No fabricated sources, quotations, findings, laws or measurements.
- Every source is entered in the Source Registry with title, publisher, URL, publication date, version and access date.
- The Laws of Cricket are copyright MCC: paraphrase and cite by Law number; never reproduce Law text beyond a short phrase.
- Copyrighted papers are summarised, not reproduced.

## 9a. Templates and non-applicable sections (CM-000 directive, 2026-11-30 §9)

- A template section that does not apply is written as **"N/A — <reason>"** and left at that. No filler.
- One canonical source per fact: other documents link to it rather than copying it.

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
| ChatGPT (Independent Research, Architecture & Quality Advisor) | Independent review with direct repository access; findings logged against the relevant REQ/D/CMKB IDs (D-012) |
| Codex (Supplementary Engineering Reviewer) | Automated pull-request review when available. Not a prerequisite. A failed or unavailable run is never evidence of correctness (D-012) |

Leadership structure per the Founder directive of 30 November 2026 (CM-000D, D-016). The Founder is **Sagar Joshi — Founder, Owner & Product Director**.

## 12a. Decision rights and escalation (CM-000D)

| Decided by | Scope |
|---|---|
| **Founder** | Product vision, strategic direction, intellectual property, commercial decisions, major architectural commitments, product acceptance, gate approvals, merges to `main` |
| **Lead Engineer (Claude)**, recorded in the Decision Log, no Founder intervention needed | Routine engineering and administrative decisions within the approved mandate: research methods, document structure, branch and PR organisation, experiment design, technical choices that are reversible and do not commit the architecture |
| **Escalate to the Founder** | Anything that materially affects product direction, quality, security, competitive integrity, commercial interests or significant resource commitments |

- Claude and ChatGPT are expected to challenge assumptions, including the Founder's, when credible evidence supports a better approach.
- CM-000D confirms the leadership structure only. It is **not** blanket approval of outstanding decisions or pull requests (§6a still applies).

