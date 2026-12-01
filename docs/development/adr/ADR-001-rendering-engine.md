# ADR-001 — Rendering engine and framework

| Field | Value |
|---|---|
| Status | **Approved (Founder, APR-015, 2026-12-01)** — Three.js |
| Date | 2026-12-01 |
| Recommendation | **Three.js** (WebGL2 renderer first; its WebGPU renderer later where available) with TypeScript and Vite |

## Context

- The game needs a browser-native 3D renderer for: a stadium, pitch, 22 animated players, a fast small ball, readable cameras and later cinematic replays.
- Targets: 60 fps on Intel N150 integrated graphics with 8 GB RAM, keyboard and mouse.
- Cricket rules and physics are already engine-independent (ADR-002), so the renderer only draws and animates. That narrows what we need from an engine.

## Candidates (versions and licences checked on npm, 2026-12-01)

| Candidate | Licence | Version | Fit |
|---|---|---|---|
| **Three.js** | MIT | 0.187.0 | A focused rendering library: scene graph, glTF loading, skinned animation (`AnimationMixer`), instancing, shadows; WebGL2 and WebGPU renderers. Largest ecosystem of examples and community help. No built-in editor, GUI or physics — **which we don't need** (ADR-002). We control the frame budget directly |
| Babylon.js | Apache-2.0 | 9.38.0 | A full engine: inspector, GUI, animation and physics plugins, strong tooling. Heavier, and more of its features overlap with what we deliberately own. **The best fallback** if we later want more built-in tooling |
| PlayCanvas engine | MIT | 2.24.3 | Capable and fast. Its productive workflow centres on the hosted editor (a separate commercial service); repo-first use is less smooth |
| Unity / Godot web exports | Proprietary / MIT | — | WebAssembly builds with large downloads and slower start-up; a weaker browser-native fit. Excluded |

## Why Three.js

1. **Lowest overhead for our split:** we need rendering, animation and cameras, not an engine's game framework.
2. **Performance control on integrated graphics:** explicit instancing, LOD and shadow budgets; no engine systems running that we don't use.
3. **Ecosystem and longevity:** widely used, MIT, frequent releases; plenty of glTF and animation tooling.
4. **Reversibility:** the sim core and match engine don't depend on it. Switching to Babylon.js would mean rewriting only the presentation layer.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| More to build ourselves (UI, tooling) | Plain HTML/CSS overlays for menus and score graphics (cheap, accessible); add libraries only when they earn their place |
| N150 performance unknown | M1 includes a frame-time overlay; the first ground scene is measured on DTM-1 now and on RH-1 when acquired (D-009). No compliance claim before RH-1 |
| Breaking changes between Three.js versions | Pin the exact version; upgrade deliberately |

## Evidence status

This recommendation rests on licences and versions checked today, and on the documented capabilities and characteristics of the libraries. **No comparative benchmark has been run.** A side-by-side spike was considered and judged disproportionate (CM-000O §5: avoid prolonged comparisons). Performance will be measured on the real scene from M1 onward. If it falls short on RH-1 and the cause is the renderer, this ADR is revisited.

## Decision (Founder, 2026-12-01, APR-015)

Three.js is approved as the initial rendering and animation layer, with these conditions:

- **WebGL2 is the baseline.** WebGPU is a future evaluation candidate.
- **Strict separation** between rendering, authoritative simulation, cricket rules, AI, input processing and networking.
- **Priorities:** visual quality, animation fluidity, cinematic broadcasting capability, responsiveness and efficiency on integrated graphics.
- **Measurement:** performance measured on representative gameplay scenes from M1. Minimum-hardware compliance only on the physical N150 with 8 GB RAM.
- **Fallback:** Babylon.js stays a credible alternative if Three.js hits material technical or performance limits.
- **No head-to-head benchmark** — the decision is reversible.
