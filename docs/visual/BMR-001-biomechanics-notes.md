# BMR-001 — Cricket biomechanics: first sources and how they're used

| Source | What it gives (paraphrased) | Used in |
|---|---|---|
| **PMC10798611 (SRC-063)**: kinematic differences between left- and right-handed fast bowlers (Table 1) | Right-arm medians: back-foot contact to front-foot contact **0.177 s**; front-foot contact to release **0.112 s**; release to follow-through ground contact **0.262 s**; whole action **0.560 s**. Release falls at about 54% of the action. | VQP-001 fast-bowling timeline, exactly |
| **PMC12899921 (SRC-064)**: front-leg mechanics in fast bowling (introduction and methods, citing Portus) | Front-leg patterns: flexor 59.5%, constant brace 21.4%, extender 9.5%, flexor–extender 9.5% (n = 42). An "extended" knee is 170° or more at release. Young state-level fast bowlers averaged 1.88 m and 86 kg; release speeds above 37.5 m/s. The front leg acts as a lever over which the trunk rotates, in a proximal-to-distal sequence. | Front knee flexes after front-foot contact (flexor); bowler 1.86 m; release height check |
| R2 coaching footage (VBR-002) | The side-on phases as seen: bound, back-foot contact, stride, release, follow-through | Visual check of VQP-001 |

**VQP-001 against these sources:**
- **Timings:** match the medians by construction.
- **Release height:** wrist at 1.95 m, ball at about 2.05 m, roughly 110% of stature. This is plausible; the source for a release-height ratio is still to be found.
- **Front leg:** the knee flexes after contact (flexor pattern).
- **Trunk:** bends away from the bowling arm at release, which raises the bowling shoulder. Deep forward flexion through the follow-through.

**Still to source:** values for hip–shoulder separation and trunk lateral flexion, spin and batting kinematics, fielding and keeping, and running between wickets.

## Bowling arm as a chain, not a rigid radius (revision 2, after review 15)

The first draft moved the hand around a near-straight circle. The action now composes the arm from the parts that produce it. Values are authoring choices (K4 PROPOSAL) unless a source is cited. The published phase timings are representative medians, not constants for every bowler: they parameterise one action family (side-on/semi-open right-arm fast) and are meant to vary per bowler.

| Component | What the action now does | Evidence label |
|---|---|---|
| Shoulder girdle | Clavicle elevates as the arm goes overhead (up to ~20°). It retracts as the chest opens at FFC and protracts ~20° in the follow-through. | PROPOSAL; needs footage check |
| Upper arm | Swing-plane angle, tilted with trunk side-bend | PROPOSAL |
| Elbow | **Rev 3:** carried slightly bent and extended naturally by about 5° between upper arm horizontal and release (19.8° → 14.9° on the bake), then flexed to about 60° as the arm decelerates. Rev 2 held it artificially constant; that is withdrawn, see the elbow section below. | Measured ranges: VERIFIED (SRC-059, SRC-061). Our angles: PROPOSAL |
| Wrist | Cocked into extension late in the upswing (~30°), then snaps into flexion through release | PROPOSAL; to compare against slow-motion footage |
| Forearm | Pronates (palm turns outward, then back) after release, up to ~75° | HYPOTHESIS. Applied at the wrist because the rig has no separate forearm-twist driver, so forearm skin does not twist yet |
| Fingers | Grip held to release, roll off the ball (open), then relax | PROPOSAL |

Measured on the bake: elbow flexion stays at 14.9° from shoulder level (frame ≈62) to release (frame 72), so there is 0° of extension. Release wrist height is 2.05 m for a 1.86 m character, raised by the girdle elevation.

Still open:
- humeral internal rotation driven explicitly (currently only what the IK pole yields);
- forearm twist distribution across the forearm bones;
- action families (side-on / front-on / mixed, medium pace, finger spin, wrist spin, left-arm), each as its own parameter set over the same chain.

The centre-of-mass overlay is an estimate: a weighted mean of bone-segment midpoints using generic mass fractions. Hands, feet and equipment are omitted, so it is not a measured CoM.


## Elbow: anatomical angle, extension and legality (correction, after review 16)

Four separate things, which rev 2 wrongly conflated:

1. **The anatomical elbow angle**, the flexion at any instant. Not regulated. A natural action carries some flexion. [K2]
2. **Elbow extension**, the change in that angle between upper arm horizontal and ball release.
   - Lab studies find that most bowlers extend a few degrees. One conference study reports group means of about 5–7° across pace groups, with no correlation with release speed (SRC-059). [K2 · VERIFIED]
   - In match conditions, some elite fast bowlers' deliveries showed hyperextension (SRC-061). [K2 · VERIFIED]
   - It can't be judged by eye: the movement takes under 0.1 s and is three-dimensional (SRC-062). [K2 · VERIFIED]
3. **MCC Law 21.2** (paraphrased): once the arm reaches shoulder level in the delivery swing, the elbow must not be straightened until the ball has left the hand. Whether the 2017 Code 4th Ed. text includes a numeric tolerance is **not verified here** (ASSUMPTION; check SRC-008 in the Laws register).
4. **ICC regulations** for reviewing suspect actions apply a 15° extension tolerance, measured by laboratory testing over that window (SRC-060, SRC-062). [K3 · VERIFIED] **MCC/ICC divergence:** record it in the Laws register once item 3 is verified.

**Consequence for Cricket Mania:**
- Animations reproduce natural movement from footage and measured ranges. They don't pin an elbow angle to a simplified reading of legality.
- Legality in the game is a **simulation property** (K4), not something inferred from an animation curve. The rev 3 action's 5° is a representative value for one action family, not a universal constant.
