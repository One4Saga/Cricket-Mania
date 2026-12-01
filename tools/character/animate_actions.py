"""
Cricket Mania — original action authoring (VQP-001), headless Blender.
  python3 animate_actions.py --blend /tmp/vqp/cricketer.blend --out /tmp/vqp/cricketer_anim.glb

Method (not hand-keyed joint angles): an action is described biomechanically —
  * foot contacts (where and when each foot is planted; planted feet do not move, so they cannot slide),
  * a pelvis path (position, height, yaw), spine flexion/side-bend/rotation distributed over five vertebrae,
  * a bowling-arm chain rather than a rigid radius: shoulder-girdle elevation/protraction (clavicle), a swing-plane
    angle for the upper arm, an elbow-flexion schedule with a small natural extension through the delivery window
    (SRC-059/060), wrist cocking before release and a flexion snap through it, forearm pronation and finger roll after it,
and inverse kinematics solves the limbs. Everything is then baked to plain FK keyframes and the helpers removed.

Fast-bowling timings (right-arm, medians): back-foot contact -> front-foot contact 0.177 s, front-foot contact ->
release 0.112 s, release -> follow-through ground contact 0.262 s (PMC10798611, Table 1). Front leg: "flexor"
pattern (knee flexes ~15-20 deg after front-foot contact), the most common technique (59.5%, Portus, cited in
PMC12899921). All joint angles here are PROVISIONAL authoring choices pending video comparison (BMR-001).
"""
import bpy, json, sys, math
from mathutils import Vector, Matrix, Euler

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
BLEND = ARGS[ARGS.index('--blend') + 1]; OUT = ARGS[ARGS.index('--out') + 1]
FPS = 60
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene; scene.render.fps = FPS
arm = bpy.data.objects['Cricketer']; pb = arm.pose.bones
REST = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in arm.data.bones}
SHOULDER_H = REST['upperarm01.R'][0].z; PELVIS_H = REST['root'][0].z; ANKLE_H = REST['foot.L'][0].z
ARM_LEN = (REST['upperarm01.R'][0] - REST['wrist.R'][0]).length
UPPER = (REST['upperarm01.R'][0] - REST['lowerarm01.R'][0]).length
FORE = (REST['lowerarm01.R'][0] - REST['wrist.R'][0]).length
def reach(elbow_flex_deg):
    """Shoulder-to-wrist distance for a given elbow flexion (0 = fully straight)."""
    e = math.radians(elbow_flex_deg); return math.sqrt(UPPER**2 + FORE**2 + 2 * UPPER * FORE * math.cos(e))

