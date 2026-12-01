"""
Cricket Mania — original cricketer character build (VQP-001).

Builds a rigged, skinned cricketer in Blender (headless, `python3 build_cricketer.py --out file.glb`) from the
MakeHuman base mesh, skeleton and skin weights. Those assets are CC0 1.0 (MakeHuman LICENSE.md §C,
LICENSE.ASSETS.md); no MakeHuman program code is used. Shape, rig reduction, clothing, equipment and all
animation are original to Cricket Mania. Provenance: docs/development/ASSET-PROVENANCE.md.

Frames: MakeHuman OBJ is Y-up, decimetres. Converted to Blender Z-up metres: (x, y, z)obj -> (x, -z, y) / 10.
The character faces -Y in Blender (+Z in glTF / Three.js). Its LEFT is +X.
"""
import bpy, json, sys, os, math
from mathutils import Vector

MH = os.environ.get('MH_DATA', '/tmp/mh/makehuman/data')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = ARGS[ARGS.index('--out') + 1] if '--out' in ARGS else '/tmp/cricketer.glb'
VARIANT = ARGS[ARGS.index('--variant') + 1] if '--variant' in ARGS else 'bowler'

# ---------------------------------------------------------------- mesh + shape
def read_obj(path):
    verts, faces, cur = [], {}, None
    for line in open(path):
        if line.startswith('v '):
            verts.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('g '):
            cur = line.split()[1]; faces.setdefault(cur, [])
        elif line.startswith('f '):
            faces[cur].append([int(p.split('/')[0]) - 1 for p in line.split()[1:]])
    return verts, faces

def apply_target(verts, rel, w):
    if w == 0: return
    for line in open(os.path.join(MH, 'targets', rel)):
        if not line.strip() or line[0] == '#': continue
        i, dx, dy, dz = line.split()
        v = verts[int(i)]; v[0] += w * float(dx); v[1] += w * float(dy); v[2] += w * float(dz)

verts, groups = read_obj(os.path.join(MH, '3dobjs', 'base.obj'))
# Athletic adult male, mixed ancestry (equal thirds, as MakeHuman's own default), tall-ish, ideal proportions.
SHAPE = [
    ('macrodetails/universal-male-young-maxmuscle-averageweight.target', 0.55),
    ('macrodetails/universal-male-young-averagemuscle-averageweight.target', 0.45),
    ('macrodetails/african-male-young.target', 1 / 3), ('macrodetails/asian-male-young.target', 1 / 3),
    ('macrodetails/caucasian-male-young.target', 1 / 3),
    ('macrodetails/height/male-young-maxmuscle-averageweight-maxheight.target', 0.55 * 0.18),
    ('macrodetails/height/male-young-averagemuscle-averageweight-maxheight.target', 0.45 * 0.18),
    ('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions.target', 0.55 * 0.6),
    ('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions.target', 0.45 * 0.6),
]
for rel, w in SHAPE: apply_target(verts, rel, w)
conv = lambda v: Vector((v[0] * 0.1, -v[2] * 0.1, v[1] * 0.1))
P = [conv(v) for v in verts]

body_faces = groups['body']
used = sorted({i for f in body_faces for i in f})
remap = {old: new for new, old in enumerate(used)}
minz = min(P[i].z for i in used)
for p in P: p.z -= minz                      # feet on the ground
height = max(P[i].z for i in used)

# ---------------------------------------------------------------- skeleton (reduced to a runtime rig)
skel = json.load(open(os.path.join(MH, 'rigs', 'default.mhskel')))
def joint(name):
    idx = skel['joints'][name]
    return sum((P[i] for i in idx), Vector()) / len(idx)

KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'head']
for s in ('L', 'R'):
    KEEP += [f'clavicle.{s}', f'shoulder01.{s}', f'upperarm01.{s}', f'upperarm02.{s}', f'lowerarm01.{s}', f'lowerarm02.{s}', f'wrist.{s}']
    KEEP += [f'finger{f}-{k}.{s}' for f in range(1, 6) for k in range(1, 4)]
    KEEP += [f'pelvis.{s}', f'upperleg01.{s}', f'upperleg02.{s}', f'lowerleg01.{s}', f'lowerleg02.{s}', f'foot.{s}', f'toe1-1.{s}']
KEEP_SET = set(KEEP)
bones = skel['bones']
def kept_ancestor(name):
    while name not in KEEP_SET:
        name = bones[name]['parent']
    return name
def kept_parent(name):
    p = bones[name]['parent']
    return None if p is None else kept_ancestor(p)

