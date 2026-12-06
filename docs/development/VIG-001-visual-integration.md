# VIG-001 — Visual Integration Prototype (Founder review 21)

| Field | Value |
|---|---|
| Status | Experimental build, 2026-12-05. Not a baseline; not accepted. |
| Branch | `dev/vig-001`: M5 (CM-SIM-0.4) plus VQP-001 characters |
| Baselines | M4, M5 slices 1–3 and the VQP review page keep their own links, unchanged |

## What is integrated

| Component | How | Status |
|---|---|---|
| **Pace bowler** | VQP-001 skinned bowler, revision 4 clip | See below |
| **Striker** | Equipped skinned batter | See below |
| **Bat** | Authoritative simulation bat (`BatView`), unchanged | Authoritative |
| **Ball** | In the skinned bowler's hand until release (the clip's ball), then the simulation's ball | Authoritative from release |
| **Cameras** | Existing gameplay and broadcast cameras, plus a new close-up: the bowler from short mid-off until release, then the striker from short extra cover. The close-up cuts like a broadcast. | Working |
| **Switch** | Settings → "New characters" (off = classic figures, for comparison) | Working |

**Pace bowler:**
- The clip is time-warped so its release frame (BR) is the simulation's release, t = 0.
- The model is placed so the clip's ball centre is at the simulation's release point (horizontally).
- Left-armers are the mirror image.
- Run-ups longer than the clip repeat one stride cycle, taken from the clip's own foot contacts.

**Striker:**
- Trigger and backlift are timed from the bowler's release, which the batter sees.
- The downswing is timed from the actual swing start to the actual or planned contact.
- Clips: forward defence for defensive strokes; the straight drive for drives and lofts.
- The body is placed so the clip's hands meet the simulation's hands, blending from the stance anchor to the contact anchor with the authoritative step.
- Both arms are solved onto the authoritative bat's grip points every frame with two-bone IK. Measured residual: about 0.002 mm.

## Temporary limits (also listed in the game's Help)

- Spin bowlers, keeper, fielders, umpires and the non-striker are classic figures.
  - The striker becomes the classic figure while running.
  - After the follow-through, the bowler becomes the classic fielding figure.
- There are no back-foot clips. A back-foot stroke keeps the upright stance-to-backlift body, steps it back with the authoritative step, and the arms play the stroke on the real bat.
  - This replaced a first attempt that showed a front-foot lunge for a back-foot stroke.
- Lofted strokes use the straight-drive clip.
- The wrists keep their clip orientation, so the gloves can be at an odd angle on strokes far from the authored ones.
- Skinned meshes have frustum culling off: their bounds do not follow the animation. This is a performance item below.

## Problems the integration exposed (would not show in the review page)

1. GLTFLoader sanitises node names: `upperarm01.L` becomes `upperarm01L`. Bones must be looked up by the sanitised name; the first build threw on every frame.
2. The game's classic umpire stands where a natural bowler close-up camera goes.
3. The front-foot-only clip set cannot honestly show back-foot play. Back-foot defence and the pull are next in the animation order (review 21 §6).

## PERF-V first measurements (2026-12-05)

- Measured in a SwiftShader/llvmpipe **software renderer** in a cloud container, 1280×504.
- **Not hardware.** No N150 claim follows from these numbers.
- CPU-side costs and counts are informative; frame times only rank the scenes.
- Raw results: `perf/PERF-V-2026-12-05-swiftshader.json`.

