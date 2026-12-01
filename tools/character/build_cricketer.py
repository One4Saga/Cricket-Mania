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

# ---------------------------------------------------------------- batter equipment (VQP-001 batter, original designs)
if VARIANT == 'batter':
    import bmesh as _bm
    SHELL = mat('HelmetShell', (0.10, 0.17, 0.34), 0.35)
    GRILLE = mat('Grille', (0.62, 0.64, 0.66), 0.3)
    PAD = mat('Pads', (0.93, 0.93, 0.90), 0.75)
    STRAP = mat('PadStraps', (0.80, 0.80, 0.78), 0.8)
    GLOVE = mat('Gloves', (0.92, 0.92, 0.90), 0.7)
    WILLOW = mat('Willow', (0.83, 0.70, 0.50), 0.55)
    GRIP = mat('BatGrip', (0.15, 0.15, 0.17), 0.85)
    me.materials.append(GLOVE); gi = len(me.materials) - 1
    # Gloves: the hand skin becomes a padded glove (deforms with the fingers), plus a gauntlet cuff on the wrist.
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
    hand = {v.index for v in bm.verts if dominant.get(v.index, '').startswith(('finger', 'wrist'))}
    for f in bm.faces:
        if sum(1 for v in f.verts if v.index in hand) >= len(f.verts) - 1: f.material_index = gi
    for v in bm.verts:
        if v.index in hand: v.co += v.normal * 0.010
    bm.to_mesh(me); bm.free(); me.update()
    for side in ('L', 'R'):
        w0, _ = J[f'wrist.{side}']; e0, _ = J[f'lowerarm02.{side}']; ax = (w0 - e0).normalized()
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.047, depth=0.085)
        cuff = bpy.context.active_object; cuff.name = f'GloveCuff.{side}'
        cuff.rotation_mode = 'QUATERNION'; cuff.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(ax)
        cuff.location = w0 - ax * 0.03; cuff.data.materials.append(GLOVE)
        for pg in cuff.data.polygons: pg.use_smooth = True
        bpy.context.view_layer.update(); attach(cuff, f'lowerarm02.{side}')

    def pad_mesh(name, a, b, r0, r1, span=110, ribs=7):
        """A quilted half-shell around the segment a->b (front = -Y), with vertical bolsters (canes)."""
        axis = (b - a); L = axis.length; axis.normalize()
        fwd = Vector((0, -1, 0)); fwd = (fwd - axis * fwd.dot(axis)).normalized(); side_v = axis.cross(fwd)
        bm = _bm.new(); rows, cols = 14, 28; grid = []
        for i in range(rows + 1):
            u = i / rows; r = r0 + (r1 - r0) * u; row = []
            for j in range(cols + 1):
                ang = math.radians(-span + 2 * span * j / cols)
                bump = 0.009 * abs(math.sin(ang * ribs * math.pi / math.radians(2 * span) * 2))
                rr = r + bump
                p = a + axis * (u * L) + fwd * (math.cos(ang) * rr) + side_v * (math.sin(ang) * rr)
                row.append(bm.verts.new(p))
            grid.append(row)
        for i in range(rows):
            for j in range(cols): bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
        m = bpy.data.meshes.new(name); bm.to_mesh(m); bm.free()
        o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
        sol = o.modifiers.new('Solidify', 'SOLIDIFY'); sol.thickness = 0.018; sol.offset = 1
        o.data.materials.append(PAD)
        for pg in o.data.polygons: pg.use_smooth = True
        return o
    for side in ('L', 'R'):
        knee, _ = J[f'lowerleg01.{side}']; ankle, _ = J[f'foot.{side}']; hip, _ = J[f'upperleg02.{side}']
        shin = pad_mesh(f'PadShin.{side}', ankle + Vector((0, -0.01, 0.06)), knee + Vector((0, 0, 0.02)), 0.072, 0.088)
        attach(shin, f'lowerleg01.{side}')
        roll = pad_mesh(f'PadKnee.{side}', knee + Vector((0, 0, 0.02)), knee + Vector((0, 0, 0.13)), 0.095, 0.092, span=100, ribs=4)
        attach(roll, f'lowerleg01.{side}')
        flap = pad_mesh(f'PadThigh.{side}', knee + Vector((0, 0, 0.13)), knee + (hip - knee).normalized() * 0.26, 0.090, 0.085, span=70, ribs=3)
        attach(flap, f'upperleg02.{side}')
        for zf in (0.25, 0.55, 0.82):                                   # straps around the calf
            p = ankle + (knee - ankle) * zf
            bpy.ops.mesh.primitive_torus_add(major_radius=0.074, minor_radius=0.006, major_segments=24, minor_segments=6)
            st = bpy.context.active_object; st.name = f'PadStrap.{side}'; st.location = p + Vector((0, 0.012, 0)); st.data.materials.append(STRAP)
            bpy.context.view_layer.update(); attach(st, f'lowerleg01.{side}')

    # Helmet: a shell over the skull with ear guards, a short peak and a steel grille in front of the face.
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1)
    sh = bpy.context.active_object; sh.name = 'HelmetShell'
    for v in sh.data.vertices:
        cut = -0.55 if v.co.y > -0.2 else -0.05                      # deeper at the back and sides, open at the face
        if v.co.z < cut: v.co.z = cut
    sh.scale = (0.112, 0.126, 0.118); bpy.ops.object.transform_apply(scale=True)
    sh.location = skull + Vector((0, 0.008, 0.008)); sh.data.materials.append(SHELL)
    m_ = sh.modifiers.new('Solidify', 'SOLIDIFY'); m_.thickness = 0.008
    for pg in sh.data.polygons: pg.use_smooth = True
    bpy.context.view_layer.update(); attach(sh, 'head')
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=0.006)
    pk = bpy.context.active_object; pk.name = 'HelmetPeak'
    for v in pk.data.vertices:
        if v.co.y > 0: v.co.y = 0
    pk.scale = (0.10, 0.05, 1); bpy.ops.object.transform_apply(scale=True)
    pk.location = skull + Vector((0, -0.118, 0.005)); pk.rotation_euler = (math.radians(-8), 0, 0); pk.data.materials.append(SHELL)
    bpy.context.view_layer.update(); attach(pk, 'head')
    face_c = skull + Vector((0, -0.02, -0.07))
    for k, dz in enumerate((0.035, -0.005, -0.045, -0.085)):        # four horizontal bars, arcs around the face
        bpy.ops.mesh.primitive_torus_add(major_radius=0.128 - 0.006 * k, minor_radius=0.0045, major_segments=32, minor_segments=6)
        bar = bpy.context.active_object; bar.name = f'GrilleBar{k}'
        bmb = _bm.new(); bmb.from_mesh(bar.data)
        _bm.ops.delete(bmb, geom=[v for v in bmb.verts if v.co.y > -0.03], context='VERTS')   # keep the front arc only
        bmb.to_mesh(bar.data); bmb.free()
        bar.location = face_c + Vector((0, 0.0, dz)); bar.data.materials.append(GRILLE)
        bpy.context.view_layer.update(); attach(bar, 'head')
    for sx in (-0.03, 0.03):                                          # two vertical bars joining them
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.0045, depth=0.13)
        vb = bpy.context.active_object; vb.name = 'GrilleUpright'
        vb.location = face_c + Vector((sx, -0.124, -0.025)); vb.data.materials.append(GRILLE)
        bpy.context.view_layer.update(); attach(vb, 'head')

    # Bat (not skinned): origin at the hands point, matching the simulation's BAT geometry exactly:
    # handle top +0.10 m, splice at -0.30 m, toe at -0.86 m along local -Z; blade 108 mm wide (Law 5 maximum);
    # face toward local -Y. Overall length 0.96 m (Law 5 limit 0.965 m).
    bpy.ops.mesh.primitive_cube_add(size=1)
    blade = bpy.context.active_object; blade.name = 'BatBlade'
    blade.scale = (0.106, 0.036, 0.56); bpy.ops.object.transform_apply(scale=True)
    blade.location = (0, 0, -0.58); bpy.ops.object.transform_apply(location=True)   # origin stays at the hands point
    bv = blade.modifiers.new('Bevel', 'BEVEL'); bv.width = 0.012; bv.segments = 3
    bpy.ops.object.modifier_apply(modifier='Bevel')
    bmb = _bm.new(); bmb.from_mesh(blade.data)
    for v in bmb.verts:                                               # back profile: a central spine, thinner edges
        if v.co.y > 0:
            v.co.y = 0.004 + 0.034 * max(0.0, 1 - (abs(v.co.x) / 0.053) ** 2) * (0.55 + 0.45 * math.sin(math.pi * min(1, max(0, (-(v.co.z + 0.30) + 0.0)) / 0.56)))
    bmb.to_mesh(blade.data); bmb.free(); blade.data.materials.append(WILLOW)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.016, depth=0.42)
    handle = bpy.context.active_object; handle.name = 'BatHandle'; handle.location = (0, 0.006, -0.10); handle.data.materials.append(GRIP)
    bpy.ops.object.transform_apply(location=True)
    for o_ in (blade, handle):
        for pg in o_.data.polygons: pg.use_smooth = o_ is handle
    bpy.ops.object.select_all(action='DESELECT'); blade.select_set(True); handle.select_set(True)
    bpy.context.view_layer.objects.active = blade; bpy.ops.object.join(); blade.name = 'Bat'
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
