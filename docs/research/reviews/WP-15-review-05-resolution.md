# WP-15 — Review 05 resolution (FMT-001–FMT-010)

| Field | Value |
|---|---|
| Review | Independent review 05 (ChatGPT), findings FMT-001–010 on PR #5 |
| Method | Each finding was checked against the extracted ICC text (SRC-032 ODI, SRC-034 T20I, SRC-035 addendums, SRC-033 Test) and, where the bilateral conditions are silent, against a public event-level document (SRC-036). Verification **V1** (Lead Engineer check against primary text). Risk class R1 → independent re-review of every item required (V2) |
| Outcome | 9 accepted (FMT-001 and FMT-004 each exposed a **real error** in v0.1); FMT-003 accepted with a refined conclusion |
| Canonical home | CMKB-12 v0.2 — this record only lists dispositions |

| ID | Finding | Evidence | Disposition | Change |
|---|---|---|---|---|
| FMT-001 | Quotas: individual max vs number of bowlers allowed the extra over | 13.9.3 (ODI) / 13.9.2 (T20I): the extra over is allowed only "as necessary to make up the balance" | **Accepted — v0.1 was wrong.** ⌈N/5⌉ for every bowler overstated the allowance. Correct: q = ⌊N/5⌋; only N mod 5 bowlers may bowl q + 1 | Matrix row; §6–7; VS-X-001 corrected; VS-X-013 added |
| FMT-002 | Minimum overs vs earlier results | 13.7.2.2.3 ("subject to a result not being achieved earlier"); 16.1.2 | **Accepted** | Matrix row; VS-X-010 added; VS-X-008 tightened |
| FMT-003 | ODI 20 overs vs Appendix G 5 overs: context before "contradiction" | App. G applies only to scheduled reserve days (13.6); ODI App. G body is word-for-word the T20I App. G minus its 20-over examples | **Accepted, refined.** Scope-limited, probably editorial carry-over, not a general contradiction. SA-F-01 retained (main-body 20 overs prevail) | §4.3 rewritten |
| FMT-004 | Super Over eligibility and exceptional circumstances | App. F paras 8, 9, 22, 23, 25, 26 | **Accepted — v0.1 was wrong** on eligibility: batters are barred from **all** later Super Overs, bowlers only from the **next**. Para 26 limit added; 16.3.1.1 cross-reference slip (cites para 25) noted | §4.1; §9; VS-X-011 |
| FMT-005 | Tie-breaks are competition-specific | 16.10.1 is a default for ICC-approved leagues; T20 WC 2026 uses wins → **NRR → head-to-head** → rankings (SRC-036 16.10.4), versus the default wins → **head-to-head → NRR** | **Accepted** — events genuinely differ | Matrix rows relabelled COMP default |
| FMT-006 | Super Over excluded from NRR | Bilateral 16.10.2 is **silent**; SRC-036 16.10.7 states the exclusion explicitly | **Accepted as COMP**; adopted game-wide as **SA-F-02 (K4)** | §4.2 |
| FMT-007 | Read the T20I addendums | SRC-035 read in full | **Done.** Green-status variations; boundary ranges (men 65–90 yd, women 60–70 yd) feed CMKB-07 | §4.5 |
| FMT-008 | Complete free-hit restrictions | 21.18.1–5 | **Accepted.** Added: all No-ball modes; "even if called Wide" (no stumping or hit wicket); swaps of fielders also barred; change-of-striker and breach-correction exceptions; mode change; signal | Matrix row; VS-X-012 |
| FMT-009 | Official over clock vs gameplay pacing | 41.9.4 (also in Test) | **Accepted.** 41.9.4 details completed (start rule, exemptions, independence from 41.9.2–3). Game pacing is a separate K5 proposal | Matrix row; §11 |
| FMT-010 | Integer legal-delivery counts | NRR defined as "average runs per over" | **Accepted.** Canonical store = balls; notation is display only. Removes the need for an overs-notation source | §4.2; VS-X-007/008 |

**Lessons (process):** two R1 errors (FMT-001, FMT-004) survived the v0.1 self-check. Both were paraphrase compressions of plural/sequence conditions ("one additional over", "previous" vs "any previous"). For R1 regulatory text, the self-check now reads each quantifier ("any", "previous", "only", "necessary") against the source before paraphrasing.