| Scene | Characters | Shadows | Draw calls | Triangles drawn | Anim CPU (ms) | Render submit CPU (ms) | Frame mean / p95 (ms, software) |
|---|---|---|---|---|---|---|---|
| V01 | 1 | no | 90 | 36k | 0.15 | 1.4 | 63 / 83 |
| V02 | 2 | no | 96 | 63k | 0.21 | 1.5 | 80 / 100 |
| V03 | 4 | no | 168 | 130k | 0.27 | 1.9 | 117 / 150 |
| V04 | 13 | no | 198 | 267k | 0.58 | 2.4 | 177 / 217 |
| V05 | 15 | no | 209 | 317k | 0.57 | 2.3 | 198 / 267 |
| V06 | 15 | yes | 355 | 580k | 0.75 | 4.2 | 265 / 333 |
| V04L | 13, distant at 1/3 rate | no | 204 | 294k | 0.34 | 2.6 | 177 / 233 |
| V06L | 15, distant at 1/3 rate | yes | 360 | 592k | 0.54 | 4.4 | 269 / 333 |

Notes:
- The keeper is the equipped body, and fielders and umpires use the bowler body. Neither has its own model yet.
- The `geometries`/`textures` counters in the JSON accumulate across scenes in one page. They are not per-scene.

**Findings:**
- **Animation is cheap.** Sampling and skinning 15 clips costs under 1 ms of CPU here. The animation LOD (distant actors at 1/3 rate) cuts it by about 40%, but it was never the bottleneck.
- **Geometry and draw calls are the cost.**
  - Every character is drawn at full detail: 27–36k triangles each, 580k with shadows for the full field.
  - The equipment is split into many meshes (helmet parts, grille bars, pads, straps, shoes): about 11–24 draw calls per character, 355 for the full field with shadows.
  - Software frame time grows roughly with triangles drawn.

**Next steps (ordered by expected effect; each to be re-measured):**
1. **Mesh LOD.** About 8k triangles at mid range and about 2k for distant fielders (Blender decimate at build time, `THREE.LOD` at run time).
2. **Merge each character's equipment into its skinned body mesh**, with one material plus a small texture atlas: one or two draw calls per character instead of 11–24.
3. **Shadows only from near characters.** Distant fielders get a blob shadow or none.
4. **Frustum culling with animation-aware bounds:** a static enlarged bounding sphere per character.
5. **Shared materials across clones.**
6. **N150 (RH-1) run** of `perf.html?scene=all`: the only measurement that can establish the 60 fps target.

## Revision 2 (2026-12-06): play-test fixes and one-mesh game characters

**Fixes found by probing the skinned bowler at fixed simulation times** (no dependence on frame rate):
- **The front foot was over the popping crease on every ball.** The ankle planted 10 cm beyond the line, so every legal delivery looked like a no-ball.
  - The foot is now placed from the delivery's own front-foot call. Legal: heel about 3 cm behind the popping crease. Overstep (the player's execution in BowlingMode): heel about 10 cm over.
  - The ball still leaves at the simulation's release point; it is drawn within 9 cm of the hand at release.
- **The run-up jumped when its loop restarted:** the back foot moved 1.77 m in one step.
  - The clip's run-up is not periodic (it contains the gather bound), so it cannot be looped.
  - Extra run-up time now slows the clip's first stride, like a bowler accelerating away from his mark. No seam, and planted feet stay planted.
  - The remaining large foot movements are the follow-through leg swings, which are authored.

**Game characters** (`tools/character/make_game_lod.py`):
- Each character becomes one skinned mesh with one vertex-coloured material:
  - equipment pieces are skinned to their bones at weight 1 and merged with the body in the bind pose;
  - material colours are baked to vertex colours.
- Levels of detail by decimation: batter 33.0k / 9.0k / 2.5k triangles; bowler 27.4k / 9.0k / 2.5k.
- Visually, LOD0 is identical to the review model; LOD1 is hard to tell apart at close range; LOD2 is for distant fielders.
- The game's striker and bowler use LOD0.

**PERF-V comparison.** Same software renderer and scenes. Game scenes choose LOD by distance from the bowling camera: under 25 m LOD0, under 50 m LOD1, beyond LOD2. Raw results: `perf/PERF-V-2026-12-06-game-models-swiftshader.json`.

