# EXP-001 — Ball-flight model fidelity vs cost

| Field | Value |
|---|---|
| Gate | G0 research experiment (not production code; no engine or language selection) |
| Work package | WP-04 |
| Run | 2026-12-01, CPython 3, cloud dev container (Xeon 2.1 GHz). **Not RH-1** — timing is indicative only (REQ-013) |
| Reproduce | `python3 -I exp001.py` · `--sweep` · `--rk2` → `result.txt` |

## Question

For the release-to-bounce flight of a delivery:
1. How far does a **closed-form** model drift from a numerically integrated one?
2. How large a **fixed time step** can a deterministic integrator use?
3. Is flight computation a performance concern at all?

## Method

- **Force model** (K2, standard projectile aerodynamics):
  - gravity;
  - drag ½ρAC_D U², opposing the velocity;
  - swing ½ρAC_S U², horizontal and perpendicular to the velocity (SRC-011 definition);
  - spin "lift" ½ρAC_L U², vertical. This is a crude stand-in for Magnus dip, labelled ASSUMPTION.
- **Coefficients:**
  - C_D ∈ {0.40, 0.50}. **ASSUMPTION** — a generic sphere range in this Reynolds-number band. No cricket-specific primary value is registered yet (gap G-08-01).
  - C_S ∈ {−0.1, 0, 0.3}, from the conventional and reverse ranges in SRC-011.
  - C_L ∈ {0, 0.1}. ASSUMPTION.
- **Release conditions:** 70–155 km/h; elevation −7° to +3°; release height 2.0–2.3 m.
- **Altitude:** air density at sea level and at 1500 m.
- **Scope:** only deliveries that land 4–22 m from release are kept, giving 546 cases.
- **Models compared:**
  - (a) **Closed form:** exponential drag on the horizontal speed; vertical motion as a parabola; swing s = ρAC_S x²/(4m) (SRC-011 eq. 3.1–3.2).
  - (b) **Semi-implicit Euler**, first order.
  - (c) **Explicit midpoint (RK2)**, second order.
  - Both integrators interpolate the ground crossing inside the last step.
- **Reference:** Euler at 0.1 ms.

## Coordinate convention (review 10, PHY-003)

Position is the **ball centre**. Flat-ground contact occurs when z = R (36 mm). v0.1 used z = 0, which placed the bounce about R / tan(impact angle) — roughly 0.15 m at a 13° impact — too far down the pitch. Both the integrators and the closed form used the same convention, so the **comparative** conclusions were unaffected. Corrected and rerun on 2026-12-01; the table below is the rerun.

## Result (`result.txt`)

| Measure | Value |
|---|---|
| Closed form vs numeric, error in **pitching length** | up to **70 cm** (fast, full deliveries with high C_D) |
| Closed form, error in lateral position | up to 7.3 cm |
| Closed form, error in time to bounce | up to 20.7 ms |
| Speed lost between release and bounce (numeric) | up to **13.5 %** (slow lofted balls gain speed: −1.3 %) |
| Swing at 1500 m ÷ swing at sea level | 0.84–0.87, i.e. the air-density ratio, as SRC-011 predicts |
| Euler at 2 / 5 / 8.3 / 16.7 ms | 3 / 8 / 14 / 27 cm max position error at the bounce |
| **RK2 at 8.3 / 16.7 / 33.3 ms** | **0.13 / 0.11 / 0.76 cm** (the 16.7 ms value is within the reference's own error) |
| Cost per delivery | closed form ≈ 0.5 µs; Euler at 1 ms ≈ 180–320 µs (interpreted Python; varies by run) |

## What this does and does not show (review 10, PHY-004 and PHY-009)

**Numerical error → physical-model error → gameplay suitability** are three separate questions. This experiment measures only the **first**: how far the integrators converge on the *same* force model. "Sub-centimetre" means **numerical** agreement, not physical accuracy. The coefficients (C_D, C_L) are assumptions, and no real trajectory data was compared. The cost figures are interpreted Python on a cloud container. They are not browser, N150 or whole-frame evidence; those need separate measurements (physics, collisions, rendering, input latency, AI, replay, total frame time) on RH-1.

## Conclusions (provisional — C_D and C_L are assumptions)

1. **Use the closed form only for prediction, not for the authoritative trajectory.** A 71 cm length error is a different delivery: it can turn a good length into a full toss. The closed form stays useful for AI aiming, aim assists and inverse solving (release → target length), because it is cheap and analytic.
2. **A second-order fixed-step integrator at 60 Hz converges to within about a millimetre of the reference** (numerical, not physical, accuracy). First-order Euler at the same step is not good enough (27 cm). This links the simulation-step decision (REQ deterministic fixed step) to the choice of integrator. Recommend RK2 or better at ≤ 1/60 s for G2 evaluation.
3. **Flight cost is negligible.** A delivery is simulated about once every 30–40 s of play, and the whole flight takes about 80 integration steps. Even interpreted code needs well under 1 ms, so the server can afford to re-simulate every delivery (deterministic re-simulation, REQ server authority). Performance pressure lies elsewhere: rendering, animation and the fielding AI.
4. **Altitude and temperature matter, humidity does not.** Swing and drag both scale with air density, so a 1500 m venue swings about 15 % less and the ball loses less speed. Two environment inputs (pressure from altitude, and temperature) capture this.

## Next

- EXP-002: replace the C_D assumption with a sourced value (G-08-01) and add the bounce model, to check that pitch conditions alone (e_n, μ) produce distinct seam and spin behaviour.
- Repeat the timings on RH-1 in the chosen runtime (G2+).
