# CMKB-07 — Venues, Geography, Pitch, Outfield and Conditions

| Field | Value |
|---|---|
| Status | DRAFT v0.1 (WP-09 part 1: ground geometry, venue profile, physics-relevant conditions). **Canonical** for venue and environmental characteristics (CM-000G, CM-000H, D-020) |
| Governing principle | **Gameplay First (D-019):** a condition is modelled only if it changes ball behaviour, the field or tactics enough for a player to notice. **No nationality or country modifiers (REQ-076)** — differences come only from physical conditions, venue and player characteristics |
| Risk class | R1 for dimensional rules that decide Law outcomes (boundary limits); R2 for physical and descriptive facts |
| Verification | V1 = checked against a registered source's text; V0 = summary or abstract only; OBSERVED = press or descriptive sources (tier 6–8) |
| Updated | 2026-12-01 |

**IP (REQ-080, CM-000G/H):** real grounds are studied only as **reference archetypes**. Every venue in the game is original: name, shape, stands and identity. No stadium architecture, names, branding or logos are reproduced.

---

## 1. Ground geometry: rules and practice

| Item | Rule / fact | Tag · V | Source |
|---|---|---|---|
| Boundary limits (men's Test, ODI, T20I, Oct 2026) | No boundary longer than **90 yd (82.29 m)** or shorter than **65 yd (59.43 m)**, measured from the **centre of the pitch to be used**. The aim is to maximise the playing area | FPC · V1 | SRC-032/033/034 19.1.3 |
| Safety run-off | At least **3 yd (2.74 m)** from the rope to the first solid object | FPC · V1 | SRC-032/033/034 19.1.4 |
| Women's T20I (Green-status addendum) | 60–70 yd (54.86–64 m); venues below the minimum may apply for an exemption | FPC · V1 | SRC-035 |
| Earlier ICC standard (Oct 2014) | 137.16 m square-to-square; shorter square boundary ≥ 59.43 m; straight ≥ 64 m; ≤ 82.29 m | FPC (historical) · V1 via a government guide | SRC-041 |
| Grandfathered grounds | Grounds that hosted internationals before the current minimums can remain exempt. One well-known multi-sport ground has reported straight boundaries of about **45–55 m** and square ones of about **65–68 m** (figures vary by configuration and source) | OBSERVED (DISPUTED values) | SRC-043, SRC-044, SRC-046 |
| Match-day rope | Ropes are commonly brought in from the fence, reportedly often by around 10 m, so distances vary between matches at the same ground | OBSERVED | SRC-045 |
| Pitch rotation / re-orientation | Grounds can rotate the square relative to the stands, changing straight and square distances. One reported refurbishment cut the straight hit by about 7 m | OBSERVED | SRC-044 |
| Slope | A famous ground has a slope of about **2.5 m** across the field. Sources disagree on its direction (north→south vs north-west→south-east) | OBSERVED (direction DISPUTED) | SRC-042 |
| Pitch dimensions; creases; wickets | Law 6–8 values | LAW · V1 | CMKB-01 / laws-register (PR #1) |
| Fielding-restriction area | Two 30 yd (27.43 m) semicircles centred on the middle stumps, joined by lines parallel to the pitch | FPC · V1 | SRC-032/034 28.7.2.1 |
| Stadium vs playing area | The fence, stands and screens bound the stadium. The **rope** bounds the field of play (Law 19). Only the rope has a Law effect | LAW/FPC · V1 | Law 19; 19.1.4 |

**Key insight (K4):** the boundary is a property of **(venue fence, square) × (strip chosen, rope pull-in)**, not of the venue alone. EXP-002 shows a 9 m strip offset changing one square boundary by 18 m.

## 2. Boundary representation (CM-000H §5 comparison — no model selected)

| Model | Accuracy on an irregular ground | Cost | Authoring | Notes |
|---|---|---|---|---|
| Circle | Max error 18 m | Trivial | Trivial | Erases asymmetry — rejected for venues; fine for nets or practice |
| Ellipse | 18 m; **59 %** decision agreement near the rope | Trivial | Easy | Fails on squarish or offset grounds |
| Polygon (~64 vertices) | 0.09 m | ~4 µs per query (point-in-polygon, CPython) | Natural for designers | Exact authoring format |
| **Radial table r(θ), N ≈ 64, about the pitch in use** | **0.17 m; 99.3 %** | **~0.4 µs** | Derived at match setup | Directly gives "boundary distance by direction" for players, the AI and graphics |
| Direction-dependent analytic (superellipse + offset) | Exact for its family | Trivial | Few parameters | Good for procedural original venues |

Source: EXP-002 (synthetic, original ground). **Candidate for G2 evaluation:** author a polygon; derive a radial table per match; use the exact polygon only for near-ties.

**Outcomes emerge, not probabilities (CM-000H §5):** a shot becomes 4, 6 or caught from the ball's trajectory (CMKB-08), the rope geometry and the Law 19 rules (CMKB-01; IA-01 SA-L-01–04). The same shot can be a six at one venue and caught at another.

## 3. Physics-relevant conditions (minimal set)

| Condition | Physical effect | Evidence | Noticeable? | Minimal representation (K4 PROPOSAL) | Class |
|---|---|---|---|---|---|
| **Altitude / air pressure** | Air density → less drag and less swing | At 1500 m, Re falls ~15 %, and the ball "flies further" in hot, high venues (SRC-011, V1). EXP-001: swing ×0.84–0.87 | **Yes** (carry, swing) | Venue altitude → ρ | **E** |
| **Temperature** | Density and viscosity → Re, drag, swing | 25 → 35 °C: Re −6 % at 40 m/s (SRC-011, V1) | Small | Match temperature (session value) | **B** |
| Humidity | Re change ~0.6 % | SRC-011 (V1) | **No** (aerodynamic) | Not modelled aerodynamically. Its pitch and dew effects go through moisture (below) | **D** (aero) |
| Cloud cover | Not physically included in SRC-011's analysis | SRC-011 (V1) | Disputed | Visual and light only, unless a later source shows a mechanism | **C** |
| Wind | Cross-wind shifts lateral displacement (~0.18 m at 4 m/s in one model) and the effective seam incidence | SRC-011 (V1) | Sometimes | Constant wind vector per session | **O** |
| **Pitch moisture** | Restitution and friction: drier → higher, faster, but cracks; wetter → more friction, lower | SRC-014 (V1) | **Yes** | Per-zone e_n, μ (CMKB-08 §4) | **E** |
| **Pitch soil type** | Rebound speed and topspin | Soil > grass cultivar (SRC-039, V0) | Yes | Profile preset → baseline e_n, μ | **E** |
| **Pitch wear** (footmarks, rough, cracks) | Bounce variability rises with load cycles; spin grips in rough | SRC-014 (V1) | **Yes** (Test especially) | Wear map: e_n, μ and σ per cell over time; footmarks laid deterministically from bowlers' landing positions | **E** (Test) / **B** (limited overs) |
| **Outfield speed** | Ball roll deceleration; bounce on turf | Test methods only (SRC-038, V0). **No sourced values (gap G-08-03)** | **Yes** | Rolling deceleration a₀ + a₁·v; outfield e_n | **E** |
| Outfield slope | Gravity component along the slope | SRC-042 (OBSERVED) | Locally | Height field or a single plane | **B** |
| Dew | Wet ball (grip, swing), wet outfield (faster or slower) | Pending sources | Plausible | Session moisture flag → μ_ball, outfield coefficients | **O** |
| Light / visibility | Ball visibility (red, white, pink); floodlights | CMKB-06 balls | Presentation | Rendering and accessibility, not physics | **C** |
| Traction (player footing) | Fielder acceleration and turning | Boot-traction test method (SRC-038, V0) | Minor | Optional fielder acceleration multiplier for a wet outfield | **O** |

## 4. Venue profile (configurable; CM-000H §6)

```toon
venue_profile:
  id: string            # original venue (REQ-080)
  geography{region_archetype,altitude_m,climate_archetype}
  ground{fence_polygon[~64]{x,y},square_polygon,strips[n]{centre_x,centre_y,heading_deg},slope{plane|heightfield}}
  pitch_presets[k]{soil,grass_cover,base_e_n,base_mu,crack_tendency,wear_rate}
  outfield{roll_a0,roll_a1,e_n,lushness}
  climate_sessions[]{temp_c,wind{speed,dir},dew_onset_session,light}
  identity{name,stands_style,crowd_style,palette}   # original art direction only

match_venue_state:        # chosen at match setup; validated against the format (CMKB-12 §4.5)
  strip_index, rope_pull_in_m, rope_radial_table[64], pitch_preset, weather_seed_fixed_at_start
```

Validation at match setup: every r(θ) must lie within the format's limits (e.g. 59.43–82.29 m) unless the venue carries an explicit **exemption flag** (as real grounds can).

## 5. Venue archetypes (original fictional venues; reference archetypes only)

| Archetype | Geometry | Conditions | Tactical character (K5, to be validated in play) |
|---|---|---|---|
| Large oval | Straight and square ~75–82 m | Sea level, firm | Boundaries are hard to reach; twos and threes matter; deep fielders cover more ground |
| Compact multi-sport stadium | Short straight (near or below the minimum, **exempt**), long square | Coastal | Straight hitting pays; bowlers bowl shorter or wider |
| Elongated (long straight, short square) | ~85 m straight, ~62 m square | Temperate | Cut and pull pay; straight drives run along the ground |
| Asymmetric (one short side) | One square boundary short | Any | Attack the short side; set fields to protect it |
| High-altitude | Normal size | ~1500–1800 m | Ball carries further; less swing; spin less affected |
| Sloped heritage ground | Normal size, ~2.5 m slope | Temperate, moist | Seam movement down the slope; varying bounce by end |
| Dry, abrasive, turning | Normal size | Hot, dry soil; cracks | Reverse swing (abrasion → wear_index rises faster) and late spin |
| Damp, green, seaming | Normal size | Cool, moist; grass cover | Seam and conventional swing early; flattens as it dries |

Climate and region archetypes, the venue catalogue and the statistical validation (CM-000G deliverables 1, 2, 8) are **WP-09 part 2**. Statistical comparisons will name their confounders (team strength, era, format, toss, scheduling); correlation is not used as mechanism.

## 6. Gameplay implications (K5 · PROPOSAL, for Founder playtesting)

- **Visible information:** players see the rope distances by direction (a mini-map or wagon-wheel overlay) and a pitch report derived from the profile numbers. There is no hidden advantage (REQ-077).
- **Captaincy:** field presets adapt to r(θ): deep on the long side, catchers on the short side.
- **Bowling:** the AI and players choose line and length knowing which boundary is short.
- **Running:** outfield deceleration and boundary size change twos and threes; throwing distance grows with r(θ).
- **No country modifiers:** a "home" team has no bonus. Familiarity, if modelled at all, must be a **player characteristic** earned through play (WP-11 research question), and visible.

## 7. Gaps and next research (WP-09 part 2)

| ID | Gap |
|---|---|
| G-07-01 | Outfield ball-roll and rolling-resistance values (shared with G-08-03) |
| G-07-02 | Dew: primary sources for ball and outfield effects |
| G-07-03 | Pitch classification register by soil and climate (CM-000G deliverable 3) |
| G-07-04 | Atmospheric register by climate archetype (deliverable 4) |
| G-07-05 | Statistical validation with named confounders (deliverable 8) |
| G-07-06 | Player adaptation research (deliverable 7) — mechanisms only, no nationality |
| G-07-07 | Venue catalogue of original venues (deliverable 2), from archetypes plus a public multi-ground dimension dataset (SRC-047 describes one with 124 grounds; method: average straight and square distances) |

## 8. Validation scenarios (`VS-V-nnn`)

| ID | Scenario | Expected | Basis |
|---|---|---|---|
| VS-V-001 | Same lofted shot, venue A (square 62 m) vs venue B (square 80 m) | Six at A; landing inside the rope (possible catch) at B | §2; Law 19 |
| VS-V-002 | Match setup where the chosen strip puts one boundary at 57 m, no exemption flag | Setup rejected (below 59.43 m) | 19.1.3 |
| VS-V-003 | Same, exemption flag set | Accepted; distances shown to players | §1 grandfathering |
| VS-V-004 | Identical delivery at sea level vs 1600 m | Less swing and drag at altitude (≈ ρ ratio) | SRC-011; EXP-001 |
| VS-V-005 | Ball rolling 40 m, fast vs slow outfield profile | Reaches the rope on the fast outfield only | §3 (values pending G-07-01) |
| VS-V-006 | Two players at the same venue with different nationalities | Identical physics and AI behaviour | REQ-076 |

## 9. Sources

SRC-011, SRC-014 (PR #3); SRC-032–SRC-035 (PR #4/#5); SRC-038, SRC-039 (PR wp-04); SRC-041–SRC-047 (this WP). EXP-001, EXP-002.
