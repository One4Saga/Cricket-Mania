# CMKB-08 — Ball Physics: Flight, Contact and the Ball Lifecycle

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-04 and WP-05, part 1). Review 10 findings PHY-001–010 applied (`docs/research/reviews/WP-04-review-10-resolution.md`) |
| Governing principle | **Gameplay First (D-019):** the smallest variable set that lets bowling skill, batting skill and conditions matter. Validated approximations are preferred to full scientific models |
| Risk class | R2 for physics facts (sampled review); **R1** for any value that decides a Law outcome (e.g. whether the ball reaches the stumps or the boundary) |
| Verification | V1 where checked against the full text of a registered source; **V0** where only an abstract or a summary was read |
| Depends on | CMKB-06 equipment (PR #3: SRC-011 Grimshaw et al. 2024; SRC-014 Howard); CMKB-07 conditions (WP-09) |
| Updated | 2026-12-01 |

**Non-negotiable boundary (review 05; REQ-075, REQ-077):** physics decides outcomes; **animation represents them and never decides them**. A bat swing animation shows a contact that the simulation has already resolved. No hidden outcome probabilities sit on top of the physics. The **visible** bat and ball must match the authoritative geometry closely enough that players can see why a contact happened or not (review 10, CTL-003).

**Coordinate convention (PHY-003):**
- The ball's position is its **centre**.
- Flight is a point-mass approximation.
- **Collision geometry uses the ball's radius** (R ≈ 36 mm): ground contact at z = R; contact with the bat, pad, stumps, gloves or boundary rope when the centre comes within R of the surface.
- Flight approximation and collision geometry are separate concerns.

---

## 1. Ball lifecycle and the minimal model per stage

Classes per PV-001 (E essential · B beneficial · O optional · D deferred). "Noticeable?" is the CM-000M test: would a player notice the difference?

| # | Stage | Phenomena | Evidence | Noticeable? | Simplest adequate model (K4 PROPOSAL) | Class |
|---|---|---|---|---|---|---|
| 1 | **Release** | Speed, direction, height, seam orientation, spin rate and axis | Spinners 17–20 m/s, 22–30 rev/s (SRC-037, V1). Fast bowlers 27–45 m/s (SRC-011, V1) | Yes — the bowler's skill inputs | A 7–9 number **release state** (§2) | **E** |
| 2 | **Flight** | Gravity; drag; conventional and reverse swing; Magnus drift and dip | Swing force coefficient C_S, wear and Re (SRC-011, V1). Spin-induced force 0.3–0.45 N at 8–17 rev/s in one wind-tunnel study cited by SRC-011 (V1 for the citation, V0 for the study) | Swing and drift: **yes**. Drag: yes for pace (up to ~14 % speed loss, EXP-001) | Point mass, fixed-step RK2: gravity + C_D + C_S + C_L. **C_S comes from the ball state, not from the speed** (§3) | **E** |
| 3 | **Pitch contact** | Restitution; friction; seam strike; spin → turn; deformation and cratering; skid vs grip | Pitch CoR ≈ 0.3–0.4 (vertical lab drops), CoF rising with water content (SRC-014, V1). Soil matters more than grass; damp, soft → low rebound, more topspin; firm, dry → high rebound (SRC-039, V0) | **Yes** — bounce, pace off the pitch, seam and turn are what separate pitches | Impulse contact with **normal restitution e_n** and **Coulomb friction μ** (sliding vs rolling transition). Seam: a small random-free deflection set by the seam angle at impact. Turn emerges from spin × μ | **E** |
| 4 | **Post-bounce flight** | As stage 2, slower; spin changed by the bounce | Same physics | Yes (carry to the keeper; height at the stumps — LBW, Law 36) | The same integrator | **E** |
| 5 | **Bat / body contact** | Bat–ball impact; sweet spot; edges; pads; gloves | Bat MOI and mass (SRC-012, CMKB-06); batting kinematics (SRC-013) | Yes | Rigid-body impulse with an **effective restitution that varies with impact position along the blade** (one curve per bat). Detail in WP-07 | **E** |
| 6 | **Aerial (struck)** | Drag; spin-induced lift and slice; wind | As stage 2 | Distance: **yes** (boundary vs catch). Slice: minor | Same integrator; C_D plus optional C_L from the struck spin | **E** (drag) / **O** (slice) |
| 7 | **Outfield** | Bounce on turf; rolling resistance; slope; moisture and dew | Field tests use ball roll, rebound and Clegg hardness (SRC-038, V0). **No registered rolling-resistance value (gap G-08-03)** | **Yes** — fast vs slow outfield changes boundaries and running | Per-venue **rolling deceleration** (constant + speed term) and outfield e_n; slope as a gravity component | **E** (deceleration) / **B** (slope) |
| 8 | **Fielding / catching / throwing** | Interception; catch success; throw speed and accuracy; relays | WP-08 | Yes | Kinematic fielder reach/intercept; throw = release state + the same flight model | **E** (WP-08) |
| 9 | **Wicket** | Ball hits stumps; bail dislodgement (Law 29); keeper/fielder breaking the wicket | Laws 29, 32, 35, 37, 38–39 (CMKB-01) | Yes — dismissals | A **swept** ball–stump collision test (ball radius included), then a separate **logical wicket state** that applies the Law 29 definition. **Hitting the stumps is not automatically a broken wicket (PHY-008).** No bail physics needed | **E** (test + logic) / **C** (bail physics) |

---

## 2. Compact delivery parameter set (answer to review 05: "can a compact physical parameter set generate variations without scripted trajectories?")

**Finding (K4, provisional, V1 inputs):** yes. Each named delivery variation is a **region of one shared parameter space**, interpreted by one physics model. No trajectory is scripted.

```toon
release_state[9]{name,unit,controls,typical_range,source}:
  speed,m/s,pace; slower ball,17–45,SRC-011 (fast) SRC-037 (spin)
  elevation,deg,length (with speed and height),−7…+3,EXP-001 (derived)
  azimuth,deg,line,±3,derived from pitch geometry (Law 6)
  release_height,m,bounce angle; bowler height,1.9–2.4,ASSUMPTION (WP-06 to source)
  crease_offset,m,angle into the batter (over/round the wicket),−1.3…+1.3,ASSUMPTION; Law 21 return crease limits
  seam_angle,deg,swing direction and seam deviation,0–30,SRC-011 (wind-tunnel range)
  seam_stability,0–1,swing consistency (wobble seam = low),0–1,K4 ASSUMPTION
  spin_rate,rev/s,turn; drift; dip,0–30,SRC-037
  spin_axis,deg×2,off/leg break vs top/back spin; drift,—,SRC-037 (azimuth and elevation measured)

ball_state[3]{name,controls,source}:
  wear_index,conventional vs reverse regime; seam height,SRC-011 (match-age distributions)
  side_asymmetry,which side is shiny vs rough (lawful maintenance),SRC-011; Law 41.3
  hardness,pace off pitch; seam effect (decays with use),SRC-014 (cyclic loading)
```

| Variation | Region of the parameter space (no script) |
|---|---|
| Outswinger / inswinger | seam_angle sign × conventional regime (new ball, high seam_stability) |
| Reverse swing | Emerges from a **continuous** regime model: wear, side asymmetry, speed (Re), seam angle and stability, air density together (PHY-002). No single wear threshold guarantees it. For the first prototypes, a **manually configured** reverse-swing test condition is acceptable |
| Wobble seam | Low seam_stability → small, less predictable C_S; seam-strike deviation at the bounce |
| Cutter | Spin axis about the vertical + moderate spin_rate at pace |
| Slower ball / knuckleball | Lower speed, same arm cue (disguise is an **animation and timing** question, not physics) |
| Bouncer / yorker | Elevation and speed combinations |
| Off-break / leg-break / googly / top-spinner | spin_axis azimuth and elevation; rate |
| Arm ball / drifter | Low spin_rate or C_L component sideways (drift) |

**Gameplay implication (K5):** the bowler's controls map onto a few of these numbers (e.g. pace, length, line, seam/spin intent). Skill = execution precision. Player characteristics (WP-11) set the **reachable range and consistency** of each number, never the outcome.

---

## 3. Swing: a key simplification from SRC-011

[K2 · V1] (SRC-011 §3, eq. 3.1–3.2) With constant C_S, the lateral swing displacement over a flight distance l is **s = ρ A C_S l² / (4m)**. **Under these simplified assumptions, speed cancels.** Check: ρ = 1.2, d = 72 mm, C_S = 0.3, l = 15 m → s ≈ 0.53 m, matching SRC-011's 0.52 m example at 85 mph.

Consequences (K4 · PROPOSAL):
- **This is a conditional analytical approximation, not a universal principle (PHY-001).** It assumes a constant C_S over the flight and a simplified flight relationship. In a fuller model, speed also acts through: Re changing during flight; C_S changing with Re; the time to bounce; the effective seam incidence; wind; and transitions between regimes.
- So, **to first order**, speed matters mostly through which regime applies. The cancellation is a useful design simplification, to be checked against tracking-data distributions, not assumed exact.
- So the minimal swing model is **C_S = f(Re, wear_index, side_asymmetry, seam_angle, seam_stability)**, scaled by air density, as a **continuous, interpolated surface** rather than a step switch between regimes (PHY-002). That is a small table, not a CFD model.
- Air density is the only atmospheric input that matters for swing at game scale. Humidity's effect on Re is about 0.6 % (SRC-011, V1). "Cloud cover" is not physically included in SRC-011's analysis.
- Altitude: at 1500 m (SRC-011's Centurion example) Re falls about 15 %; EXP-001 shows swing ≈ 0.84–0.87× sea level.
- Cross-wind: 4 m/s changes lateral displacement by about 0.18 m in Baker's model, and changes the effective seam incidence by about 6.8° at 33.5 m/s (both SRC-011, V1). Wind is **O** (CMKB-07).
- **SRC-011 also warns** that wind-tunnel results do not fully explain the swing seen in match tracking data. The swing table must be **tuned against the published match C_S distributions** (new ball 44/41/15 %, older ball 53/43/4 % across |C_S| bands, CMKB-06), not just wind-tunnel values.

---

## 4. Contact (WP-05 part 1)

**Pitch bounce** [K2 · V1 for SRC-014; V0 for SRC-039/040]:
- Vertical CoR on lab pitches rises as water content falls, to about 0.4 at water content ≈ 0.12. Below that, cracking drops it suddenly to about 0.3 (SRC-014).
- Variability of CoR grows with loading cycles (≈ 30 bounces on a small area ≈ a five-day Test, SRC-014) and with drying.
- **Friction** rises linearly with water content (SRC-014).
- A rolled-core ball deforms more when it lands on the seam than across it (SRC-040, abstract). This is a physical basis for seam movement off the pitch.
- Soil type affects rebound more than grass cultivar (SRC-039, abstract).

**Minimal bounce model (K4 · PROPOSAL):** per pitch zone, three numbers — **e_n**, **μ**, and a **variability σ** that grows with wear. Seam deviation = f(seam angle at impact, ball hardness). Turn follows from an **impulse-based contact**: the contact-point slip velocity (from the incoming velocity and spin axis), bounded by the friction limit μ·J_n, with a transition from sliding to rolling. **More friction does not always mean more turn (PHY-006):** once the ball reaches rolling within the contact, extra μ adds nothing, and the outcome depends on the spin axis and incoming trajectory. "High μ grips, low μ skids" is an introductory description only. Representative speed × spin × pitch combinations are to be tested (EXP-003A.1 onward). This lets **pitch evolution** (CMKB-07) be expressed purely as changes to e_n, μ and σ over time and position (footmarks, rough).

**Determinism note:** "variable bounce" must come from **deterministic pitch-state data** (e.g. a seeded crack map fixed at match start), not from per-delivery random rolls. That way both clients and the server agree, and players can learn a pitch (REQ-075/077; skill before randomness, CM-000M).

**Bat–ball (WP-07):** see CMKB-06 §bats. Model: impulse with a position-dependent effective restitution; sources pending (gap G-08-02).

---

## 5. Model options and recommendation for G2 evaluation

| Option | What | Accuracy | Cost | Determinism | Verdict |
|---|---|---|---|---|---|
| A. Closed form | Analytic parabola + drag + swing formula | Length error up to **71 cm** (EXP-001) | Trivial | Exact | Prediction / AI / aim assist only |
| B. Fixed-step point-mass integrator (RK2 ≤ 1/60 s) | All forces in §1 | **Numerically** within ~1 mm of a fine-step reference at the bounce (EXP-001); physical accuracy **not yet validated** (PHY-004) | ≈ 80 steps per flight; negligible | Yes, if fixed-step and fixed-order float maths (G2 to verify cross-platform) | **Recommended candidate** |
| C. General physics engine (rigid bodies everywhere) | Engine collisions for ball, bat, stumps, players | Depends on engine; aerodynamics must be added anyway | Higher; cross-platform determinism not guaranteed | Uncertain | Not needed for the ball; maybe for ragdoll **cosmetics** only |
| D. CFD or spin-resolved aerodynamics | Research grade | Highest | Prohibitive | — | Rejected (CM-000M) |

No selection is made in G0 (CM-000A). Option B is the recommended experiment candidate for G2.

---

## 6. Known gaps and next research

| ID | Gap | Plan |
|---|---|---|
| G-08-01 | No registered cricket-ball **C_D** value (new vs used, by Re) | Find a public wind-tunnel source (Alam et al. 2010, AFMC, located; full text blocked by a bot check — retry or find another copy) |
| G-08-02 | Bat–ball restitution vs impact position | WP-07 sources |
| G-08-03 | Outfield **rolling deceleration** values | SRC-038 gives test methods; look for ball-roll results on cricket outfields; otherwise calibrate to OBSERVED boundary-roll behaviour (labelled) |
| G-08-04 | Oblique-impact pitch data (rebound angle, spin change) | Full texts of SRC-039/040 (only abstracts read) |
| G-08-05 | Spin-induced lift/side force coefficients | Primary Magnus-on-cricket-ball source |
| G-08-06 | Determinism of float maths across browsers | G2 experiment (CMKB-08 option B) |
| G-08-07 | **Continuous (swept) collision detection** for the bat (edges), stumps, pads, gloves, rope and ground (PHY-007). At 140 km/h a ball moves about 16 cm per 1/240 s step, more than the bat's thickness | Swept sphere vs capsule/box tests per step; used from EXP-004A |
| G-08-08 | **Vector Magnus model** (PHY-005): force ∝ (ω̂ × v_rel) with a coefficient from the spin parameter, covering off-break, leg-break, top-spinner, backspin and cutters | Harness already uses ω̂ × v̂; coefficient source still needed (G-08-05) |
| G-08-09 | Performance evidence beyond Python (PHY-009): browser physics, collisions, rendering, input latency, AI, replay and total frame time, measured on RH-1 | EXP-006 / G2 |

## 7. Validation scenarios (`VS-P-nnn`, research specifications)

| ID | Scenario | Expected (tolerance) | Basis |
|---|---|---|---|
| VS-P-001 | Same release state, C_S = 0.3, sea level vs 1500 m | Swing ratio ≈ ρ ratio (0.84–0.87) | SRC-011; EXP-001 |
| VS-P-002 | 85 mph, C_S = 0.3, flight 15 m | Lateral ≈ 0.52 m (±0.05) | SRC-011 eq. 3.2 |
| VS-P-003 | Same delivery at 120 vs 145 km/h, same C_S | Same swing displacement over the same distance (± drag effect) | SRC-011 eq. 3.2 |
| VS-P-004 | New ball vs ball past the wear threshold, same seam angle | Swing direction reverses | SRC-011 |
| VS-P-005 | Wet vs dry pitch zone, same delivery | Wet: lower rebound, more friction (slower, grips); dry: higher, faster | SRC-014 |
| VS-P-006 | Two runs of the same match seed, on the server and clients | **Identical authoritative outcomes** (legal delivery, contacts, dismissals, scoring, replay event sequence). Trajectories agree **within validated tolerances**, or bit-identical where justified (D-022, EXP-006; PHY-010) | Determinism requirement |
| VS-P-007 | Any delivery | Animation timing never changes the contact result | REQ-075/077; review 05 |

## 8. Sources

SRC-011, SRC-012, SRC-013, SRC-014 (registered in PR #3); SRC-037–SRC-040 (this WP). EXP-001.
