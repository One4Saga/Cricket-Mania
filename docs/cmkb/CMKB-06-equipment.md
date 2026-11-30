# CMKB-06 — Equipment

| Field | Value |
|---|---|
| Status | DRAFT v0.2 (WP-03; review 03 observations EQ-001–EQ-010 resolved — see `docs/research/reviews/WP-03-review-03-resolution.md`) |
| Depth | D3 for ball, bat, wicket and field geometry; D2 for protective equipment |
| Risk class (CM-012 §3b, PR #2) | **Mixed, classified per section (GOV-010).** R1: §4.1 Law table, §4.3 Law limits and measured bat table, §4.4, §4.5, §6, §7, §15. R2: §3, §4.1 construction and usage, §4.6, §8, §11. Unmarked → R1 |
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

- **EQ-001:** the Law states each limit in **both** imperial and metric, imperial first, e.g. "5.5 ounces/156 g". The metric figures are the Law's own rounded equivalents: 5.5 oz is 155.9 g, which the Law gives as 156 g.
- Both forms are recorded exactly as printed. The **printed metric value** is the canonical parameter, with the imperial value kept for traceability. Precision is as printed (whole grams; 0.1 cm).
- Whether imperial or metric governs when they differ slightly is **not stated** in the Law (OPEN, low impact).

```toon
ball_law[3]{size,mass_min_oz,mass_max_oz,mass_min_g,mass_max_g,circ_min_in,circ_max_in,circ_min_cm,circ_max_cm}:
  1,5.5,5.75,156,163,8.81,9,22.4,22.9
  2,5,5.25,142,149,8.46,8.66,21.5,22
  3,4.69,4.84,133,140,8.07,8.27,20.5,21
```

The same approach applies to the Law 5–8 values: the printed imperial and metric pairs are recorded in the Laws Register §5 (metric). The imperial originals are 38 in (bat length), 4.25 / 2.64 / 1.56 in (blade), 22 yd × 10 ft (pitch) and 28 in (stumps).

- A new ball may be demanded after 80 overs in matches of more than one day (Law 4.4). Lost or unfit balls are replaced by one of comparable wear (Law 4.5).

**Construction** [K1]. **Scope note (EQ-002):** statements attributed to a manufacturer or a specific ball apply to **that** product only. They are not generalised to all cricket balls. Generic statements are marked "general" and cite a general source.
- **General:** a cork core wrapped in string, with a leather casing. The primary seam runs around the middle, with two stitched quarter seams perpendicular to it (SRC-011, V1).
- Kookaburra's general manager says the leather quality is the same across its red, pink and white Turf balls. He says the pink ball uses the same lacquer as the red; the only differences are the pink finish for visibility under lights and a black seam for contrast (SRC-015, V1). The company describes this as a nitrocellulose-based lacquer (SRC-015).
- Wisden reports that the red dye penetrates the leather, whereas white and pink pigment finishes, when they wear, reveal the pale whitish alum-tanned base. It also reports that no manufacturer has yet produced a white or pink ball that polishes exactly like the equivalent red (SRC-016, V1).
- Dukes: leather is compressed to a 3.5 mm minimum thickness; balls are made from four pieces of hand-stitched leather; grease soaking makes the red Dukes darker and shinier. SG and Kookaburra use two pieces for white balls and four for Test balls (SRC-022; tier 8, V1 for what the source states).
- Kookaburra stitching is reported as partly machine-made; Dukes and SG are described as fully hand-stitched (secondary press; SRC-023, **V0/low**). Treat as K1 · HYPOTHESIS until a manufacturer source confirms it.

**Usage by format** [K1] (international cricket only; domestic competitions vary): international limited-overs cricket uses white Kookaburra balls. Test balls vary by host: SG in India; Dukes in England, Ireland and the West Indies; Kookaburra elsewhere (SRC-016, SRC-022; V1 for what the sources state). Current ICC ball regulations are not yet read (pending, WP-10).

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
  - **EQ-007: no universal deterioration model is assumed.** Two different "ages" must be kept apart:
    - **material wear** — cumulative loads, impacts and abrasion actually experienced by the ball;
    - **match age** — overs bowled.

    Match age is only a proxy: the same number of overs can produce very different wear (pitch abrasiveness, number of hard hits, boundary-board impacts).
  - In a Cambridge fourth-year project, two balls of one brand were loaded in the laboratory with a proxy regime: 6 × 1 kN "bounces" and 3 × 5 kN "hits" per simulated over, for 80 overs. Stiffness fell and the CoR on concrete fell **linearly with the number of loading cycles** for those balls under that regime.
  - Displacement under load was greater on the seam than perpendicular to it.
  - (SRC-014, V1 for what it reports. It is an undergraduate report, not peer-reviewed, so it **cannot by itself set a parameter**, and it does not show that real balls in matches degrade linearly with overs.)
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
- **Reference frame (EQ-006, confirmed V1 from the methods section of SRC-012):**
  - **COM location** is measured from the **handle end**. The first-moment rig uses the handle end as its reference position.
  - **MOI** is the transverse MOI (I′ₓ) about an axis through the **handle end**, measured by treating the bat as a physical pendulum pivoted at the handle end.
  - Other studies pivot 7.5–15 cm from the handle end to approximate the hands' position. Their MOI values are **not directly comparable** without the parallel-axis theorem (I_new = I_COM + m·d²).
  - The study chose the handle end mainly to avoid damaging the handle.

**Bat speed and impact** [K1 · OBSERVED]:
- Range hitting, 20 male batters, ball arriving at 25.0 ± 1.3 m/s from a bowling machine (SRC-013, **V0** — from an automated page summary):
  - maximum bat speed 25.7 ± 1.96 m/s (range 17.2–30.9);
  - post-impact ball speed 28.1 ± 4.2 m/s (range 17.8–39.5);
  - carry 52.2 ± 19.6 m.
- Impact location relative to the sweet spot, together with bat speed, explained about 70% of the variation in ball speed (SRC-013).
- Loughborough's batting research relates carry distance to faster bat speed and to impacts within a 4.5 × 2 cm sweet spot (SRC-020, V1 for the page statement). **EQ-005:** this is the sweet-spot region **as defined in that research**, for the bats and protocol used. It is **not** a universal property of cricket bats. Sweet-spot location and size depend on each bat's mass distribution and vibrational behaviour. The range-hitting study placed its sweet spot 17.5 cm from the toe along the bat's midline (SRC-013, V0).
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

**Boundary (playing conditions, not Laws)** [K3 · VERIFIED · V1 for the ODI clause as published on the ICC page (SRC-017); EQ-003]. ICC men's ODI clause 19.1:
- The umpires fix the boundary before the toss, after consulting the home board, and it stays fixed for the match.
- No part of any sight-screen may be inside the field of play.
- The aim is to maximise the playing area. **No boundary shall exceed 90 yards (82.29 m)**, and a boundary **should not be shorter than 65 yards (59.43 m)** from the centre of the pitch in use. Note the wording: "shall" for the maximum, "should" for the minimum.
- **Existing-ground exemption:** grounds previously approved for international cricket that cannot meet the minimum are exempt, with the boundary placed to maximise the playing area.
- Clause 19.2.1 requires a rope or similar object to an ICC-authorised standard, at least 3 yards (2.74 m) inside the fence, advertising or any solid object.
- The Test, T20I and women's clauses, and the current edition dates, are **pending verification** (WP-10). Values must not be assumed equal across formats. Equivalent Test and T20I clauses, women's conditions and fielding-circle geometry are **pending** (WP-10). An ECN T10 comparison lists a 30-yard fielding circle for ICC T20I (SRC-025; tier 7, V0).

### 4.6 Protective equipment

- **Keeper gloves and pads** [K3 · VERIFIED · V1]: only the keeper may wear gloves and external leg guards, which count as part of the keeper's person for Law 28.2 (Law 27.1). The glove-webbing limits are in 27.2 and Appendix E (SRC-008).
- **Helmets** [K3 · VERIFIED · V1]: international regulations require any helmet worn while batting to comply with British Standard BS 7928. The current specification, BS 7928:2013+A1:2019, adds neck-protector requirements (SRC-018).
- **Helmets as Law objects:** a fielding-side helmet placed on the ground gives 5 penalty runs if struck (Law 28.3). A batter's helmet falling onto the wicket does not break it fairly (29.2.1.4).
- **Batting gloves, pads, footwear:** game-relevant properties (e.g. the glove counts as part of the hand, A.12.3, which matters for caught-off-glove and LBW) are covered by the Laws. Physical properties are **pending**.

## 5. Relevant Laws and regulations

Laws 4, 5, 6, 7, 8, 27.1–27.2, 28.1, 28.3, 29; Appendices A.2, A.12, B, C, D, E (SRC-008). ICC playing conditions clause 19 (boundaries, SRC-017). ICC clothing and equipment regulations (helmets, SRC-018).

## 6. Scientific evidence

- **Conventional and reverse swing** [K2 · VERIFIED · V1] (SRC-011):
  - **Experimental conditions (EQ-004)** — the ranges below come from **wind-tunnel tests of non-spinning balls mounted on a sting**:
    - Re ≈ 1.5–2.2 × 10⁵ (about 30–44 m/s at standard conditions);
    - **new balls:** seam angles 10°–30° (mostly 15°), from four published studies plus new Whittle Laboratory tests. Ball types: new white Kookaburra; red and pink Dukes; red SG; a two-piece ball;
    - **used balls:** match-worn Dukes (8–80 overs), pink Kookaburra (70–80 overs) and SG/Kookaburra/Dukes balls with one or both sides artificially roughened, mostly at 15° (two cases at 0°).

    Free-stream turbulence was low; the review treats it as a separate variable. Values outside these conditions (other seam angles, spinning balls, other Re) are **not** covered.
  - For **new** balls in those tests, C_S is between 0.25 and 0.35 (conventional) below a ball-specific Re, and between −0.05 and −0.12 (reverse) above it.
  - Re = 1.8 × 10⁵ corresponds to about 85 mph (≈ 38 m/s) at standard conditions. At that speed, C_S = 0.3 deflects the ball about 0.52 m by a bounce 15 m from release.
  - **Old** balls show more spread: C_S from +0.1 to +0.45 (conventional) and −0.1 to −0.3 (reverse). Balls worn on both sides show C_S between −0.1 and +0.1.
  - The mechanisms behind the spread for old balls are **not fully explained**, and no quantified relationship between ball condition and swing has been established.
- **Seam mechanism** [K2 · VERIFIED · V1]: new results show the seam acts more like a series of vortex generators than a simple trip, with a laminar separation bubble on the seam side (SRC-011).
- **Humidity** [K2 · VERIFIED · V1 — challenges a conventional belief]:
  - The review concludes that pressure and temperature should be included when computing Re, while **humidity can be neglected** (SRC-011).
  - **EQ-008 — direct vs indirect effects:**
    - **Direct (aerodynamic):** humidity's effect on air density and viscosity is negligible for Re (SRC-011) [K2 · VERIFIED · V1].
    - **Indirect** (not assessed by SRC-011): moisture absorbed by the leather and lacquer, ball mass and surface roughness, polish retention, pitch moisture and seam movement, and dew on white-ball surfaces. These remain **K1 · HYPOTHESIS, pending evidence**.
    - The belief "humid conditions help swing" is therefore **DISPUTED as an aerodynamic claim** and **unresolved as an indirect claim**.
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
- **Performance (RH-1) — engineering estimate, unmeasured (EQ-009):** the per-ball and per-bat state above is a few dozen scalars. **We hypothesise** that the CPU cost is small relative to rendering, but this is a K4 · HYPOTHESIS until measured on RH-1 in a G2/G3 experiment. Visual wear (texture) is a rendering concern only and must not affect the simulation (REQ-063).
- **What to model — first classification (review 03 §8; K4 · PROPOSAL):**

| Equipment effect | Gameplay impact | Proposed treatment |
|---|---|---|
| Law dimensions (ball, bat, stumps, pitch, creases) | High: adjudication | **Explicit**, exact Law values |
| Swing vs ball condition (per hemisphere), seam angle, speed | High: core bowling contest | **Explicit model** within the §6 ranges |
| Ball hardness and restitution decline | Medium: bounce and pace over an innings | **Validated approximation**, pending better evidence (EQ-007) |
| Bat mass, MOI, sweet spot | Medium: shot power and timing feel | **Validated approximation** from measured ranges |
| Manufacturer differences (Dukes / Kookaburra / SG) | Low–medium | **Defer**, or a small set of sourced presets |
| Pink vs red vs white visibility | Visual (and dew → pending) | **Visual**; physics differences only if sourced |
| Stitching rows, lacquer chemistry | Low | **Defer** (absorbed into the presets above) |
| Helmet, gloves, pads | Law-relevant contact surfaces only | **Explicit as Law categories** (person, hand, equipment); otherwise visual |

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
| VS-E-003 | Deterministic swing check: new ball, Re ≈ 1.8 × 10⁵ (≈ 38 m/s at ρ = 1.225, μ = 1.8 × 10⁻⁵), seam angle 15°, no spin, C_S = 0.3, bounce 15 m from release | Lateral deflection 0.52 m (SRC-011). **Proposed acceptance:** within ±5% (tolerance to be confirmed in WP-04; note SRC-011 gives one worked value without an uncertainty band) | SRC-011 |
| VS-E-004 | **Statistical swing check (EQ-010).** **Sample:** ≥ 6,982 simulated first-over deliveries and ≥ 10,000 deliveries with a 40–80-over ball (matching or exceeding the field sample sizes, or a power-justified smaller n). **Conditions:** release ≥ 27 m/s; bowler mix and ball condition sampled from documented distributions (to be defined in WP-06). **Metric:** \|C_S\| histogram bins <0.1, 0.1–0.3, >0.3, compared with the SRC-011 field shares (44/41/15% new; 53/43/4% old). **Uncertainty:** 95% bootstrap confidence intervals on simulated shares. **Proposed acceptance:** each bin within ±5 percentage points of the field share, and the old-ball distribution shifted lower than the new-ball one. The ±5 pp figure is a proposal for Founder or reviewer approval. Field data mix bowlers, conditions and intents, so an exact match is not expected | SRC-011 |
| VS-E-005 | Boundary geometry for an ODI preset (non-exempt ground) | every boundary point ≤ 82.29 m, and ≥ 59.43 m unless the venue preset is flagged "existing-ground exemption" | SRC-017 |
| VS-E-006 | Simulation state is unchanged by visual ball-wear settings | identical adjudication with wear textures on or off | REQ-063 |