| Scene | Models | Draw calls | Triangles | Anim CPU (ms) | Render CPU (ms) | Frame mean / p95 (ms, software) |
|---|---|---|---|---|---|---|
| V01 | review | 90 | 36k | 0.10 | 1.12 | 69 / 83 |
| V01G | game (striker at LOD1, 20 m) | 57 | 12k | 0.08 | 0.56 | 54 / 67 |
| V04 | review | 202 | 294k | 0.63 | 2.57 | 194 / 233 |
| V04G | game 5/5/3 | 70 | 141k | 0.29 | 0.98 | 125 / 150 |
| V06 (shadows) | review | 355 | 580k | 0.66 | 3.65 | 284 / 317 |
| V06G (shadows) | game 6/6/3 | 93 | 357k | 0.40 | 1.66 | 204 / 233 |
| V06GS | game, shadows only within 25 m | 86 | 366k | 0.36 | 1.58 | 206 / 233 |

**Findings:**
- **Big gains.** Draw calls fell by about 74% and render-submission CPU by about 55%. The software frame time fell by about 28% for the full field with shadows.
- **The stage itself is about 55 draw calls** (V01G minus one character). The next draw-call target is the stage, not the characters.
- **Triangles are still high with shadows,** because near characters are at LOD0 and are drawn twice.
  - Shadows from near characters only made no difference, because the near characters are the cost.
  - The next experiment is LOD0 only within about 12 m, plus a cheaper shadow caster (LOD2 in the shadow pass).
- **File size grew:** the batter's game file is 2.0 MB, up from 1.5 MB, because Blender exports vertex colours as floats. Packing them as bytes is a cheap follow-up.
- Still software-rendered. Only an N150 run counts.


## r3 (2026-12-06): batter faces the bowler; world no longer mirrored

- **Root cause** of "the batter faces his own stumps": `coords.ts` mirrored the whole world (see M5-notes, correctness fix). The skinned clips were authored correctly as a right-hander.
- **Fix:**
  - the M5 world-mapping fix is merged in;
  - the skinned batter root is given a half turn about the vertical, and the clip hand anchors are turned with it.
- **Probe results (software renderer, not hardware):**
  - front foot (left) at z 17.28 and back foot at z 18.31, striker's stumps at 18.9, so the front foot is nearer the bowler;
  - both feet on the leg side of the stump line;
  - arm IK error < 1e-5 m; grip error 0° per frame.
- **Bowler:**
  - no change needed: right shoulder at the bowler's right (−x);
  - a right-armer releases at x +0.2 (the off side) with the stumps to his right, i.e. over the wicket per ICC App. A 9;
  - left-armers are mirrored.


## r4 (2026-12-06): the batter's grip

**What was wrong** (Founder: "improve how the batter grips the bat"). The per-frame grip match from r2 was exact, but the authored grip it copied was not a cricket grip:
- both wrists sat behind the handle, so the hands did not oppose each other;
- only the wrist-to-knuckle direction was set, so the roll of the hand (which way the fingers close) was left free;
- seen from the bowler, the top glove sat flat in front of the handle with its fingers not round it.

**The grip model now** (`animate_batting.py`; sources SRC-071, SRC-072):
- Hands close together near the top of the handle (unchanged: hand centres 3.5 cm above and 5.5 cm below the hands point).
- Each hand gets a full frame:
  - the knuckle line runs down the handle, index uppermost;
  - the palm faces the handle axis;
  - the handle axis passes through the centre of the middle finger's curl, measured from the rig, so the fingers close round it.
- The hands hold the handle from opposite sides (PROPOSAL, following from SRC-071's aligned V's):
  - the top hand's back faces the face side, turned 45° toward the outside edge, which puts the V midway between the splice and the edge;
  - the bottom hand comes from the back.
- The handle crosses the palm diagonally: 30° top hand, 15° bottom hand (PROPOSAL, chosen by the wrist-bend sweep below).
- **Elbows:** each elbow is placed on its reachable circle where the forearm points most nearly into the hand (70%), blended with the authored hint (30%: high front elbow).
  - Before this the hand target lay 75–150° from the forearm.

