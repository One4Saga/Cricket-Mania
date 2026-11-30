# Cricket Mania
## G0 — WP-02 Part 1
### Independent Review and Remediation Directive

The Founder has commissioned an independent review of PR #1, Laws Register v0.1.

The review has identified a useful foundational structure, but several substantive inaccuracies, omissions and premature implementation assumptions require attention before merge approval.

**Current review status: CHANGES REQUIRED.**

You remain the Lead Engineer and Development Orchestrator. Independently validate the findings below against the authoritative MCC Laws of Cricket, 2017 Code, 4th Edition (2026).

Do not blindly accept the review findings. Where you disagree, provide authoritative evidence, clause references and a reasoned explanation.

## 1. Required Remediation

### F-001 — Law 19.8.1: Overthrow Scoring

Account for the run in progress when the batters have crossed at the instant of the throw or applicable wilful act.

Ensure applicable penalty runs are also accounted for.

Develop scenarios covering completed runs, crossing status, boundary allowances and score attribution.

### F-002 — Law 19.5.2: Boundary Fielding

The proposed airborne excursion counter is insufficient.

Investigate all relevant boundary-contact conditions, including first contact, subsequent airborne contact, landing location and continuing obligations until the ball becomes dead.

Cover catches, relay catches and boundary-saving fielding actions.

### F-003 — Laws 21.11 and 21.12: Clause References

Correct the erroneous association of no-ball revocation with Law 21.12.

Systematically verify all clause references throughout the register against SRC-008.

### F-004 — Law 21.9: Fielder Interception

Distinguish ordinary interception, wicketkeeper-specific circumstances and deliberate obstruction.

Resolve the interaction with Laws 27.3 and 41.4.

Reconcile SRC-002 with SRC-008, prioritising the authoritative law text.

### F-005 — Law 21.7.2: Pitch Boundary

Extend delivery-legality coverage beyond the initial landing position.

Account for subsequent bounces, partial contact outside the permitted surface and the applicable conditions preceding striker contact.

### F-006 — Law 23.2.2: Leg-Bye Attribution

Correct the distinction between inadvertent subsequent contact and deliberate secondary strikes.

Ensure attribution and disallowed-run scenarios accurately follow the applicable laws.

Review Law 23.3 exceptions, including applicable no-ball and penalty outcomes.

### F-007 — Law 33.3: Catch Completion

Explicitly distinguish control of the ball from control of the fielder's movement.

Develop scenarios for conventional catches, diving catches, relay catches and boundary catches.

Review the relevant Appendix A definitions.

### F-008 — Law 30.1.2: Batter Grounding

Refine the proposed grounding-latch concept.

The protection must not become an unconditional persistent safe state.

Define activation, retention, reset and intentional departure conditions.

Keep these simulation concepts classified as provisional until validated.

### F-009 — Premature Physics Commitments

Do not commit to rigid-body simulation or other specific physics implementation approaches during G0.

Record alternative analytical, event-based and physics-based approaches for later comparative experimentation.

Maintain the integrated-graphics hardware constraint throughout these considerations.

### F-010 — Validation Scenario Structure

Establish a consistent scenario template containing:

- Unique scenario identifier.
- Applicable law and clause.
- Applicable law edition.
- Playing-condition dependencies.
- Preconditions.
- Physical events and event ordering.
- Expected adjudication.
- Expected scoring attribution.
- Expected dismissal outcome.
- Expected match-state changes.
- Source references.
- Verification status.
- Known uncertainties.

These scenarios are research-stage specifications, not executable production tests.

## 2. Additional Review Requirements

Conduct a systematic self-audit of the entire Laws Register v0.1.

Investigate whether similar omissions or inaccuracies exist elsewhere.

Pay particular attention to:

- Simultaneous infringements.
- No-ball and wide precedence.
- Dead-ball timing.
- Dismissal precedence.
- Penalty exceptions.
- Batter crossing and grounding.
- Score attribution.
- Wicketkeeper-specific rules.
- Definitions contained in the appendices.
- Interactions between multiple Laws.

Do not treat an isolated law paraphrase as sufficient when its correct application depends on another law.

## 3. Evidence Classification

Reconsider the term VERIFIED-pending.

A statement should not be represented as independently verified when its independent review remains outstanding.

Distinguish:

- Primary-source extraction.
- Internal verification.
- Independent verification.
- Founder approval.

Preserve the distinction between cricket facts, laws, scientific models, simulation proposals and gameplay abstractions.

## 4. Architecture Considerations

Research whether future rules-engine requirements would benefit from an event-based adjudication model.

A single cricket delivery may produce multiple physical and legal events.

Investigate concepts such as:

- Ordered physical events.
- Delivery legality.
- Ball lifecycle.
- Dismissal precedence.
- Scoring attribution.
- Batter positioning.
- Penalty application.
- Match-state transitions.

Do not select a final architecture during this work package.

## 5. Delivery Requirements

Apply the corrections within the existing PR #1 branch.

Preserve existing valid work.

Update the Laws Register, source registry, knowledge base index, relevant registers and changelog as appropriate.

Maintain traceability between each finding and its resolution.

## 6. Required Response

For each finding, report:

- Accepted, partially accepted or disputed.
- Authoritative supporting evidence.
- Corrected interpretation.
- Files and sections modified.
- Additional validation scenarios.
- Remaining uncertainties.
- Whether further independent review is required.

Also identify any additional defects discovered during your self-audit.

Do not merge PR #1.

Submit the revised deliverable for independent review and subsequent Founder approval.

Continue exercising independent engineering judgement, intellectual honesty and disciplined research practices.

**Research before architecture. Evidence before commitment. Authenticity without unnecessary complexity.**