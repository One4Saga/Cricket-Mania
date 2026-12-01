# Asset provenance

| Asset | Origin | Licence | Notes |
|---|---|---|---|
| Cricketer body mesh, skeleton, skin weights (VQP-001) | MakeHuman base data: `makehuman/data/3dobjs/base.obj`, `rigs/default.mhskel`, `rigs/default_weights.mhw`, `targets/macrodetails/*` from github.com/makehumancommunity/makehuman (cloned 2026-12-01) | **CC0 1.0** (LICENSE.md §C; LICENSE.ASSETS.md) | No MakeHuman program code used (that code is AGPL). Shape mix, rig reduction, clothing, equipment and animation are original (tools/character). |
| Fast-bowling action `fast_bowl_rh` | Authored by Cricket Mania (`tools/character/animate_actions.py`) | Project original | Phase timings from published research (BMR-001). Not modelled on any identifiable player. |
| three.js r187, GLTFLoader | jsDelivr CDN (artifact builds) / npm | MIT | Not bundled into published artifacts. |
| All other game geometry, textures and sounds | Procedural, created in code | Project original | — |

## Batter equipment (VQP-001 batter, 2026-12-01)
All original and generated procedurally in `tools/character/build_cricketer.py --variant batter`: helmet shell, peak and steel grille; padded gloves (the hand skin is inflated as a glove, plus a cuff); quilted batting pads with canes and straps; and a bat built to the simulation's `BAT` geometry. No third-party meshes, textures or brand marks. Body: the same CC0 MakeHuman-derived character as the bowler.