def lerp(a, b, u): return a + (b - a) * u
def smooth(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def keyed(track, t):
    """Piecewise smooth interpolation through (time, value) keys (value: float or Vector)."""
    if t <= track[0][0]: return track[0][1]
    for (t0, v0), (t1, v1) in zip(track, track[1:]):
        if t <= t1: return lerp(v0, v1, smooth((t - t0) / (t1 - t0)))
    return track[-1][1]
def rotz(deg): return Matrix.Rotation(math.radians(deg), 3, 'Z')

def empty(name):
    e = bpy.data.objects.new(name, None); scene.collection.objects.link(e); e.empty_display_size = 0.08; return e

# --------------------------------------------------------------- IK rig helpers
IK = {}
for side in ('L', 'R'):
    for limb, end, chain, twist in (('leg', f'lowerleg02.{side}', 4, (f'upperleg02.{side}', f'lowerleg02.{side}')),
                                     ('arm', f'lowerarm02.{side}', 4, (f'upperarm02.{side}', f'lowerarm02.{side}'))):
        tgt, pole = empty(f'{limb}_{side}_target'), empty(f'{limb}_{side}_pole')
        c = pb[end].constraints.new('IK'); c.target = tgt; c.pole_target = pole; c.chain_count = chain
        c.pole_angle = math.radians(-90); c.use_tail = True
        for tb in twist: pb[tb].lock_ik_x = True; pb[tb].lock_ik_z = True   # twist bones only twist
        IK[(limb, side)] = (tgt, pole)
    foot_rot = empty(f'foot_{side}_rot')
    cr = pb[f'foot.{side}'].constraints.new('COPY_ROTATION'); cr.target = foot_rot
    IK[('footrot', side)] = foot_rot
look = empty('look_target')
dt = pb['head'].constraints.new('DAMPED_TRACK'); dt.target = look; dt.track_axis = 'TRACK_Z'; dt.influence = 0.45   # head bone +Z = face direction (checked: rest Z = -Y, toward the batter)

SPINE = [('spine05', 0.22), ('spine04', 0.22), ('spine03', 0.2), ('spine02', 0.2), ('spine01', 0.16)]
PELVIS_SHARE = 0.5    # PROPOSAL: about half of forward trunk inclination from pelvis/hip rotation (BIO-003)
PELVIS_SIGN = 1.0
def pose_body(pelvis, yaw_pelvis, yaw_shoulders, flex, side_bend, lean=0.0):
    """Root position/rotation and spine distribution (degrees). flex>0 bends forward; side_bend>0 to the left."""
    root = pb['root']
    root.rotation_mode = 'XYZ'
    # BIO-003: forward flexion is shared between the pelvis (rotating over the hips; the IK feet stay planted) and the
    # spine, rather than folding the spine alone. Backward lean (flex < 0) stays in the spine.
    pel = PELVIS_SHARE * max(0.0, flex)
    root.rotation_euler = Euler((math.radians(PELVIS_SIGN * (lean + pel)), 0, math.radians(yaw_pelvis)))
    flex = flex - pel
    # root location is relative to its rest head: move it so the pelvis follows the authored path
    rest = REST['root'][0]
    root.location = Vector((0, 0, 0))
    arm.matrix_world = Matrix.Identity(4)
    bpy.context.view_layer.update()
    want = pelvis - rest
    # root bone local axes: convert the world offset into the bone's rest frame
    m = arm.data.bones['root'].matrix_local.to_3x3()
    root.location = m.inverted() @ want
    twist = yaw_shoulders - yaw_pelvis
    for name, w in SPINE:
        b = pb[name]; b.rotation_mode = 'XYZ'
        # bone-local: X = flex (forward), Z = side bend, Y = axial twist (spine bones point up)
        b.rotation_euler = Euler((math.radians(flex * w), math.radians(twist * w), math.radians(-side_bend * w)))

def set_neutral_hands(grip_r=0.7, grip_l=0.25):
    for side, g in (('R', grip_r), ('L', grip_l)):
        for f in range(1, 6):
            for k in range(1, 4):
                b = pb[f'finger{f}-{k}.{side}']; b.rotation_mode = 'XYZ'
                curl = (35 if f > 1 else 20) * g * (1.0 if k > 1 else 0.7)
                b.rotation_euler = Euler((math.radians(curl), 0, 0))

# --------------------------------------------------------------- fast bowling (right-arm, over the wicket)
# Character runs toward -Y; its left is +X. Time t in seconds, release at t = 0.
T0, T1 = -1.20, 1.40
BFC, FFC, BR, FTGC = -0.289, -0.112, 0.0, 0.262
HEAD_LOOK = [(-1.20, 0.45), (BR, 0.5), (0.12, 0.8), (0.6, 0.75), (1.40, 0.5)]   # eyes stay toward the batter after release
CONTACTS = [   # (foot, t_on, t_off, x, y, yaw_deg)  yaw 0 = toes toward the batter (-Y); -90 = toes toward -X
    ('L', -1.30, -1.20, 0.16, 6.05, 0), ('R', -1.02, -0.93, -0.12, 4.55, 0), ('L', -0.74, -0.58, 0.14, 3.05, -10),
    ('R', BFC, -0.16, 0.08, 1.42, -75),          # back foot pushes off, then drags forward (see foot_state)          # back-foot contact: foot near parallel to the crease
    ('L', FFC, 0.33, 0.14, -0.05, -15),           # front-foot contact: long delivery stride (~1.47 m)
    ('R', FTGC, 0.37, 0.38, -1.72, 10), ('L', 0.56, 0.66, 0.88, -3.05, 18), ('R', 0.86, 0.97, 1.32, -4.10, 24),
    ('L', 1.16, 1.60, 1.70, -4.80, 28),
]
PELVIS = [  # (t, x, y, z, yaw_pelvis, yaw_shoulders, flex, side_bend, lean)
    (-1.20, 0.00, 6.25, PELVIS_H - 0.05, 0, 0, 8, 0, 0),
    (-0.90, 0.00, 4.65, PELVIS_H - 0.03, 0, -5, 8, 0, 0),
    (-0.62, 0.02, 3.25, PELVIS_H - 0.06, -15, -30, 6, 0, 0),
    (-0.42, 0.04, 2.15, PELVIS_H + 0.17, -45, -80, -4, -4, 0),      # bound: airborne, gathering, turning side-on
    (BFC, 0.06, 1.38, PELVIS_H - 0.07, -55, -100, -12, -8, 0),        # back-foot contact: leaning away, counter-rotated
    (FFC, 0.08, 0.55, PELVIS_H - 0.10, -35, -75, -4, 6, 0),           # front-foot contact: hips lead the shoulders
    (-0.05, 0.10, 0.30, PELVIS_H - 0.09, -12, -30, 4, 16, 0),
    (BR, 0.11, 0.16, PELVIS_H - 0.08, 5, 15, 10, 22, 0),               # release: chest-on, flexing and bending away
    (0.12, 0.14, -0.20, PELVIS_H - 0.20, 25, 45, 66, 18, 0),
    (0.19, 0.20, -0.62, PELVIS_H - 0.24, 28, 48, 78, 14, 0),           # trunk near horizontal over the braced front leg
    (FTGC, 0.30, -1.10, PELVIS_H - 0.22, 30, 50, 70, 10, 0),           # follow-through (VBR-002 R5, R6)
    (0.55, 0.65, -2.70, PELVIS_H - 0.10, 25, 35, 34, 4, 0),
    (0.86, 1.08, -3.80, PELVIS_H - 0.06, 22, 28, 18, 0, 0),
    (1.40, 1.70, -4.95, PELVIS_H - 0.02, 25, 25, 8, 0, 0),
]
# bowling-arm angle phi in the shoulder plane: 0 = hanging down, 90 = pointing forward, 180 = straight up, 270 = back.
BOWL_PHI = [(-1.20, None), (-0.55, None), (-0.40, 340), (BFC, 315), (FFC, 250), (-0.05, 214), (BR, 186), (0.08, 122),
            (0.15, 48), (FTGC, 15), (0.5, 10), (1.4, 5)]
FRONT_ARM = [  # (t, local offset of the left hand from the left shoulder, in the shoulder frame: +x out, -y forward, +z up)
    (-1.20, Vector((0.10, -0.25, -0.40))), (-0.90, Vector((0.10, 0.10, -0.45))), (-0.62, Vector((0.05, -0.30, -0.25))),
    (-0.42, Vector((-0.10, -0.25, 0.10))), (BFC, Vector((0.05, -0.45, 0.45))), (FFC, Vector((0.12, -0.55, 0.25))),
    (-0.04, Vector((0.22, -0.30, -0.15))), (BR, Vector((0.22, -0.05, -0.30))), (FTGC, Vector((0.25, 0.25, -0.35))),
    (0.8, Vector((0.15, 0.05, -0.50))), (1.4, Vector((0.12, -0.05, -0.50)))]
CARRY = [(-1.20, Vector((-0.02, -0.28, -0.22))), (-0.90, Vector((-0.02, -0.30, -0.18))), (-0.62, Vector((0.10, -0.28, 0.0))),
         (-0.48, Vector((0.14, -0.22, 0.12)))]   # ball carried near the chest, brought to the chin at the gather

# --- bowling-arm chain schedules (PROVISIONAL authoring values; BMR-001 §3) ---------------------------------------
# Elbow flexion (deg). Not held artificially constant: laboratory studies find most bowlers extend the elbow by a few
# degrees between upper arm horizontal and release (SRC-059: group means ~5-7 deg), and ICC review applies a measured
# 15 deg extension tolerance over that window (SRC-060) - something that cannot be judged by eye (SRC-062). This
# action extends ~6 deg (19 -> 13) through that window, a representative value, then flexes as the arm decelerates.
# It is an authoring value for one action family, not a universal constant or a legality measurement.
ELBOW = [(-0.48, 70.0), (-0.40, 45.0), (BFC, 22.0), (-0.20, 19.0), (FFC, 18.0), (-0.05, 15.5), (BR, 13.0), (0.06, 22.0),
         (0.16, 48.0), (FTGC, 62.0), (0.55, 50.0), (1.40, 32.0)]
# Wrist: + = extension (hand lagging behind the forearm in the swing direction). Cocked late in the upswing, snapped
# into flexion through release.
WRIST = [(-0.48, 10.0), (FFC, 22.0), (-0.04, 30.0), (BR, 5.0), (0.05, -30.0), (0.15, -20.0), (FTGC, -8.0), (1.40, 0.0)]
# Forearm pronation after release (deg, palm turns outward then back as the arm comes down past the left hip).
PRONATE = [(-0.02, 0.0), (0.10, 45.0), (FTGC, 75.0), (0.8, 50.0), (1.40, 25.0)]
# Shoulder girdle: elevation follows the arm overhead; retraction as the chest opens at FFC, protraction in the follow-through.
PROTRACT = [(-1.20, 0.0), (BFC, -6.0), (FFC, -12.0), (BR, 0.0), (0.10, 14.0), (FTGC, 20.0), (0.8, 8.0), (1.40, 3.0)]
GRIP = [(-1.20, 0.75), (-0.02, 0.75), (0.05, 0.20), (0.25, 0.35), (1.40, 0.45)]   # finger curl: grip -> roll off -> relax

def girdle_deltas(phi_deg, t):
    """(elevation, protraction) degrees for the right clavicle, in the trunk frame."""
    elev = 4.0 + 16.0 * max(0.0, -math.cos(math.radians(phi_deg))) if phi_deg is not None else 2.0
    return elev, keyed(PROTRACT, t)

def bone_delta(name, D):
    """Set a pose bone's basis so its armature-space orientation is pre-multiplied by D (3x3), given basis = I now."""
    b = pb[name]; M = b.matrix.to_3x3().normalized()
    b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (M.inverted() @ D @ M).to_quaternion()

LEG_REACH = (REST['upperleg01.R'][0] - REST['foot.R'][0]).length * 0.97
HIP_R_OFF = REST['upperleg01.R'][0] - REST['root'][0]
def foot_state(side, t):
    cs = [c for c in CONTACTS if c[0] == side]
    for c in cs:
        if c[1] <= t <= c[2]: return Vector((c[3], c[4], ANKLE_H)), c[5], True
    prev = max((c for c in cs if c[2] < t), key=lambda c: c[2], default=cs[0])
    nxt = min((c for c in cs if c[1] > t), key=lambda c: c[1], default=cs[-1])
    if prev is nxt: return Vector((prev[3], prev[4], ANKLE_H)), prev[5], True
    u = (t - prev[2]) / (nxt[1] - prev[2]); s = smooth(u)
    lift = 0.22 if not (side == 'L' and prev[1] < -0.6 and nxt[1] > -0.2) else 0.42   # knee drive in the bound
    if side == 'R' and prev[1] == BFC:
        # back leg after release: it trails high behind while the trunk flexes over the front leg, then sweeps
        # through (VBR-002 R5 10.75–11.25 s; R6 70.13–70.40 s). Horizontal progress lags, lift peaks early.
        # BIO-004: height peaks while the foot is still behind (momentum carries the leg up as the trunk folds over the
        # front leg), then the foot passes low under the body before landing - no deliberate knee lift.
        # timed from release, not push-off: toe drag until release, then the leg trails up behind as the trunk folds,
        # then passes low under the body to land (FTGC)
        v = (t - BR) / (nxt[1] - BR)
        if v <= 0: s, h = 0.0, 0.02
        else:
            s = smooth(v) ** 1.5
            h = 0.02 + 0.30 * math.sin(math.pi * min(1.0, v) ** 0.7) * (1.0 - s) ** 0.9
        p = Vector((lerp(prev[3], nxt[3], s), lerp(prev[4], nxt[4], s), ANKLE_H + h))
        # toe drag: the back foot cannot stay further behind the hip than the leg reaches, so it slides forward
        # along the ground behind the body (as in R5 10.4-10.6) instead of being hauled into the air by the IK.
        hip = body_at(t)[0] + rotz(body_at(t)[1]) @ HIP_R_OFF
        d = p - hip; horiz = Vector((d.x, d.y, 0.0)); dz = p.z - hip.z
        max_h = math.sqrt(max(0.0, (LEG_REACH ** 2) - dz * dz))
        if horiz.length > max_h: p = hip + horiz.normalized() * max_h + Vector((0, 0, dz))
        return p, lerp(prev[5], nxt[5], s), False
    p = Vector((lerp(prev[3], nxt[3], s), lerp(prev[4], nxt[4], s), ANKLE_H + lift * math.sin(math.pi * u)))
    return p, lerp(prev[5], nxt[5], s), False

def body_at(t):
    rows = PELVIS
    def track(i): return [(r[0], r[i]) for r in rows]
    p = Vector((keyed(track(1), t), keyed(track(2), t), keyed(track(3), t)))
    return p, keyed(track(4), t), keyed(track(5), t), keyed(track(6), t), keyed(track(7), t), keyed(track(8), t)

def shoulder_world(side):
    b = pb[f'upperarm01.{side}']; return arm.matrix_world @ b.head

events = {'BFC': BFC, 'FFC': FFC, 'BR': BR, 'FTGC': FTGC}
frames = list(range(0, int(round((T1 - T0) * FPS)) + 1))
release_frame = int(round((BR - T0) * FPS))
markers = {'fps': FPS, 'start_t': T0, 'events': {k: int(round((v - T0) * FPS)) for k, v in events.items()},
           'contacts': [{'foot': c[0], 'on': int(round((max(c[1], T0) - T0) * FPS)), 'off': int(round((min(c[2], T1) - T0) * FPS)),
                         'pos': [c[3], c[4], 0.0], 'yaw': c[5]} for c in CONTACTS],
           'frame': 'Blender Z-up metres; three.js = (x, z, -y)',
           'sources': {'timing': 'PMC10798611 Table 1 (right-arm medians)', 'front_leg': 'PMC12899921 (Portus classification)'}}

action = bpy.data.actions.new('fast_bowl_rh'); arm.animation_data_create(); arm.animation_data.action = action
set_neutral_hands(0.75, 0.25)
for f in frames:
    t = T0 + f / FPS
    scene.frame_set(0)
    p, yp, ys, flex, sb, lean = body_at(t)
    pose_body(p, yp, ys, flex, sb, lean)
    bpy.context.view_layer.update()
    for side in ('L', 'R'):
        fp, yaw, planted = foot_state(side, t)
        tgt, pole = IK[('leg', side)]
        tgt.location = fp
        fwd = rotz(yaw) @ Vector((0, -1, 0))
        knee = (fp + p) / 2
        pole.location = knee + fwd * 1.2 + Vector((0, 0, 0.1))
        IK[('footrot', side)].rotation_euler = Euler((0, 0, math.radians(yaw)))
    # shoulder girdle (in the trunk frame), then read the posed shoulders
    phis = [(k, v) for k, v in BOWL_PHI if v is not None]
    phi_now = keyed(phis, t) if t > -0.48 else None
    for n in ('clavicle.R', 'wrist.R'):
        pb[n].rotation_mode = 'QUATERNION'; pb[n].rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    elev, prot = girdle_deltas(phi_now, t)
    trunk = rotz(ys)
    D = trunk @ (Matrix.Rotation(math.radians(prot), 3, 'Z') @ Matrix.Rotation(math.radians(elev), 3, 'Y')) @ trunk.inverted()
    bone_delta('clavicle.R', D)
    bpy.context.view_layer.update()
    sR, sL = shoulder_world('R'), shoulder_world('L')
    frame_sh = rotz(ys)
    # bowling arm
    if t <= -0.48:
        off = keyed(CARRY, t); hand = sR + frame_sh @ Vector((off.x, off.y, off.z))
    else:
        phi = math.radians(keyed(phis, t))
        L = reach(keyed(ELBOW, t)) * 0.998
        # in the shoulder plane (local y forward is -Y, z up); tilt by the trunk side-bend so the arm passes near vertical
        local = Vector((0.0, -math.sin(phi) * L, -math.cos(phi) * L))
        local = Matrix.Rotation(math.radians(sb * 0.6), 3, 'Y') @ local
        # unfold from the chest carry over ~0.16 s rather than snapping (gather: arms separate before the bound peaks)
        if t < -0.32: local = local.lerp(Vector(keyed(CARRY, -0.48)), smooth((-0.32 - t) / 0.16))
        hand = sR + frame_sh @ local
    tR, pR = IK[('arm', 'R')]; tR.location = hand
    pR.location = sR + frame_sh @ Vector((-0.4, 0.6, -0.3))
    offL = keyed(FRONT_ARM, t); tL, pL = IK[('arm', 'L')]; tL.location = sL + frame_sh @ offL
    pL.location = sL + frame_sh @ Vector((0.5, 0.4, -0.4))
    look.location = Vector((0.0, -22.0, 1.7))
    dt.influence = keyed(HEAD_LOOK, t); dt.keyframe_insert('influence', frame=f)
    # distal chain: needs the solved arm, so evaluate the IK now with the wrist at identity
    bpy.context.view_layer.update()
    if t > -0.48:
        Mw = arm.matrix_world.to_3x3()
        elbow_p = arm.matrix_world @ pb['lowerarm01.R'].head; wrist_p = arm.matrix_world @ pb['wrist.R'].head
        fore_axis = (wrist_p - elbow_p).normalized()
        swing_n = (frame_sh @ Matrix.Rotation(math.radians(sb * 0.6), 3, 'Y') @ Vector((1, 0, 0))).normalized()
        # +rotation about swing_n advances the hand along the swing (phi decreases), so extension (lag) is negative
        Dw = Matrix.Rotation(math.radians(-keyed(WRIST, t)), 3, swing_n) @ \
             Matrix.Rotation(math.radians(-keyed(PRONATE, t)), 3, fore_axis)
        bone_delta('wrist.R', Mw.inverted() @ Dw @ Mw)
    g = keyed(GRIP, t)
    for fi in range(1, 6):
        for k in range(1, 4):
            b = pb[f'finger{fi}-{k}.R']; curl = (35 if fi > 1 else 20) * g * (1.0 if k > 1 else 0.7)
            b.rotation_euler = Euler((math.radians(curl), 0, 0))
    for obj in [o for o in scene.objects if o.type == 'EMPTY']:
        obj.keyframe_insert('location', frame=f); obj.keyframe_insert('rotation_euler', frame=f)
    for name in ['root'] + [n for n, _ in SPINE]:
        pb[name].keyframe_insert('location' if name == 'root' else 'rotation_euler', frame=f)
        if name == 'root': pb[name].keyframe_insert('rotation_euler', frame=f)
    for b in pb:
        if b.name.startswith('finger'): b.keyframe_insert('rotation_euler', frame=f)
    for n in ('clavicle.R', 'wrist.R'): pb[n].keyframe_insert('rotation_quaternion', frame=f)

# bake IK/constraints to plain FK keys, then remove helpers
scene.frame_start, scene.frame_end = frames[0], frames[-1]
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='SELECT')
bpy.ops.nla.bake(frame_start=frames[0], frame_end=frames[-1], only_selected=True, visual_keying=True,
                 clear_constraints=True, use_current_action=True, bake_types={'POSE'})