**Measurements** (Blender, every frame; wrist bend = angle between forearm and hand, rest 5°):

| Clip | Wrist-target error | Handle off finger-curl centre | Max wrist bend L / R |
|---|---|---|---|
| forward defence | 0.0 mm | 0.0 mm | 41° / 69° |
| straight drive | 0.0 mm | 0.0 mm | 74° / 97° (follow-through, frames 72–78; 38° / 68° at contact) |
| back-foot defence | 0.1 mm | 0.0 mm | 44° / 69° |

Sweep (defence; V 30/45/60°, diagonal 0/15/30°, elbow weight 0.7/1.0): the top hand's bend is lowest at a 30° diagonal, the bottom hand's at 15°. The V angle matters less.

**Runtime** (`skinned.ts`): the arm IK no longer uses fixed grip offsets.
- Each frame, each wrist's position is taken in the clip bat's frame and carried onto the drawn bat. The wrist orientation is carried the same way (r2).
- The clips' grip therefore comes through exactly, whatever it is. In play: IK residual about 1e-6 m and grip error under 0.1°.

**Open:**
- The drive's follow-through peaks at about 97° of combined bottom-wrist bend. Real follow-throughs often loosen the bottom hand; a bottom-hand release is a candidate refinement.
- The thumbs keep the r1 curl.


## r5 (2026-12-06): role biomechanics, first slice (BMR-002)

Specification: `docs/visual/BMR-002-role-biomechanics-spec.md` (every role, with sources SRC-073–099). This slice changes presentation only; there is no simulation change and all 132 tests pass.

- **Batter, straight drive:** the bottom hand lets go after the extension through the line (1.20–1.34 s; contact is at 1.08 s).
  - The wrist drops to hang in front of the right hip, the hand straightens and the fingers open to 20°.
  - Bottom-wrist bend: at most 86° while holding (the extension frame), 5° once released. It was 97° holding into the high finish.
  - The top hand carries the bat over the shoulder. The game runtime draws the clip's own bat by then (0.15 s after contact), so the release comes through unchanged.
- **Keeper** (SRC-073–077, SRC-081):
  - full crouch through the run-up;
  - hips up onto the balls of the feet from 0.45 s before release;
  - gloves low and together, fingers down, until the authoritative bounce;
  - then pelvis and gloves rise with the ball to gather it about waist height where it reaches him (the flight is extrapolated past the integrated trajectory for a keeper standing back), with a 0.12 s give;
  - frozen at the bat's contact, after which the play takes over.
- **Umpire** (SRC-079, Law 2):
  - in line behind the bowler's stumps, 3.5 m back, 0.3 m to the side away from the run-up. He used to stand 1.7 m back on the side a right-armer runs in on, i.e. in the run-up after the over-the-wicket fix;
  - hands clasped in front;
  - head and eyes drop to the crease through the delivery stride, then come up after release;
  - bowling and broadcast camera sightlines pass at least 3.3 m above him, so nothing is blocked.
- **Fielders' walk-in** (SRC-078, 2–3 steps):
  - outfielders (more than 15 m from the striker) walk 2.4 m in at 1.5 m/s;
  - they arrive on their set position exactly when the ball reaches the striker (contact, or the pass time), then take the ready position;
  - the simulation's start positions are unchanged;
  - before the trajectory exists, the arrival time is estimated from the delivery's speed, so the walk-in doesn't jump. Probe: 2.26 → 1.54 → 1.09 → 0.43 → 0.13 → 0 m, monotonic.
- **Debug:** `?debug` exposes the pose functions (`__cm.fig`) for deterministic pose strips.

**Not in this slice:** throw stride and approach (r6), pull and cut clips (r7), spin actions (r8), left-handed batters (r9), rigged keeper, umpire and fielders (r10). See BMR-002 §8.
