# CMKB-06 — Equipment

| Field | Value |
|---|---|
| Status | DRAFT v0.1 (WP-03) |
| Depth | D3 for ball, bat, wicket and field geometry; D2 for protective equipment |
| Risk class (CM-012 §3b, proposed in PR #2) | **R1** for Law values and any value proposed as a simulation parameter; **R2** for descriptive background |
| Verification | V1 unless marked. Items marked V0 were read from an automated page summary and not yet checked against the original |
| Dependencies | DEP-001: Law 4–8 values come from the Laws Register (PR #1, V1, pending V2). Values below that rely on them are **provisional** until V2 |
| Updated | 2026-11-30 |

Labels follow CM-012: K1 real-world · K2 science · K3 Law/regulation · K4 simulation proposal. **No arbitrary values:** anything without evidence is `pending`.

---

## 1. Purpose and scope

This domain records the physical properties of cricket equipment as they matter for authentic simulation:
- **Balls** — red, white and pink.
- **Bats.**
- **Wickets and bails.**
- **Creases and playing-area geometry.**
- **Protective equipment:** keeper and batting gloves, pads, helmets, footwear.

For each item it separates four kinds of statement: the legal specification (K3), typical real-world measurements (K1), scientific findings (K2), and proposed simulation parameters (K4). It also records how equipment **changes during a match**.

## 2. Authoritative definitions

- **Ball, bat, wickets, bails, creases:** Laws 4–8 and Appendices B–E (SRC-008); see Laws Register §5.
- **Primary seam and quarter seams:** the raised primary seam runs around the ball's equator; two stitched quarter seams lie perpendicular to it. The ball is a cork core wrapped in string, inside a leather casing (SRC-011). [K1 · VERIFIED · V1]
- **Swing force coefficient C_S** = F_S / (½ ρ A U²), where F_S is the side force, ρ the air density, A the frontal area and U the ball speed. **Reynolds number** Re = ρUD/μ, where D is the ball diameter and μ the dynamic viscosity of air (SRC-011). [K2 · VERIFIED · V1]
- **Moment of inertia (MOI) of a bat:** its resistance to angular acceleration. For batting, the transverse MOI about the handle is the property of most interest (SRC-012). [K2 · VERIFIED · V1]

## 3. Classification and taxonomy

| Item | Sub-types relevant to play |
|---|---|
| Ball | **Colour/finish:** red, white, pink. **Manufacturer family:** Kookaburra, Dukes, SG. **Size:** 1, 2, 3 (Law 4.1). **Condition:** new → worn (shine, roughness, seam state, hardness) |
| Bat | **Law 5.8 types A–D** (Type D laminated bats are allowed at levels set by governing bodies from 2026). **Shape profile.** **Mass/MOI class** |
| Wicket | Stumps (3) and bails (2) per end. Variants: no-bail play (Law 8.5, 29.5); electronic or illuminated stumps and bails (pending) |
| Field geometry | Pitch, creases, wickets (Laws 6–8). Boundary and fielding circle (playing conditions) |
| Protective | Keeper gloves and pads (Law 27); batting gloves, pads, helmet with faceguard and neck protector, other guards; footwear |

## 4. Verified real-world characteristics

### 4.1 Balls

**Legal limits** [K3 · VERIFIED · V1 · provisional per DEP-001] (SRC-008, Law 4.1). Limits apply to a new ball.

```toon
ball_law[3]{size,mass_min_g,mass_max_g,circ_min_cm,circ_max_cm}:
  1,156,163,22.4,22.9
  2,142,149,21.5,22.0
  3,133,140,20.5,21.0
```

- A new ball may be demanded after 80 overs in matches of more than one day (Law 4.4). Lost or unfit balls are replaced by one of comparable wear (Law 4.5).

**Construction** [K1]:
- A cork core wrapped in string, with a leather casing. The primary seam runs around the middle, with two stitched quarter seams perpendicular to it (SRC-011, V1).
- Kookaburra's general manager says the leather quality is the same across its red, pink and white Turf balls. He says the pink ball uses the same lacquer as the red; the only differences are the pink finish for visibility under lights and a black seam for contrast (SRC-015, V1). The company describes this as a nitrocellulose-based lacquer (SRC-015).
- Wisden reports that the red dye penetrates the leather, whereas white and pink pigment finishes, when they wear, reveal the pale whitish alum-tanned base. It also reports that no manufacturer has yet produced a white or pink ball that polishes exactly like the equivalent red (SRC-016, V1).
- Dukes: leather is compressed to a 3.5 mm minimum thickness; balls are made from four pieces of hand-stitched leather; grease soaking makes the red Dukes darker and shinier. SG and Kookaburra use two pieces for white balls and four for Test balls (SRC-022; tier 8, V1 for what the source states).
- Kookaburra stitching is reported as partly machine-made; Dukes and SG are described as fully hand-stitched (secondary press; SRC-023, **V0/low**). Treat as K1 · HYPOTHESIS until a manufacturer source confirms it.

**Usage by format** [K1]: international limited-overs cricket uses white Kookaburra balls. Test balls vary by host: SG in India; Dukes in England, Ireland and the West Indies; Kookaburra elsewhere (SRC-016, SRC-022; V1 for what the sources state). Current ICC ball regulations are not yet read (pending, WP-10).

**Manufacturing consistency** [K1 · OBSERVED]: a 2008 University of Adelaide study of five ball models from Australia, India and Pakistan found only one model consistently manufactured. Issues included different core sizes and construction (SRC-019, V1 for the press summary). The original paper has not been read: V0 for its details.

### 4.2 Change during a match (ball)

- **Surface and seam wear** [K1 · VERIFIED · V1]: as play goes on, the leather becomes rough, the raised seam can be damaged or compressed, and the quarter seams can begin to split (SRC-011).
- **Swing in play — new vs old ball** [K1 · OBSERVED · V1] (SRC-011, from ball-tracking data on Test deliveries faster than 27 m/s):

```toon
swing_distribution[2]{ball_age,deliveries,pct_cs_lt_0.1,pct_cs_0.1_to_0.3,pct_cs_gt_0.3}:
  first_over_new,6982,44,41,15
  40_to_80_overs,99913,53,43,4
```

- **Hardness and restitution** [K2 · OBSERVED · low confidence]:
  - In a Cambridge fourth-year project, ball stiffness fell and the coefficient of restitution (CoR) on concrete fell **linearly** with the number of simulated loading cycles. Bounces and hits were modelled as 1 kN and 5 kN loads, over an 80-over regime.
  - Displacement under load was greater on the seam than perpendicular to it.
  - (SRC-014, V1 for what it reports. It is an undergraduate report, not peer-reviewed, so it **cannot by itself set a parameter.**)
  - A separate thesis found ball CoR and hardness on seam impacts only about 1% higher than on face impacts (SRC-021, V0).
- **Softening reports** [K1 · anecdotal]: players have publicly complained about Dukes balls softening within 30–40 overs (SRC-024, tier 7). This is not evidence of a rate.

### 4.3 Bats

**Legal limits** [K3 · VERIFIED · V1 · provisional per DEP-001] (SRC-008, Law 5.7):
- overall length ≤ 96.52 cm;
- blade width ≤ 10.8 cm, depth ≤ 6.7 cm, edges ≤ 4.0 cm, plus the Appendix B bat gauge;
- handle ≤ 52% of overall length (except size 6 and smaller);
- blade covering ≤ 0.1 cm thick; toe protection ≤ 0.3 cm thick.

**The Laws set no bat mass limit.**

**Typical full-size bats** [K1 · OBSERVED · V1] (SRC-012). Pendulum measurements of 26 bats from four manufacturers; MOI is about the handle end:

```toon
bat_measured[6]{property,mean,sd,min,max,unit}:
  mass,1.170,0.0555,1.068,1.265,kg
  com_location,0.500,0.006,0.488,0.515,m
  overall_length,0.854,0.002,0.850,0.857,m
  handle_length,0.301,0.003,0.294,0.303,m
  blade_length,0.553,0.003,0.550,0.563,m
  moi_about_handle_end,0.3512,0.018,0.3209,0.3806,kg·m²
```

- The same study states that manufacturers typically produce full-size bats of 1.0–1.3 kg. A two-section beam model estimated MOI with an RMSE of 0.0017 kg·m² (0.43–0.53%) (SRC-012).
- The reference point for "COM location" is assumed to be the handle end, consistent with the MOI pivot. This needs confirming against the paper's methods (**V1 pending this point**).

**Bat speed and impact** [K1 · OBSERVED]:
- Range hitting, 20 male batters, ball arriving at 25.0 ± 1.3 m/s from a bowling machine (SRC-013, **V0** — from an automated page summary):
  - maximum bat speed 25.7 ± 1.96 m/s (range 17.2–30.9);
  - post-impact ball speed 28.1 ± 4.2 m/s (range 17.8–39.5);
  - carry 52.2 ± 19.6 m.
- Impact location relative to the sweet spot, together with bat speed, explained about 70% of the variation in ball speed (SRC-013).
- Loughborough's batting research relates carry distance to faster bat speed and to impacts within a **4.5 × 2 cm sweet spot** (SRC-020, V1 for the page statement).
- In a thesis model, increasing bat MOI by 15% increased batted-ball speed by about 1% (SRC-021, V0).

**Materials and construction:** willow blade with a cane handle is the traditional construction; Type D laminated bats are newly legal at some levels (Law 5.8, App. B.7). The detailed Appendix B material rules are **pending** (WP-03 part 2).

### 4.4 Wickets and bails

**Legal limits** [K3 · VERIFIED · V1 · provisional per DEP-001] (SRC-008, Law 8):
- wicket width 22.86 cm; three wooden stumps and two wooden bails;
- stump tops 71.12 cm above the surface, diameter 3.50–3.81 cm;
- bails project at most 1.27 cm above the stumps; bail length 10.95 cm.

**When the wicket is broken (Law 29):** see the Laws Register §4.8. Bail mass and stump mass are **not** specified in the Laws (pending, K1).

**Electronic or illuminated stumps and bails:** pending. Their mass and dislodgement behaviour may differ from wooden bails and need a source.

### 4.5 Creases and playing area

**Laws 6–8** [K3 · VERIFIED · V1 · provisional per DEP-001]:
- pitch 20.12 m × 3.05 m;
- bowling crease 2.64 m;
- popping crease 1.22 m in front of the bowling crease;
- return creases 1.32 m either side of the centre line;
- see Laws Register §5 for the full table.

**Boundary (playing conditions, not Laws)** [K3 · VERIFIED · V1]: in ICC men's ODIs, no boundary may be longer than 90 yards (82.29 m) or shorter than 65 yards (59.43 m) from the centre of the pitch in use (SRC-017). Equivalent Test and T20I clauses, women's conditions and fielding-circle geometry are **pending** (WP-10). An ECN T10 comparison lists a 30-yard fielding circle for ICC T20I (SRC-025; tier 7, V0).

### 4.6 Protective equipment

- **Keeper gloves and pads** [K3 · VERIFIED · V1]: only the keeper may wear gloves and external leg guards, which count as part of the keeper's person for Law 28.2 (Law 27.1). The glove-webbing limits are in 27.2 and Appendix E (SRC-008).
- **Helmets** [K3 · VERIFIED · V1]: international regulations require any helmet worn while batting to comply with British Standard BS 7928. The current specification, BS 7928:2013+A1:2019, adds neck-protector requirements (SRC-018).
- **Helmets as Law objects:** a fielding-side helmet placed on the ground gives 5 penalty runs if struck (Law 28.3). A batter's helmet falling onto the wicket does not break it fairly (29.2.1.4).
- **Batting gloves, pads, footwear:** game-relevant properties (e.g. the glove counts as part of the hand, A.12.3, which matters for caught-off-glove and LBW) are covered by the Laws. Physical properties are **pending**.

## 5. Relevant Laws and regulations

Laws 4, 5, 6, 7, 8, 27.1–27.2, 28.1, 28.3, 29; Appendices A.2, A.12, B, C, D, E (SRC-008). ICC playing conditions clause 19 (boundaries, SRC-017). ICC clothing and equipment regulations (helmets, SRC-018).

## 6. Scientific evidence

- **Conventional and reverse swing** [K2 · VERIFIED · V1] (SRC-011):
  - For **new** balls in wind-tunnel tests, C_S is between 0.25 and 0.35 (conventional) below a ball-specific Re, and between −0.05 and −0.12 (reverse) above it.
  - Re = 1.8 × 10⁵ corresponds to about 85 mph (≈ 38 m/s) at standard conditions. At that speed, C_S = 0.3 deflects the ball about 0.52 m by a bounce 15 m from release.
  - **Old** balls show more spread: C_S from +0.1 to +0.45 (conventional) and −0.1 to −0.3 (reverse). Balls worn on both sides show C_S between −0.1 and +0.1.
  - The mechanisms behind the spread for old balls are **not fully explained**, and no quantified relationship between ball condition and swing has been established.
- **Seam mechanism** [K2 · VERIFIED · V1]: new results show the seam acts more like a series of vortex generators than a simple trip, with a laminar separation bubble on the seam side (SRC-011).
- **Humidity** [K2 · VERIFIED · V1 — challenges a conventional belief]:
  - The review concludes that pressure and temperature should be included when computing Re, while **humidity can be neglected** (SRC-011).
  - The common belief that humid conditions help swing is therefore recorded as **K1 · DISPUTED**. Indirect effects (e.g. on the ball surface) are not addressed by this source.
- **Speed context** [K1 · VERIFIED · V1]: swing bowlers deliver at roughly 27–45 m/s. Batters' reaction time in professional cricket is under 0.5 s (SRC-011, citing Taliep et al. 2008).

## 7. Mathematical relationships

[K2 · VERIFIED · V1] (SRC-011):
- C_S = F_S / (½ ρ A U²)
- Re = ρ U D / μ
- Standard conditions used: ρ = 1.225 kg/m³, μ = 1.8 × 10⁻⁵ kg/(m·s).

[K2 · VERIFIED · V1] (SRC-012): for a uniform one-dimensional beam rotating about one end, I = M L² / 3. The paper's two-section beam model combines handle and blade sections.

Bat–ball collision relationships (effective mass, apparent CoR) → WP-05.

## 8. Practical examples

- At about 38 m/s, a new ball with C_S ≈ 0.3 moves about 0.5 m sideways over 15 m of flight (SRC-011). That is the order of "big swing".
- A typical international full-size bat is about 1.17 kg with an MOI of about 0.35 kg·m² about the handle end (SRC-012).

## 9. Important exceptions

- Laws apply to adult Size 1 balls by default; the governing body sets the ball size (4.6). Junior pitch, stump and bail sizes are set by national governing bodies (6.6, 8.4).
- Type B–D bats are allowed only at levels set by the governing body (5.8).
- Boundary limits are playing conditions and vary by format and competition.

## 10. Potential simulation implications

[K4 · PROPOSAL — none adopted]
- **Ball state model:** in addition to static geometry, track per-ball **wear state** over the match — shine and roughness **per hemisphere**, seam condition, hardness or CoR. Swing depends on the condition of both sides (SRC-011), so a single "age" scalar is insufficient.
- **Swing:** a side-force coefficient C_S that depends on Re, seam angle and the condition of each hemisphere, within the ranges in §6. The exact functional form is a WP-04 decision. Old-ball behaviour carries high uncertainty, so a stochastic spread may be justified, constrained by the observed distributions in §4.2.
- **Ball variants:** red, white and pink, and the manufacturer families, as parameter sets differing in seam prominence, wear rate and visibility. **Only differences with sources** — most are currently K1 qualitative.
- **Bat:** model mass, COM, MOI and a sweet-spot region as attributes; use the SRC-012 ranges for plausibility bounds. The collision model is in WP-05.
- **Wicket:** dimensions are fixed by Law. Dislodgement behaviour needs an event or threshold model (Laws Register §8; D-010).
- **Field geometry:** the boundary as a polygon or ellipse within playing-condition limits per format. Boundary contact detection per CMKB-11 and Laws Register §4.3.
- **Performance (RH-1):** all of the above are a handful of scalars per ball and per bat, with negligible CPU cost. Visual wear (texture) is a rendering concern only and must not affect the simulation.

## 11. Potential gameplay implications

[K5 · PROPOSAL]
- A visible ball-condition indicator, with the option to shine one side as a tactic. Shining is lawful; altering the condition is unfair play under Law 41.3, to be researched in WP-14.
- Choice of ball type per format and venue as a match setting, fixed before the match (REQ-067).
- Bat profiles as a cosmetic or player-attribute choice **without pay-to-win** (REQ-031). Any performance effect of bat choice must be bounded and available to all.

## 12. Known uncertainties

- The quantitative relationship between ball wear and swing (open in the literature, SRC-011).
- Rates of hardness and CoR decline per over by ball type: only one non-peer-reviewed source.
- Manufacturer-specific differences: mostly press reports.
- Bat COR and apparent CoR across the face, and edge behaviour: pending (WP-05).
- Bail, stump and electronic-bail masses: pending.

## 13. Further research requirements

- **WP-03 part 2:** Appendix B bat materials; peer-reviewed ball-stiffness and CoR-versus-wear studies (e.g. Carré et al., cited in SRC-014); bat–ball impact and finite-element studies (e.g. Allen et al.); pink-ball aerodynamics; bail mass; electronic bails; batting gloves and pads.
- **WP-10:** ICC ball regulations (including any limited-overs ball-usage rules), ICC boundary and circle clauses for all formats, women's conditions.
- **WP-04 and WP-05:** swing model form; collision model.

## 14. Source references

SRC-008, SRC-011, SRC-012, SRC-013, SRC-014, SRC-015, SRC-016, SRC-017, SRC-018, SRC-019, SRC-020, SRC-021, SRC-022, SRC-023, SRC-024, SRC-025 (Source Registry).

## 15. Validation and test scenarios

Research-stage, `VS-E-nnn`:

| ID | Check | Expected | Source |
|---|---|---|---|
| VS-E-001 | A Size 1 ball parameter set within Law 4.1 limits | mass 156–163 g; circumference 22.4–22.9 cm | SRC-008 |
| VS-E-002 | Bat parameter sets within Law 5.7 and inside the observed MOI range unless deliberately justified | length ≤ 96.52 cm; MOI 0.32–0.38 kg·m² for typical bats | SRC-008, SRC-012 |
| VS-E-003 | New-ball swing at 38 m/s, C_S = 0.3 | lateral deflection ≈ 0.5 m by 15 m | SRC-011 |
| VS-E-004 | Over 100 simulated new-ball and old-ball deliveries (≥ 27 m/s), \|C_S\| distributions | qualitatively match §4.2 (old ball shifted lower; > 0.3 rare) | SRC-011 |
| VS-E-005 | Boundary geometry for an ODI preset | every boundary point 59.43–82.29 m from the pitch centre | SRC-017 |
| VS-E-006 | Simulation state is unchanged by visual ball-wear settings | identical adjudication with wear textures on or off | REQ-063 |