bpy.ops.object.mode_set(mode='OBJECT')
for o in [o for o in scene.objects if o.type == 'EMPTY']: bpy.data.objects.remove(o)

# measure what was produced (validation data for the review page and BMR-001)
def world(b): return arm.matrix_world @ pb[b].head
def tailw(b): return arm.matrix_world @ pb[b].tail
ball_obj = scene.objects.get('Ball')
def incl(v):   # inclination from vertical, degrees
    return math.degrees(math.atan2(math.hypot(v.x, v.y), v.z))
def between(a, b): return math.degrees(a.angle(b))
def seg_up(b):
    """The bone's standing 'up' direction carried into the current pose (armature space ~ world here)."""
    R = pb[b].matrix.to_3x3() @ arm.data.bones[b].matrix_local.to_3x3().inverted()
    return (R @ Vector((0, 0, 1))).normalized()
def gaze_down():
    """Degrees the face direction points below horizontal (rest face direction is -Y; the head bone's rotation from rest)."""
    R = pb['head'].matrix.to_3x3() @ arm.data.bones['head'].matrix_local.to_3x3().inverted()
    face = (R @ Vector((0, -1, 0))).normalized(); return math.degrees(math.asin(max(-1, min(1, -face.z))))
def posture():
    """Trunk decomposition (BIO-003), each segment relative to its standing orientation:
    pelvis = root bone; lumbar = root->spine03; thoracic = spine03->neck01; hip = front (left) thigh vs pelvis."""
    up_p, up_l, up_t = seg_up('root'), seg_up('spine03'), seg_up('neck01')
    return {'pelvisTilt': incl(up_p), 'lumbarFlex': between(up_p, up_l), 'thoracicFlex': between(up_l, up_t),
            'torsoIncl': incl(up_t), 'pelvisFwd': -up_p.y, 'frontHipRot': between(up_p, seg_up('upperleg01.L')), 'gazeDown': gaze_down()}
