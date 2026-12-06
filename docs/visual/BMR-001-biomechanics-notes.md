# BMR-001 — Cricket biomechanics: first sources and how they're used

| Source | What it gives (paraphrased) | Used in |
|---|---|---|
| **PMC10798611 (SRC-063)**: kinematic differences between left- and right-handed fast bowlers (Table 1) | Right-arm medians: back-foot contact to front-foot contact **0.177 s**; front-foot contact to release **0.112 s**; release to follow-through ground contact **0.262 s**; whole action **0.560 s**. Release falls at about 54% of the action. | VQP-001 fast-bowling timeline, exactly |
| **PMC12899921 (SRC-064)**: front-leg mechanics in fast bowling (introduction and methods, citing Portus) | Front-leg patterns: flexor 59.5%, constant brace 21.4%, extender 9.5%, flexor–extender 9.5% (n = 42). An "extended" knee is 170° or more at release. Young state-level fast bowlers averaged 1.88 m and 86 kg; release speeds above 37.5 m/s. The front leg acts as a lever over which the trunk rotates, in a proximal-to-distal sequence. | Front knee flexes after front-foot contact (flexor); bowler 1.86 m; release height check |
| R2 coaching footage (VBR-002) | The side-on phases as seen: bound, back-foot contact, stride, release, follow-through | Visual check of VQP-001 |

**VQP-001 against these sources:**
- **Timings:** match the medians by construction.
- **Release height (revision 1):** wrist joint 1.95 m; the ball was not measured separately in revision 1. For the current figures, see "Measurements by revision" below.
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

*(This revision-2 paragraph is superseded: the per-revision measurements below replace it. In revision 2 the elbow was held at 14.9° with 0° extension; from revision 3 it extends ≈5°.)*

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


## Measurements by revision (implementation measurements, from the baked animation)

All values are **implementation measurements** of our animation (the evidence class is "animation measurement"), not biomechanical findings. Taken at 60 fps from bone positions after the bake. Release = frame 72.

| Measure | Rev 1 | Rev 2 | Rev 3 | Rev 4 (current) |
|---|---:|---:|---:|---:|
| Elbow flexion at upper arm horizontal | — | 14.9° | 19.8° | 19.8° |
| Elbow flexion at release | — | 14.9° | 14.9° | 14.9° |
| Elbow extension in that window | — | 0° (held) | 4.9° | 4.9° |
| Wrist joint centre height at release | 1.95 m | 2.05 m | 2.05 m | 2.05 m |
| Hand (3rd knuckle) height at release | — | — | — | 2.16 m |
| Middle-finger tip height at release | — | — | — | 2.24 m |
| **Ball centre height at release** | — | — | — | **2.22 m** (119% of the 1.86 m stature) |
| Back foot height at release | — | 0.42 m | 0.52 m | 0.10 m (toe drag) |
| Back foot peak after release | — | 0.40 m | 0.56 m | 0.36 m |

BIO-002: earlier text gave "about 2.05 m" for the ball when 2.05 m was in fact the wrist joint. The ball centre sits about 0.17 m above the wrist joint at release. Whether 119% of stature is typical needs a published release-height source (open).

### Trunk decomposition (BIO-003)

Each segment is measured relative to its standing orientation:
- pelvis = root bone;
- lumbar = spine relative to the pelvis;
- thoracic = upper spine relative to the lumbar;
- torso = upper trunk inclination from vertical.

| At peak trunk inclination | Rev 3 (+0.23 s) | Rev 4 (+0.18 s) |
|---|---:|---:|
| Torso inclination | 74° | 77° |
| Pelvis forward tilt (over the hips) | 4° | 40° |
| Lumbar flexion | 48° | 27° |
| Thoracic flexion | 27° | 15° |
| Gaze below horizontal | (head constraint inverted, see below) | 15° |

Rev 3 got its fold almost entirely from the spine. From rev 4, about half of the forward trunk inclination comes from the pelvis rotating over the hips (`PELVIS_SHARE = 0.5`, a PROPOSAL), with the feet held by IK. The ≈77° peak is a provisional parameter for this action, not a biomechanical target.

**Bug found and fixed in rev 4:** the head's look-at constraint used the wrong axis (−Z, the back of the head). The head bone's +Z is the face direction. This explains the head-position issue noted in rev 1 and rev 2.

### Back leg (BIO-004)

Rev 3 lifted the back foot to 0.52 m by release. That was not a modelled lift: the pelvis travelled beyond the planted foot's reach, so the IK hauled the foot up. Rev 4 models it as follows:
- The back foot pushes off after BFC, then drags forward along the ground behind the body, within the leg's reach (R5 10.4–10.6 s).
- It trails up behind as the trunk folds (R5 10.75 s), then passes low under the body to land at FTGC.

There is no authored knee lift. **Open:** compare against more real footage, and evaluate front-leg loading and the recovery steps.

## Evidence classes used in these notes (RES-001)

