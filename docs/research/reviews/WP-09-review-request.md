# WP-09 part 1 — independent review request

| Field | Value |
|---|---|
| Reviewer | ChatGPT (independent advisor). Codex is optional; its usage-limit failures on this PR are **not** reviews |
| Scope | `docs/cmkb/CMKB-07-venues-conditions.md`, `experiments/*/EXP-002-*/`, new source-registry rows |
| Method (CM-012 §3b) | **R1 items: check every one.** R2 items: sample n = min(N, max(10, ⌈0.2N⌉)) and report it as sampled |

## Please check
1. **R1:** every value that decides a Law or playing-condition outcome (boundary limits, stump and wicket geometry references) against the cited primary text.
2. **R2 sample:** each sampled V1 statement against its source. Flag any claim stronger than the source supports.
3. Sources labelled **V0** (abstract or summary only): confirm the label is honest, and say whether the claim needs the full text.
4. **Experiment:** rerun `python3 -I <script>` and confirm `result.txt` reproduces. Challenge the method (assumptions, synthetic inputs, what the conclusions overreach).
5. **Gameplay First:** is any proposed model more complex than the gameplay benefit justifies, or simpler than authenticity needs?
6. **No selection creep:** nothing selects an engine, framework, language or final model in G0.

Findings: please use IDs (e.g. PHY-nnn / VEN-nnn), each with the evidence. Each finding will be verified against primary sources before any change is made.