bpy.ops.wm.read_factory_settings(use_empty=True)
arm_data = bpy.data.armatures.new('CricketerRig')
arm = bpy.data.objects.new('Cricketer', arm_data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
for name in KEEP:
    b = bones[name]
    eb = arm_data.edit_bones.new(name)
    eb.head = joint(b['head']); eb.tail = joint(b['tail'])
    if (eb.tail - eb.head).length < 1e-3: eb.tail = eb.head + Vector((0, 0, 0.05))
for name in KEEP:
    p = kept_parent(name)
    if p: arm_data.edit_bones[name].parent = arm_data.edit_bones[p]
# Consistent rolls (limbs bend about local X), so authored rotations mean the same on both sides.
bpy.ops.armature.select_all(action='SELECT')
bpy.ops.armature.calculate_roll(type='GLOBAL_NEG_Y')
for name in KEEP:
    if name.startswith(('finger', 'wrist', 'metacarpal')): arm_data.edit_bones[name].select = True
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- skin mesh + merged weights
me = bpy.data.meshes.new('CricketerBody')
me.from_pydata([P[i] for i in used], [], [[remap[i] for i in f] for f in body_faces])
me.update()
body = bpy.data.objects.new('CricketerBody', me)
bpy.context.scene.collection.objects.link(body)
for poly in me.polygons: poly.use_smooth = True

W = json.load(open(os.path.join(MH, 'rigs', 'default_weights.mhw')))['weights']
acc = {}
for bname, pairs in W.items():
    tgt = kept_ancestor(bname) if bname in bones else 'head'
    if bname.startswith('breast'): tgt = 'spine02'
    for vi, w in pairs:
        if vi in remap: acc.setdefault((remap[vi], tgt), 0.0); acc[(remap[vi], tgt)] += w
vg = {n: body.vertex_groups.new(name=n) for n in KEEP}
per_vertex = {}
for (vi, b), w in acc.items(): per_vertex.setdefault(vi, []).append((w, b))
dominant = {}
for vi, lst in per_vertex.items():
    lst.sort(reverse=True); lst = lst[:4]; s = sum(w for w, _ in lst) or 1
    for w, b in lst: vg[b].add([vi], w / s, 'REPLACE')
    dominant[vi] = lst[0][1]
body.parent = arm
mod = body.modifiers.new('Armature', 'ARMATURE'); mod.object = arm

# ---------------------------------------------------------------- clothing by region (one mesh, shared materials)
def mat(name, rgb, rough=0.8):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']; bsdf.inputs['Base Color'].default_value = (*rgb, 1); bsdf.inputs['Roughness'].default_value = rough
    return m
SKIN = mat('Skin', (0.52, 0.36, 0.25), 0.55)
SHIRT = mat('Whites_Shirt', (0.86, 0.85, 0.80), 0.9)
TROUSERS = mat('Whites_Trousers', (0.82, 0.81, 0.76), 0.9)
SHOES = mat('Shoes', (0.92, 0.92, 0.92), 0.6)
for m in (SKIN, SHIRT, TROUSERS, SHOES): me.materials.append(m)
J = {n: (arm.data.bones[n].head_local.copy(), arm.data.bones[n].tail_local.copy()) for n in KEEP}
neck_z = J['neck01'][0].z - 0.015                                   # collar line just below the neck joint
def sleeve_cut(side):                                              # half sleeve: 45% of the way down the upper arm
    h, _ = J[f'upperarm01.{side}']; e, _ = J[f'lowerarm01.{side}']; return h + (e - h) * 0.55, (e - h).normalized()
SLEEVE = {s_: sleeve_cut(s_) for s_ in ('L', 'R')}
ankle_z = {s_: J[f'foot.{s_}'][0].z + 0.035 for s_ in ('L', 'R')}
def region_of(vi):
    co = me.vertices[vi].co; b = dominant.get(vi, 'root')
    if b.startswith(('head', 'neck')): return 0 if co.z > neck_z else 1
    if b.startswith(('finger', 'wrist', 'lowerarm')): return 0
    if b.startswith(('upperarm', 'shoulder', 'clavicle')):
        side = 'L' if co.x > 0 else 'R'; c, d = SLEEVE[side]
        return 1 if (co - c).dot(d) < 0 else 0
    if b.startswith(('foot', 'toe')): return 3
    if b.startswith(('lowerleg',)):
        side = 'L' if co.x > 0 else 'R'; return 3 if co.z < ankle_z[side] else 2
    if b.startswith(('upperleg', 'pelvis')): return 2
    if b == 'root': return 2 if co.z < 0.53 * height else 1
    return 1
vreg = [region_of(v.index) for v in me.vertices]
for poly in me.polygons:
    votes = {}
    for v in poly.vertices: votes[vreg[v]] = votes.get(vreg[v], 0) + 1
    poly.material_index = max(votes, key=votes.get)
# Loose cricket whites without extra geometry: smooth away muscle definition under cloth, then push it out a little.
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
cloth = [v for v in bm.verts if vreg[v.index] in (1, 2)]
for _ in range(6):
    newpos = {}
    for v in cloth:
        nb = [e.other_vert(v).co for e in v.link_edges]
        if nb: newpos[v] = v.co.lerp(sum(nb, Vector()) / len(nb), 0.5)
    for v, c in newpos.items(): v.co = c
bm.normal_update()
for v in cloth:
    v.co += v.normal * (0.022 if vreg[v.index] == 2 else 0.016)
bm.to_mesh(me); bm.free(); me.update()

# ---------------------------------------------------------------- equipment (rigid, parented to bones)
def attach(o, bone):
    mw = o.matrix_world.copy()
    o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone
    bpy.context.view_layer.update(); o.matrix_world = mw

def box(name, size, material, bone, offset=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bm = o.modifiers.new('Bevel', 'BEVEL'); bm.width = bevel; bm.segments = 2
    o.data.materials.append(material)
    pb = arm.data.bones[bone]
    o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone
    o.matrix_parent_inverse.identity()
    o.location = Vector(offset) + Vector((0, -pb.length, 0))   # bone-parented objects sit at the tail; move to head + offset
    return o
CAP = mat('Cap', (0.11, 0.31, 0.48), 0.7)
head_top = J['head'][1]; head_base = J['head'][0]
skull = head_base + (head_top - head_base) * 0.62
if VARIANT in ('bowler', 'fielder'):
    # Cap: a crown hugging the skull and a peak (original, generic shape)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1)
    cap = bpy.context.active_object; cap.name = 'Cap'
    for v in cap.data.vertices:                                   # keep the upper half only (a dome)
        if v.co.z < -0.15: v.co.z = -0.15
    cap.scale = (0.103, 0.118, 0.085); bpy.ops.object.transform_apply(scale=True)
    cap.location = skull + Vector((0, 0.006, 0.012)); cap.data.materials.append(CAP)
    for p in cap.data.polygons: p.use_smooth = True
    bpy.context.view_layer.update(); attach(cap, 'head')
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=0.008)
    peak = bpy.context.active_object; peak.name = 'CapPeak'
    for v in peak.data.vertices:                                  # a half disc in front of the forehead
        if v.co.y > 0: v.co.y = 0
    peak.scale = (0.095, 0.085, 1); bpy.ops.object.transform_apply(scale=True)
    peak.location = skull + Vector((0, -0.075, -0.005)); peak.rotation_euler = (math.radians(-10), 0, 0)
    peak.data.materials.append(CAP); bpy.context.view_layer.update(); attach(peak, 'head')
BALL = mat('Ball', (0.55, 0.05, 0.06), 0.35)
if VARIANT == 'bowler':
    # 22.4-22.9 cm circumference (Law 4) -> radius ~3.6 cm; held in the fingers of the right hand
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.036)
    ball = bpy.context.active_object; ball.name = 'Ball'; ball.data.materials.append(BALL)
    for p in ball.data.polygons: p.use_smooth = True
    f2, f3 = J['finger2-2.R'], J['finger3-2.R']
    palm = (f2[0] + f3[0]) / 2
    ball.location = palm + Vector((0, -0.03, -0.01)); bpy.context.view_layer.update(); attach(ball, 'wrist.R')

# ---------------------------------------------------------------- report + save the rest pose for the animation stage
info = {
    'height_m': round(height, 3), 'bones': len(KEEP), 'body_verts': len(me.vertices), 'body_tris': sum(len(p.vertices) - 2 for p in me.polygons),
    'rest': {n: [list(arm.data.bones[n].head_local), list(arm.data.bones[n].tail_local)] for n in KEEP},
}
json.dump(info, open(OUT.replace('.glb', '.json'), 'w'), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend'))
if '--no-export' not in ARGS:
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_skins=True, export_animations=True,
                              export_apply=False, export_yup=True)
print('BUILT', json.dumps({k: v for k, v in info.items() if k != 'rest'}))