| Class | Meaning | Example |
|---|---|---|
| Direct observation | Posture visible in a frame | "trunk close to horizontal" (R5 10.75 s) |
| Approximate 2D measurement | Angle estimated from a single 2D frame; perspective error | "arm about 20° out from vertical" (R6) |
| Footage timing | **Not used** from edited slow-motion without a timing reference; only from game footage at a known frame rate | R6 at 60 fps |
| Published measurement | Valid within its study's conditions | SRC-059, SRC-063 |
| Animation measurement | Measured from our bake | the tables above |
| Design parameter | Our authoring choice | `PELVIS_SHARE`, `ELBOW`, gather height |

**Law 21.2 and ICC regulations:** verification against the current primary texts (MCC Laws page and SRC-060 in full) is **still outstanding**. This session's fetch hit a tool usage limit. Until it is done, the numeric-tolerance status of Law 21.2 remains an ASSUMPTION.


## Release synchronisation: one shared release configuration (design, review 18)

Today the simulation picks a release point per delivery type, and the VQP animation has its own release position (ball centre 2.22 m in rev 4). They must not drift apart, or the animation will be forced into implausible poses. Proposed contract (PROPOSAL, to implement before game integration, V8):
- A `ReleaseConfig` per bowler: action family, stature and proportions, crease position, release height, lateral offset, arm angle, wrist and seam orientation, and speed range. Height and lateral offset are **derived from the character's measured release** (the bake's ball-centre marker, scaled by the bowler's stature), not chosen separately.
- The simulation reads the release point and wrist/seam orientation from `ReleaseConfig`. The animation is selected and retimed (not deformed) so its release frame lands on that point. Small residuals are absorbed by IK on the bowling hand within a stated tolerance, e.g. ±3 cm.
- Validation: a test that, for each bowler, the baked release marker and the sim release point agree within tolerance.

## Equipped batter: pose accuracy, not only grip accuracy (review 20)

Review 20: a 0.1 mm grip error is a *constraint* measure. Moving the bat up to 24 cm to make the hands fit says nothing good about the *pose*.

**Changes in `animate_batting.py`:**
- The bat follows its authored path exactly; it is the authoritative bat.
- When a hand cannot reach its place on the handle with a natural elbow bend (at most 93% of arm length), the shoulder girdle protracts first (clavicle, up to 18°). After that the pelvis moves toward the bat, carrying the trunk, while the planted feet stay put through the leg IK.
- The body correction is measured on every frame. Large corrections were folded back into the authored body poses:
  - stance: pelvis 5 cm lower, 3 cm forward, trunk flex 8° → 12°;
  - forward defence: pelvis 9 cm lower, 6 cm further forward, flex 16° → 22°.
- The bat is now interpolated as a rigid body (hands point plus orientation slerp).
  - Interpolating hands and toe separately had made the hands overshoot by 9 cm forward and 14 cm upward between the backlift and the defence.
  - That overshoot was the source of the largest earlier shift (19 cm in the downswing).

**Measured on every frame** (implementation measurements, `cricketer_anim_batter_markers.json`):

| Measure | Before (first pass) | Now |
|---|---|---|
| Bat moved from its authored path | up to 0.24 m | 0 |
| Body correction needed | — | ≤ 0.023 m |
| Grip error (both hands) | ≤ 0.1 mm | ≤ 0.1 mm |
| Top-hand elbow (180° = straight), stance / defence | — | about 115° / about 77° (bent: a high front elbow) |
| Bottom-hand elbow, stance / defence | — | about 137° (at the 93% reach limit) |
| Head relative to the front ankle along the pitch, defence | — | 0.15–0.17 m behind |

**Still wrong** (pose, not constraint):
- The bottom arm is at its reach limit in the stance and the defence. It should be looser: the grip and hand spacing, or the shoulder line, need revisiting.
- In the defence the head should be over the front knee; here it is about 16 cm behind the front ankle.
- Weight on the front foot in the defence is 0.73–0.74 by the pelvis proxy. This is a pelvis-position proxy, not a centre-of-mass calculation.

## Back-foot defence (first pass, 2026-12-06; PROPOSAL, references to be added to VBR-002)

**Movement:** from the shared stance, trigger and backlift:
- the back foot steps back and across toward off stump, landing parallel to the crease;
- the front foot follows back beside it;
- the body stays tall and side-on, with the head over the ball;
- the bat comes down straight with the handle ahead of the blade (face angled down) and meets the ball at about hip height under the eyes, beside the back pad;
- the hands play 0.24 m deeper than in the stance, close to the simulation's back-foot contact point (0.25 m).

**Pose check** (implementation measurements):

| Measure | Value |
|---|---|
| Bat shift | 0 |
| Grip error | 0 |
| Body correction | ≤ 3.9 cm |
| Weight-front proxy at contact | 0.38 (mostly on the back foot, as it should be) |

The first attempt had the weight at 0.58 on the front foot, with the pelvis midway between the feet. Moving the pelvis back over the back foot, and playing the bat deeper with it, fixed this.

Generalised foot lifts: any foot can lift during a step (`LIFT` per side).
