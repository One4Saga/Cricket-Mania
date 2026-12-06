"""
make_game_lod.py - game-ready versions of a VQP-001 character (PERF-V, Founder review 21).

The review characters are authored as many objects: a skinned body plus rigid equipment parented to bones (helmet,
grille bars, pads, straps, shoes, cuffs), with ~11 materials. In the game that is ~15-20 draw calls per character
(double with shadows). This tool, run headless on an exported animated GLB, writes:

  <out>_lod0.glb  every equipment piece skinned to its bone (weight 1) and joined into the body; material colours baked
                  into vertex colours; ONE material -> one draw call per character (two with shadows)
  <out>_lod1.glb  lod0 decimated to ~--lod1 triangles (mid distance)
  <out>_lod2.glb  lod0 decimated to ~--lod2 triangles (far fielders)

Kept separate (not merged): 'Bat' and the ball (animated objects the game hides or uses as markers).
Usage: python3 make_game_lod.py --in batter_anim.glb --out /tmp/vqp/batter_game [--lod1 9000 --lod2 2500]
"""
import argparse, sys
import bpy

ap = argparse.ArgumentParser()
ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--lod1', type=int, default=9000); ap.add_argument('--lod2', type=int, default=2500)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

KEEP_SEPARATE = ('Bat', 'Ball', 'Icosphere')


def base_colour(m):
    if m is None or not m.use_nodes: return (0.8, 0.8, 0.8, 1.0)
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            c = n.inputs['Base Color'].default_value; return (c[0], c[1], c[2], 1.0)
    return (0.8, 0.8, 0.8, 1.0)


def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.inp)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    arm.data.pose_position = 'REST'; bpy.context.view_layer.update()      # bake attachments in the bind pose
    body = next(o for o in bpy.data.objects if o.type == 'MESH' and o.parent is arm and o.parent_type == 'OBJECT'
                and any(m.type == 'ARMATURE' for m in o.modifiers) and len(o.vertex_groups) > 20)
    parts = [o for o in bpy.data.objects if o.type == 'MESH' and o is not body and o.name.split('.')[0] not in KEEP_SEPARATE
             and (o.parent is arm)]
    before = {'objects': 1 + len(parts), 'tris': tris(body) + sum(tris(o) for o in parts),
              'materials': len({m.name for o in [body, *parts] for m in o.data.materials if m})}
    for o in [body, *parts]:
        # material colour -> per-corner vertex colour
        me = o.data
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        cols = [base_colour(m) for m in me.materials] or [(0.8, 0.8, 0.8, 1.0)]
        for p in me.polygons:
            c = cols[p.material_index] if p.material_index < len(cols) else cols[0]
            for li in p.loop_indices: col.data[li].color = c
    for o in parts:
        mw = o.matrix_world.copy()
        if o.parent_type == 'BONE':
            vg = o.vertex_groups.get(o.parent_bone) or o.vertex_groups.new(name=o.parent_bone)
            vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
        o.parent = None; o.matrix_world = mw
        for m in list(o.modifiers):                                          # bake solidify/bevel into the mesh
            if m.type != 'ARMATURE':
                bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=m.name)
        o.data.transform(mw); o.matrix_world.identity()
    # join into the body (body is in armature space with identity world transform after the glTF import)
    bmw = body.matrix_world.copy()
    for o in parts: o.data.transform(bmw.inverted())
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    body.select_set(True); bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    me = body.data; me.materials.clear()
    mat = bpy.data.materials.new('Cricketer'); mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.62
    vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
    me.materials.append(mat)
    for p in me.polygons: p.material_index = 0
    arm.data.pose_position = 'POSE'
    return arm, body, before


def export(path, arm, body):
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o is arm or o is body or o.name.split('.')[0] in KEEP_SEPARATE: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_animations=True,
                              export_skins=True, export_attributes=True, export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False)


arm, body, before = build()
reports = {'before': before}
for lvl, target in ((0, None), (1, args.lod1), (2, args.lod2)):
    if target:
        dec = body.modifiers.new('Decimate', 'DECIMATE'); dec.ratio = min(1.0, target / tris(body))
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.modifier_move_to_index(modifier='Decimate', index=0)
        bpy.ops.object.modifier_apply(modifier='Decimate')
    export(f'{args.out}_lod{lvl}.glb', arm, body)
    reports[f'lod{lvl}'] = {'tris': tris(body), 'materials': len(body.data.materials)}
print('GAMELOD', reports)
