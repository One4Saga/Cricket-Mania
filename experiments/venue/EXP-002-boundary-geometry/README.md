# EXP-002 — Boundary-geometry representations

| Field | Value |
|---|---|
| Gate | G0 research experiment (not production code; **no geometry model is selected in G0** — CM-000H §5) |
| Work package | WP-09 |
| Run | 2026-12-01, CPython 3, cloud dev container. **Not RH-1** — timings are indicative only |
| Reproduce | `python3 -I exp002.py` → `result.txt` |

## Question

How accurately, and at what cost, do circular, elliptical, radial-table and polygonal boundary representations reproduce an irregular ground? The test is the decision that matters in play: did the ball cross the rope?

## Method

- **The ground is synthetic and original** — no real venue. It is a squarish 160 × 140 m fence (superellipse, n = 3.5), typical of a multi-purpose stadium.
- **The rope** sits inside the fence by the ICC 3-yard run-off (2.74 m, SRC-032/034 19.1.4) plus a 6 m match-day pull-in. Ropes are often brought in on match days (SRC-045, OBSERVED).
- **The pitch in use** is offset 9 m from the centre of the square, representing one of several strips.
- **Reference:** the rope as a 4096-vertex polygon.
- **Representations tested:**
  - a circle (mean radius);
  - an ellipse fitted on the four straight and square distances;
  - a radial table r(θ) about the pitch centre with N = 8–64 samples, linearly interpolated;
  - a coarse polygon with N = 16–64 vertices.
- **Decision test:** 20 000 landing points within ±3 m of the rope.

## Result

| Representation | Max radial error | Boundary decisions agreeing (±3 m band) | Query cost (CPython) |
|---|---|---|---|
| Circle | 18.3 m | — | trivial |
| Ellipse (4 distances) | 17.7 m | **58.6 %** | trivial |
| Radial table N = 32 | 0.64 m | 97.2 % | — |
| **Radial table N = 64** | **0.17 m** | **99.3 %** | **0.4 µs** |
| Polygon N = 32 | 0.36 m | — | — |
| Polygon N = 64 | 0.09 m | — | 3.8 µs (point-in-polygon) |

Pitch offset: moving the strip 9 m sideways changed the two square distances from 61.3 / 61.3 m to **52.3 / 70.3 m**. On this synthetic ground that breaks the 65-yard (59.43 m) minimum on one side. This is exactly why ICC conditions measure from "the centre of the pitch to be used" (19.1.3), and why the boundary depends on the strip chosen for the match.

## Conclusions (provisional)

1. **Circles and ellipses are not adequate** for squarish or offset grounds: they get about 4 in 10 near-rope decisions wrong. They also erase exactly the asymmetry CM-000H asks for (e.g. a short straight boundary with long square ones).
2. **A radial table about the pitch in use (r(θ), N ≈ 64) or a polygon of about 64 vertices** reproduces the rope to well under 1 m. Both are cheap. The radial table is about 10× cheaper per query and maps directly onto "boundary distance by direction", which players and the broadcast graphics use. The polygon is the more natural authoring format.
3. **A candidate for G2 evaluation:** author the rope as a polygon. At match setup, derive a radial table about the chosen strip's centre. Use the table for queries, and the exact polygon only to settle near-ties. Both are cheap; this is a recommendation for evaluation, not a selection.
4. **Rope position is a match parameter, not a venue constant.** The venue profile holds the fence and the square. The match holds the strip and the rope pull-in, validated against the format's minimum and maximum (CMKB-12 §4.5).

## Limits

- One synthetic shape. G2 should repeat the test with several original venue archetypes (CMKB-07 §5).
- The ball's crossing must be tested along its path (segment vs rope), not only at the landing point. Law 19 boundary contact also includes fielders (CMKB-01, IA-01 SA-L-01–04).