measures = []
for f in frames:
    scene.frame_set(f)
    measures.append({'f': f, 'wristR': list(world('wrist.R')), 'footL': list(world('foot.L')), 'footR': list(world('foot.R')),
                     'kneeL': list(world('lowerleg01.L')), 'hipL': list(world('upperleg01.L')), 'pelvis': list(world('root')), 'shoulderR': list(world('upperarm01.R')), 'headB': list(world('head')),
                     'elbowR': list(world('lowerarm01.R')), 'handR': list(world('finger3-1.R')), 'thumbR': list(world('finger1-3.R')),
                     'fingertipR': list(tailw('finger3-3.R')), 'ballC': list(ball_obj.matrix_world.translation) if ball_obj else None,
                     'posture': {k: round(v, 2) for k, v in posture().items()}})
scene.frame_set(release_frame)
markers['release_point'] = list(world('wrist.R'))   # wrist joint centre (kept for the viewer)
markers['release'] = {'wristJoint': list(world('wrist.R')), 'handMCP3': list(world('finger3-1.R')), 'fingertip3': list(tailw('finger3-3.R')),
                      'ballCentre': list(ball_obj.matrix_world.translation) if ball_obj else None}
markers['measures'] = measures
json.dump(markers, open(OUT.replace('.glb', '_markers.json'), 'w'))
arm.animation_data.action.name = 'fast_bowl_rh'
track = arm.animation_data.nla_tracks.new(); track.name = 'fast_bowl_rh'; track.strips.new('fast_bowl_rh', 0, arm.animation_data.action)
arm.animation_data.action = None
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS',
                          export_skins=True, export_yup=True, export_force_sampling=True, export_frame_range=False)
print('ANIMATED', json.dumps({'frames': len(frames), 'release_frame': release_frame, 'release_point': markers['release_point']}))
