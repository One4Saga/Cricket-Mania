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
