# CMKB-00 — Cricket Mania Knowledge Base: Index

| Field | Value |
|---|---|
| Status | Structure only (v0.1) |
| Maintainer | Claude (Lead Engineer) |
| Updated | 2026-11-30 |

The CMKB is the authoritative, source-traceable record of cricket knowledge for Cricket Mania. Every entry follows CM-012: knowledge category (K1–K6), evidence label, confidence for numbers, and SRC references.

## 1. Domains and status

| ID | Domain | File | Depth | WP | Status |
|---|---|---|---|---|---|
| CMKB-01 | Laws and Regulations | `docs/cmkb/CMKB-01-laws.md` + `docs/cmkb/laws-register.md` | D3/D2 | WP-02, WP-10 | Not started |
| CMKB-02 | Bowling | `docs/cmkb/CMKB-02-bowling.md` | D3 | WP-06 | Not started |
| CMKB-03 | Batting | `docs/cmkb/CMKB-03-batting.md` | D3 | WP-07 | Not started |
| CMKB-04 | Fielding | `docs/cmkb/CMKB-04-fielding.md` | D2 | WP-08 | Not started |
| CMKB-05 | Wicketkeeping | `docs/cmkb/CMKB-05-wicketkeeping.md` | D2 | WP-08 | Not started |
| CMKB-06 | Equipment | `docs/cmkb/CMKB-06-equipment.md` | D3 | WP-03 | Not started |
| CMKB-07 | Playing Environment | `docs/cmkb/CMKB-07-environment.md` | D3/D2 | WP-05, WP-09 | Not started |
| CMKB-08 | Cricket Physics | `docs/cmkb/CMKB-08-physics.md` | D3 | WP-04, WP-05 | Not started |
| CMKB-09 | Player Characteristics | `docs/cmkb/CMKB-09-players.md` | D2 | WP-11 | Not started |
| CMKB-10 | Strategy | `docs/cmkb/CMKB-10-strategy.md` | D2 | WP-11 | Not started |
| CMKB-11 | Umpiring and Officiating (D-013) | `docs/cmkb/CMKB-11-umpiring.md` | D3/D2 | WP-14 | Draft v0.1 (V1) |
| CMKB-13 | Decision Review System (D-013) | `docs/cmkb/CMKB-13-review-system.md` | D2 | WP-14 | Draft v0.1 (V1, ODI only) |
| CMKB-14 | Scoring, Statistics and Analytics (D-013) | `docs/cmkb/CMKB-14-scoring-statistics.md` | D2/D1 | WP-14, WP-15 | Structure + first findings |
| CMKB-12 | Formats and Competition Regulations | `docs/cmkb/CMKB-12-formats.md` | D2/D1 | WP-15 | Draft v0.1 (V1; ODI/T20I men's Oct 2026) |
| — | Terminology & Taxonomy | `docs/cmkb/terminology.md` | — | WP-12 | Not started |

## 2. Domain file template

```markdown
# CMKB-dd — <Domain>
| Status | Depth | Last updated | Sources |

## 1. Purpose and scope
## 2. Authoritative definitions
## 3. Classification and taxonomy
## 4. Verified real-world characteristics
## 5. Relevant laws and regulations          (LAW refs; paraphrased)
## 6. Scientific evidence
## 7. Mathematical relationships
## 8. Practical examples
## 9. Important exceptions
## 10. Potential simulation implications     (K4 · PROPOSAL)
## 11. Potential gameplay implications       (K5 · PROPOSAL)
## 12. Known uncertainties
## 13. Further research requirements
## 14. Source references                     (SRC IDs)
## 15. Validation and test scenarios
```

## 3. Entry format

Statements inside sections:

```markdown
- **CMKB-08-014** [K2 · VERIFIED] <statement> (SRC-0xx)
```

Parameter sheets (LLM-facing) use TOON:

```toon
params[n]{id,name,min,max,unit,category,evidence,confidence,source}:
  CMKB-06-001,ball_mass_size1,<min>,<max>,g,K3,VERIFIED,high,SRC-0xx
```

Values are filled only from registered sources. Placeholders stay `pending`.
