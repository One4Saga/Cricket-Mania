# Character pipeline (VQP-001)

Requires `pip install bpy==5.3.0` (headless Blender) and the MakeHuman CC0 data. A sparse clone is enough:

```
git clone --depth 1 --filter=blob:none --sparse https://github.com/makehumancommunity/makehuman.git /tmp/mh
cd /tmp/mh && git sparse-checkout set makehuman/data/3dobjs makehuman/data/rigs makehuman/data/targets/macrodetails
python3 build_cricketer.py --out /tmp/vqp/cricketer.glb            # character (+ .blend, .json)
python3 animate_actions.py --blend /tmp/vqp/cricketer.blend --out /tmp/vqp/cricketer_anim.glb
python3 glb_to_gltf_json.py /tmp/vqp/cricketer_anim.glb ../../game/public/vqp/cricketer_anim.gltf.json && cp /tmp/vqp/cricketer_anim_markers.json ../../game/public/vqp/
```
Provenance and licences: `docs/development/ASSET-PROVENANCE.md`. Design: `docs/visual/ADR-003-character-animation.md`.
