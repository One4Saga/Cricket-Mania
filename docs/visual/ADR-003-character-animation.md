# ADR-003 — Character and animation architecture

**Status:** Proposed. This is a Workstream B decision, reversible. The Founder evaluates the visual quality through VQP-001 (V7) before it becomes the production system.

## Decision
1. **Rendering stays on Three.js** (ADR-001). Its skinning, AnimationMixer and glTF loader handled the prototype without limitation, so nothing here justifies a change.
2. **The character comes from the MakeHuman base mesh, skeleton and weights, all CC0 1.0** (licence verified in the repository: LICENSE.md §C and LICENSE.ASSETS.md). No MakeHuman program code is used; that code is AGPL.
   - Shape: an athletic adult from CC0 shape targets.
   - Rig: reduced from 163 to 66 bones.
   - Whites: by surface region, smoothed and inflated slightly, with no extra geometry.
   - Equipment: original geometry parented to bones.
3. **Blender (headless `bpy` 5.3) is the authoring tool. glTF/GLB is the interchange format.** Builds are scripted and reproducible: `tools/character/build_cricketer.py` and `animate_actions.py`.
4. **Actions are authored as biomechanical descriptions, not hand-keyed joint angles.**
   - The description covers foot contacts, the pelvis path, spine distribution and hand paths, with phase timings from published studies.
   - IK solves the limbs; the result is baked to skeletal keyframes and the helpers removed.
   - Because planted feet are fixed targets, they can't slide.
5. **At runtime**, clips play through an animation state machine with cross-fades.
   - Small procedural corrections align what you see with authoritative events: hand-to-release, bat-to-contact, glove-to-catch, foot-to-crease.
   - They use two-bone IK and short motion warps, and never decide outcomes.
6. **Scalability:**
   - Hero characters (bowler, batters, keeper) at about 27k triangles; fielders at a decimated LOD of about 5–8k triangles.
   - Shared materials.
   - Animation LOD: distant fielders update at lower rates, without IK.
   - Instancing for the crowd. Budgets are confirmed on RH-1 (N150) before acceptance.

## Alternatives considered
- **Keep procedural capsule rigs.** Rejected: they can't reach the quality bar (VQA-001 V1–V5).
- **Commercial character packs or motion-capture libraries.** Not adopted now. They'd need per-asset commercial-rights checks, and generic mocap doesn't cover cricket actions. They may be reconsidered for locomotion if a clearly licensed source exists.
- **Pose estimation from video.** Possible later as an authoring aid only, not as production animation. Each tool's licence and the accuracy of its output on fast cricket actions would need checking first. It won't be used on footage of identifiable players.

## Consequences
- A reproducible asset pipeline in the repository, with provenance recorded (ASSET-PROVENANCE.md).
- Root-motion skinned meshes need `frustumCulled = false`, or updated bounds, in the game.
- Bone and triangle budgets become part of the performance monitoring.
