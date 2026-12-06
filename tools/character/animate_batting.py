"""
Cricket Mania — batting key poses for the equipped batter (VQP-001 batter, first pass).

Right-handed batter, side-on, facing a bowler at -Y. Sequence: stance -> trigger -> backlift -> forward defence -> hold.
The bat is a separate rigid object whose transform is authored (hands point, toe point, face direction) exactly as the
simulation describes the bat (BAT: hands point; toe 0.86 m along the blade; face normal). Both hands are then
solved onto the handle with IK, and the hands-to-handle error is measured every frame (two-handed grip check).

References (VBR-002): R11 front-on nets forward defence (stance, backlift, head over front knee, handle ahead of
blade, high top-hand elbow). Values are authoring choices (PROPOSAL), not measurements.

Usage: python3 animate_batting.py --blend batter.blend --out batter_anim.glb
"""
import bpy, json, math, sys
from mathutils import Vector, Matrix, Euler, Quaternion

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
BLEND = ARGS[ARGS.index('--blend') + 1]; OUT = ARGS[ARGS.index('--out') + 1]
SHOT = ARGS[ARGS.index('--shot') + 1] if '--shot' in ARGS else 'defence'   # defence | drive | backdef
FPS = 60
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene; scene.render.fps = FPS
arm = bpy.data.objects['Cricketer']; pb = arm.pose.bones; bat = bpy.data.objects['Bat']
REST = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in arm.data.bones}
PELVIS_H = REST['root'][0].z; ANKLE_H = REST['foot.L'][0].z

def world(b): return arm.matrix_world @ pb[b].head
def tail(b): return arm.matrix_world @ pb[b].tail
def lerp(a, b, u): return a + (b - a) * u
def smooth(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def keyed(track, t):
    if t <= track[0][0]: return track[0][1]
    for (t0, v0), (t1, v1) in zip(track, track[1:]):
        if t <= t1: return lerp(v0, v1, smooth((t - t0) / (t1 - t0)))
    return track[-1][1]
def empty(name):
    e = bpy.data.objects.new(name, None); scene.collection.objects.link(e); e.empty_display_size = 0.06; return e
V = Vector

# ------------------------------------------------------------------ IK rig (same conventions as animate_actions.py)
IK = {}
for side in ('L', 'R'):
    for limb, end, twist in (('leg', f'lowerleg02.{side}', (f'upperleg02.{side}', f'lowerleg02.{side}')),
                             ('arm', f'lowerarm02.{side}', (f'upperarm02.{side}', f'lowerarm02.{side}'))):
        tgt, pole = empty(f'{limb}_{side}_t'), empty(f'{limb}_{side}_p')
        c = pb[end].constraints.new('IK'); c.target = tgt; c.pole_target = pole; c.chain_count = 4
        c.pole_angle = math.radians(-90); c.use_tail = True
        for tb in twist: pb[tb].lock_ik_x = True; pb[tb].lock_ik_z = True
        IK[(limb, side)] = (tgt, pole)
    fr = empty(f'foot_{side}_rot'); cr = pb[f'foot.{side}'].constraints.new('COPY_ROTATION'); cr.target = fr
    IK[('footrot', side)] = fr
look = empty('look'); dt = pb['head'].constraints.new('DAMPED_TRACK'); dt.target = look; dt.track_axis = 'TRACK_Z'; dt.influence = 0.9

SPINE = [('spine05', 0.22), ('spine04', 0.22), ('spine03', 0.2), ('spine02', 0.2), ('spine01', 0.16)]
def pose_body(pelvis, yaw_pelvis, yaw_shoulders, flex, side_bend):
    """As animate_actions.pose_body: about half of forward flexion from the pelvis over the hips (BIO-003)."""
    root = pb['root']; root.rotation_mode = 'XYZ'
    pel = 0.5 * max(0.0, flex)
    # root bone yaw runs opposite to world yaw in this rig (checked visually: +yaw turns the chest toward -X)
    root.rotation_euler = Euler((math.radians(pel), 0, math.radians(-yaw_pelvis))); flex -= pel
    root.location = V((0, 0, 0)); arm.matrix_world = Matrix.Identity(4); bpy.context.view_layer.update()
    root.location = arm.data.bones['root'].matrix_local.to_3x3().inverted() @ (pelvis - REST['root'][0])
    tw = -(yaw_shoulders - yaw_pelvis)
    for n, w in SPINE:
        b = pb[n]; b.rotation_mode = 'XYZ'; b.rotation_euler = Euler((math.radians(flex * w), math.radians(tw * w), math.radians(-side_bend * w)))

# ------------------------------------------------------------------ the shot, as key poses (t in seconds)
T_END = 2.0
# pelvis (x, y, z), pelvis yaw, shoulder yaw, trunk flex, side bend
BODY = [
    # stance: side-on, knees flexed. Review 20 pose check: the hands could not reach the grounded bat with natural
    # elbows unless the pelvis sat ~9 cm lower and ~4 cm forward - folded in here (deeper knee flex, more trunk flex).
    (0.00, V((0.0, -0.01, PELVIS_H - 0.13)), -92, -84, 12, 0),
    (0.35, V((0.0, -0.01, PELVIS_H - 0.13)), -92, -84, 12, 0),
    (0.55, V((-0.03, 0.03, PELVIS_H - 0.12)), -90, -86, 12, 2),     # trigger: small back-and-across
    (0.80, V((-0.03, 0.02, PELVIS_H - 0.11)), -90, -95, 12, 4),     # backlift: shoulders close a little
    # forward defence: weight onto the front leg; in a side-on body, leaning toward the ball is mostly a bend toward the
    # front shoulder (side bend), with modest forward flexion - head over the front knee (R11)
    # (review 20 pose check folded in: lower into the front knee and further forward, head toward the front knee)
    (1.10, V((-0.05, -0.46, PELVIS_H - 0.25)), -84, -72, 22, 20),
    (1.60, V((-0.05, -0.47, PELVIS_H - 0.25)), -84, -72, 23, 21),
    (2.00, V((-0.04, -0.38, PELVIS_H - 0.20)), -88, -80, 16, 12),
]
# feet: (x, y) position and yaw; z = ankle height when planted
FOOT_L = [(0.00, -0.04, -0.22, -62), (0.80, -0.04, -0.22, -62), (1.05, -0.14, -0.74, -40), (T_END, -0.14, -0.74, -40)]   # front foot strides to the ball
FOOT_R = [(0.00, 0.02, 0.24, -92), (0.45, 0.02, 0.24, -92), (0.60, -0.03, 0.29, -96), (T_END, -0.03, 0.29, -96)]       # back foot: back and across in the trigger
LIFT = {'L': (0.82, 1.03, 0.07)}   # per foot: lifted between these times, peak height (m)
# bat: hands point H, toe point T, face direction F
BAT = [
    (0.00, V((-0.30, -0.02, 0.84)), V((-0.22, 0.30, 0.03)), V((-0.55, -0.83, 0.0))),     # grounded behind the back toe
    (0.35, V((-0.30, -0.02, 0.84)), V((-0.22, 0.30, 0.03)), V((-0.55, -0.83, 0.0))),
    (0.55, V((-0.27, 0.02, 0.90)), V((-0.12, 0.55, 0.35)), V((-0.75, -0.55, 0.3))),     # trigger: the bat starts to lift
    (0.80, V((-0.22, 0.10, 1.10)), V((-0.02, 0.62, 1.70)), V((-0.85, 0.10, 0.5))),      # backlift toward the slips, face open
    (1.08, V((-0.26, -0.58, 0.74)), V((-0.24, -0.36, -0.08)), V((0.05, -0.92, -0.30))),   # defence: handle ahead of the blade, face down, bat beside the front pad
    (1.60, V((-0.26, -0.59, 0.73)), V((-0.24, -0.37, -0.08)), V((0.05, -0.92, -0.30))),
    (2.00, V((-0.27, -0.50, 0.80)), V((-0.24, -0.22, -0.02)), V((-0.2, -0.95, -0.2))),
]
if SHOT == 'drive':
    # Straight drive (PROPOSAL; VBR-002 references to be extended): same stance, trigger and backlift; the bat comes
    # down straight, passes vertical at contact beside the front pad with the face to the bowler, then extends toward
    # the bowler and finishes high over the front shoulder. Weight goes into the front leg as in the defence.
    BODY[4:] = [
        (1.08, V((-0.05, -0.44, PELVIS_H - 0.22)), -84, -74, 20, 18),
        (1.25, V((-0.05, -0.50, PELVIS_H - 0.18)), -82, -66, 16, 14),     # extension: chest opens a little
        (1.50, V((-0.04, -0.52, PELVIS_H - 0.12)), -80, -60, 10, 8),      # finish: tall, balanced on the front leg
        (2.00, V((-0.04, -0.50, PELVIS_H - 0.12)), -80, -60, 10, 8),
    ]
    BAT[4:] = [
        (1.08, V((-0.25, -0.56, 0.80)), V((-0.23, -0.47, -0.05)), V((0.0, -1.0, 0.1))),     # contact: bat vertical, full face
        (1.22, V((-0.20, -0.70, 0.96)), V((-0.15, -1.25, 0.32)), V((0.0, -0.6, 0.8))),     # extension through the line
        (1.50, V((-0.12, -0.46, 1.52)), V((-0.04, -0.12, 2.30)), V((0.2, -0.95, 0.3))),    # high finish over the front shoulder
        (2.00, V((-0.12, -0.46, 1.50)), V((-0.04, -0.13, 2.28)), V((0.2, -0.95, 0.3))),
    ]
if SHOT == 'backdef':
    # Back-foot defence (PROPOSAL; references to be added to VBR-002): from the backlift the back foot steps back and
    # across toward off stump, landing parallel to the crease; the front foot follows back beside it; the body stays tall
    # and side-on, head over the ball; the bat comes down straight with the handle ahead of the blade (face angled down),
    # meeting the ball at about hip height under the eyes beside the back pad (contact 0.25 m deeper than the stance,
    # as in the simulation's back-foot contact point).
    BODY[4:] = [
        (1.08, V((-0.08, 0.35, PELVIS_H - 0.08)), -94, -88, 10, 4),     # weight over the back foot
        (1.60, V((-0.08, 0.35, PELVIS_H - 0.08)), -94, -88, 11, 4),
        (2.00, V((-0.07, 0.32, PELVIS_H - 0.09)), -93, -88, 10, 3),
    ]
    FOOT_R[:] = [(0.00, 0.02, 0.24, -92), (0.45, 0.02, 0.24, -92), (0.60, -0.03, 0.29, -96), (0.82, -0.03, 0.29, -96),
                 (0.98, -0.13, 0.52, -92), (T_END, -0.13, 0.52, -92)]          # back and across, parallel to the crease
    FOOT_L[:] = [(0.00, -0.04, -0.22, -62), (0.92, -0.04, -0.22, -62), (1.08, -0.06, 0.04, -66), (T_END, -0.06, 0.04, -66)]  # front foot follows back
    LIFT.clear(); LIFT.update({'R': (0.82, 0.98, 0.06), 'L': (0.92, 1.08, 0.05)})
    BAT[4:] = [
        (1.08, V((-0.26, 0.16, 1.04)), V((-0.24, 0.36, 0.20)), V((0.05, -0.93, -0.36))),   # contact: under the eyes, handle ahead
        (1.60, V((-0.26, 0.15, 1.03)), V((-0.24, 0.35, 0.19)), V((0.05, -0.93, -0.36))),   # held: soft hands, ball dropped dead
        (2.00, V((-0.27, 0.11, 1.00)), V((-0.24, 0.28, 0.16)), V((-0.1, -0.95, -0.3))),
    ]
GRIP_TOP, GRIP_BOTTOM = 0.035, -0.055        # top (left) and bottom (right) hand centres along the handle from H
# Grip (SRC-071, SRC-072): hands close together near the top of the handle, fingers and thumbs wrapped round it, the
# thumb-forefinger V's of both hands in line between the splice and the outside edge; the back of the top hand faces
# extra cover. So the hands hold the handle from opposite sides: top hand from the face side, its back turned toward
# the outside edge; bottom hand from the back, palm toward the face. Up to r3 both wrists sat behind the handle and
# only the wrist-to-knuckle direction was set, so the roll of the hand (which way the fingers close) was free.
GRIP_V_DEG = 45.0                            # hand back turned from the face normal toward the outside edge - PROPOSAL
# handle across the palm, index knuckle toward the heel of the hand - PROPOSAL (chosen by the wrist-bend sweep, VIG-001 r4)
GRIP_DIAG_DEG = {'L': 30.0, 'R': 15.0}
ELBOW_GRIP_W = 0.7                           # elbow placement: forearm into the hand vs authored hint
FINGER_CURL = {'thumb': 30.0, 'finger': 62.0}   # per joint; the base joint gets 80 % (unchanged from r1-r3)

def curl_fingers(open_r=0.0):
    """Fingers closed round the handle; open_r (0..1) opens the bottom hand toward a relaxed curl after it lets go."""
    for side in ('L', 'R'):
        o = open_r if side == 'R' else 0.0
        for fi in range(1, 6):
            for k in range(1, 4):
                b = pb[f'finger{fi}-{k}.{side}']; b.rotation_mode = 'XYZ'
                c = FINGER_CURL['finger' if fi > 1 else 'thumb'] * (1.0 if k > 1 else 0.8)
                b.rotation_euler = Euler((math.radians(c + (RELAXED_CURL - c) * o), 0, 0))

# Bottom-hand release (drive only, PROPOSAL; VIG-001 r5): in a high finish the bottom hand commonly comes off the handle,
# leaving the top hand to carry the bat over the shoulder. Holding on made the bottom wrist bend to ~97 deg (r4).
RELEASE = {'drive': (1.20, 1.34)}.get(SHOT)      # start, end of letting go (s); the clip's contact is at 1.08 s
RELAXED_CURL = 20.0
def release_at(t):
    if not RELEASE: return 0.0
    u = min(1.0, max(0.0, (t - RELEASE[0]) / (RELEASE[1] - RELEASE[0]))); return u * u * (3 - 2 * u)

def hand_frame(side):
    """The hand's own frame from its joints: u wrist -> middle knuckle, v index knuckle -> little knuckle, n toward the
    palm (the side the fingers curl to). Returns (3x3 matrix with columns u v n, handedness sign)."""
    w, k3 = world(f'wrist.{side}'), world(f'finger3-1.{side}')
    u = (k3 - w).normalized(); v = world(f'finger5-1.{side}') - world(f'finger2-1.{side}'); v = (v - u * v.dot(u)).normalized()
    n = u.cross(v); sg = 1.0 if (tail(f'finger3-3.{side}') - k3).dot(n) > 0 else -1.0
    return Matrix((u, v, n * sg)).transposed(), sg

def circumcentre(a, b, c):
    ab, ac = b - a, c - a; nrm = ab.cross(ac)
    return a + (nrm.cross(ab) * ac.length_squared + ac.cross(nrm) * ab.length_squared) / (2 * nrm.length_squared)

# Where the handle runs through each hand: the centre of the middle finger's curl (knuckle, middle joint, tip),
# fixed in the hand's frame. Measured once from the rig with the fingers curled.
# (IK muted: with its targets still at the origin the chain would stretch and scale the hand.)
_ik = [c for b in pb for c in b.constraints if c.type == 'IK']
for c in _ik: c.mute = True
scene.frame_set(0); curl_fingers(); bpy.context.view_layer.update()
GRIP_O = {}
for _s in ('L', 'R'):
    _F, _sg = hand_frame(_s)
    _c = circumcentre(world(f'finger3-1.{_s}'), world(f'finger3-2.{_s}'), tail(f'finger3-3.{_s}'))
    GRIP_O[_s] = (_F.transposed() @ (_c - world(f'wrist.{_s}')), _sg)
for c in _ik: c.mute = False
print('GRIP_O', {k: ([round(x, 3) for x in o], sg) for k, (o, sg) in GRIP_O.items()})

def grip_target(H, R, side, along):
    """Desired hand frame and wrist position for one hand on the bat (H hands point, R bat rotation: z up the handle,
    -y the face normal, x = y cross z)."""
    xb, yb, zb = R.col[0], R.col[1], R.col[2]
    out_edge = -xb                                                   # the off-side (outside) edge for a right-hander
    a = math.radians(GRIP_V_DEG)
    back = (-yb * math.cos(a) + out_edge * math.sin(a)).normalized()     # top hand: its back toward face / outside edge
    if side == 'R': back = -back                                     # bottom hand: from the other side of the handle
    o, sg = GRIP_O[side]
    v_w, n_w = -zb, -back                                            # index knuckle uppermost; palm toward the handle
    u_w = v_w.cross(n_w) * sg
    # the handle crosses the palm diagonally (index knuckle to the heel of the hand), not square to the hand's long axis
    b_ = math.radians(GRIP_DIAG_DEG[side])
    Rd = Matrix.Rotation(b_, 3, n_w); u_w, v_w = Rd @ u_w, Rd @ v_w
    F = Matrix((u_w, v_w, n_w)).transposed()
    return F, (H + zb * along) - F @ o

def grip_targets(H, R): return {s: grip_target(H, R, s, a) for s, a in (('L', GRIP_TOP), ('R', GRIP_BOTTOM))}

def _key_rot(H, T, F):
    z = (H - T).normalized(); y = -(F - z * F.dot(z)).normalized(); x = y.cross(z)
    return Matrix((x, y, z)).transposed().to_quaternion()
BAT_KEYS = [(k[0], k[1], _key_rot(k[1], k[2], k[3])) for k in BAT]
def bat_frame(t):
    """Rigid bat: the hands point and the bat orientation are interpolated (slerp), so the bat keeps its length and the
    hands follow a smooth path (interpolating hands and toe separately made the hands overshoot - review 20 pose check)."""
    if t <= BAT_KEYS[0][0]: return BAT_KEYS[0][1].copy(), BAT_KEYS[0][2].to_matrix()
    for (t0, H0, q0), (t1, H1, q1) in zip(BAT_KEYS, BAT_KEYS[1:]):
        if t <= t1:
            u = smooth((t - t0) / (t1 - t0)); return lerp(H0, H1, u), q0.slerp(q1, u).to_matrix()
    return BAT_KEYS[-1][1].copy(), BAT_KEYS[-1][2].to_matrix()

REL = {}
frames = list(range(0, int(T_END * FPS) + 1))
UPPER = (REST['upperarm01.R'][0] - REST['lowerarm01.R'][0]).length; FORE = (REST['lowerarm01.R'][0] - REST['wrist.R'][0]).length
REACH = UPPER + FORE
SHIFT = {}; BODYADJ = {}; ADJV = {}
REACH_OK = 0.93                       # hands placed within 93% of full arm length: elbows keep a natural bend
for f in frames:
    t = f / FPS
    scene.frame_set(0)
    def body_track(i): return [(k[0], k[i]) for k in BODY]
    pelvis0 = keyed(body_track(1), t); bodyargs = [keyed(body_track(i), t) for i in (2, 3, 4, 5)]
    pose_body(pelvis0, *bodyargs)
    for side, track in (('L', FOOT_L), ('R', FOOT_R)):
        x, y, yaw = keyed([(k[0], k[1]) for k in track], t), keyed([(k[0], k[2]) for k in track], t), keyed([(k[0], k[3]) for k in track], t)
        z = ANKLE_H
        lf = LIFT.get(side)
        if lf and lf[0] < t < lf[1]: z += lf[2] * math.sin(math.pi * (t - lf[0]) / (lf[1] - lf[0]))
        tgt, pole = IK[('leg', side)]; tgt.location = V((x, y, z))
        toe = V((math.sin(math.radians(yaw)), -math.cos(math.radians(yaw)), 0))     # rest toes point -Y; rotz(yaw)
        pole.location = V((x, y, 0.5)) + toe * 1.0                                   # knees over the toes
        IK[('footrot', side)].rotation_euler = Euler((0, 0, math.radians(yaw)))
    H, R = bat_frame(t)
    # Reach (review 20): the bat keeps its authored path exactly - it is the authoritative bat. If a hand cannot reach
    # its place on the handle with a natural elbow bend, the BODY moves toward the bat (pelvis, carrying the trunk and
    # shoulders; the planted feet stay put through the leg IK). The body correction is measured and reported, and large
    # corrections are folded back into the authored body poses.
    zb0, yb0 = R.col[2], R.col[1]; H0 = H.copy(); pel = pelvis0.copy(); GT = grip_targets(H, R)
    for _ in range(8):
        pose_body(pel, *bodyargs)
        for side_ in ('L', 'R'): pb[f'clavicle.{side_}'].rotation_mode = 'QUATERNION'; pb[f'clavicle.{side_}'].rotation_quaternion = (1, 0, 0, 0)
        bpy.context.view_layer.update()
        # shoulder girdle first: the clavicle protracts toward the handle (up to 18 deg) before the trunk has to move
        for side_, along_ in (('L', GRIP_TOP), ('R', GRIP_BOTTOM)):
            C = arm.matrix_world @ pb[f'clavicle.{side_}'].head; S = arm.matrix_world @ pb[f'upperarm01.{side_}'].head
            p_ = GT[side_][1]; deficit = (p_ - S).length - REACH * REACH_OK
            if deficit <= 0: continue
            cs, ct = (S - C), (p_ - C); ax = cs.cross(ct)
            if ax.length < 1e-6: continue
            ang = min(math.radians(18), cs.angle(ct), deficit / max(0.05, cs.length))
            M = pb[f'clavicle.{side_}'].matrix.to_3x3().normalized()
            D = Matrix.Rotation(ang, 3, ax.normalized())
            pb[f'clavicle.{side_}'].rotation_quaternion = (M.inverted() @ D @ M).to_quaternion()
        bpy.context.view_layer.update()
        worst_ = None
        for side_, along_ in (('L', GRIP_TOP), ('R', GRIP_BOTTOM)):
            S = arm.matrix_world @ pb[f'upperarm01.{side_}'].head
            p_ = GT[side_][1]; d_ = (p_ - S).length
            if d_ > REACH * REACH_OK and (worst_ is None or d_ - REACH * REACH_OK > worst_[0]): worst_ = (d_ - REACH * REACH_OK, (p_ - S).normalized())
        if worst_ is None: break
        pel = pel + worst_[1] * worst_[0]
    BODYADJ[f] = (pel - pelvis0).length; ADJV[f] = pel - pelvis0; SHIFT[f] = (H - H0).length
    bat.rotation_mode = 'QUATERNION'; bat.location = H; bat.rotation_quaternion = R.to_quaternion()
    bat.keyframe_insert('location', frame=f); bat.keyframe_insert('rotation_quaternion', frame=f)
    zb, yb = R.col[2], R.col[1]
    rel = release_at(t); REL[f] = rel
    for side, along in (('L', GRIP_TOP), ('R', GRIP_BOTTOM)):
        tgt, pole = IK[('arm', side)]
        tgt.location = GT[side][1]
        if side == 'R' and rel > 0:     # let go: the wrist drops to hang a little in front of the right hip
            relaxed = world('upperarm01.R') + V((0.06, -0.22, -0.50)); tgt.location = GT[side][1].lerp(relaxed, rel)
        # Elbow: of all the elbow positions that reach the wrist (a circle), take the one where the forearm points
        # most nearly along the hand (so the wrist is not bent beyond its range), blended with the authored hint
        # (top elbow up and toward the bowler - high front elbow; bottom elbow down and behind).
        hint = H + (V((0.1, -0.5, 0.6)) if side == 'L' else V((0.5, -0.3, -0.4)))
        Sh = world(f'upperarm01.{side}'); Wt = GT[side][1]; uw = GT[side][0].col[0]
        dv = Wt - Sh; dl = dv.length; wd = dv / max(dl, 1e-6)
        aa = (UPPER * UPPER - FORE * FORE + dl * dl) / (2 * dl); cc = Sh + wd * aa; rr = math.sqrt(max(0.0, UPPER * UPPER - aa * aa))
        def on_circle(pt):
            q = pt - cc; q -= wd * q.dot(wd); return q.normalized() if q.length > 1e-6 else None
        g_ = on_circle(Wt - uw * FORE); h_ = on_circle(hint)
        wg = ELBOW_GRIP_W * (1 - rel) if side == 'R' else ELBOW_GRIP_W
        dirn = (g_ * wg + h_ * (1 - wg)) if g_ and h_ else (g_ or h_)
        pole.location = cc + dirn.normalized() * (rr + 0.4) if dirn and dirn.length > 1e-6 else hint
    look.location = V((0.0, -20.0, 1.0))
    # Close the hands round the handle: fingers curled, then each wrist turned so the hand's own frame matches the grip
    # frame (knuckle line down the handle, palm toward it, from the correct side).
    curl_fingers(rel)
    for side in ('L', 'R'):
        pb[f'wrist.{side}'].rotation_mode = 'QUATERNION'; pb[f'wrist.{side}'].rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    for side in ('L', 'R'):
        Fc, _ = hand_frame(side)
        D = GT[side][0] @ Fc.transposed()
        M = pb[f'wrist.{side}'].matrix.to_3x3().normalized()
        qg = (M.inverted() @ D @ M).to_quaternion()
        if side == 'R' and rel > 0: qg = Quaternion((1, 0, 0, 0)).slerp(qg, 1 - rel)    # released hand straightens
        pb[f'wrist.{side}'].rotation_quaternion = qg
        bpy.context.view_layer.update()
    bpy.context.view_layer.update()
    for o in [e for e in scene.objects if e.type == 'EMPTY']:
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
    for b in pb:
        if b.name.startswith('finger'): b.keyframe_insert('rotation_euler', frame=f)
    for side in ('L', 'R'):
        pb[f'wrist.{side}'].keyframe_insert('rotation_quaternion', frame=f); pb[f'clavicle.{side}'].keyframe_insert('rotation_quaternion', frame=f)
    for n in ('root',) + tuple(n for n, _ in SPINE):
        pb[n].keyframe_insert('location', frame=f); pb[n].keyframe_insert('rotation_euler', frame=f)

scene.frame_start, scene.frame_end = frames[0], frames[-1]
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='SELECT')
bpy.ops.nla.bake(frame_start=frames[0], frame_end=frames[-1], only_selected=True, visual_keying=True,
                 clear_constraints=True, use_current_action=True, bake_types={'POSE'})
bpy.ops.object.mode_set(mode='OBJECT')
for o in [o for o in scene.objects if o.type == 'EMPTY']: bpy.data.objects.remove(o)

# ------------------------------------------------------------------ measurements: grip quality and key positions
def elbow_deg(side):
    a = tail(f'upperarm02.{side}') - world(f'upperarm01.{side}'); b = tail(f'lowerarm02.{side}') - world(f'lowerarm01.{side}')
    return round(180 - math.degrees(a.angle(b)), 1)          # 180 = straight arm
measures = []; AXIS = {'L': 0.0, 'R': 0.0}; BEND = {'L': 0.0, 'R': 0.0}
for f in frames:
    scene.frame_set(f)
    H, R = bat.location.copy(), bat.rotation_quaternion.to_matrix()
    zb, yb = R.col[2], R.col[1]
    GTm = grip_targets(H, R); BF = {}; held = ('L', 'R') if REL.get(f, 0) < 0.05 else ('L',)
    err = {s: (world(f'wrist.{s}') - GTm[s][1]).length if s in held else 0.0 for s in ('L', 'R')}
    for s_, a_ in (('L', GRIP_TOP), ('R', GRIP_BOTTOM)):
        fa = (world(f'wrist.{s_}') - world(f'lowerarm02.{s_}')).normalized(); hu = (world(f'finger3-1.{s_}') - world(f'wrist.{s_}')).normalized()
        BF[s_] = round(math.degrees(fa.angle(hu)), 1); BEND[s_] = max(BEND[s_], BF[s_])   # wrist bend (forearm vs hand), held or not
        if s_ not in held: continue
        c_ = circumcentre(world(f'finger3-1.{s_}'), world(f'finger3-2.{s_}'), tail(f'finger3-3.{s_}')) - (H + zb * a_)
        AXIS[s_] = max(AXIS[s_], (c_ - zb * c_.dot(zb)).length)     # handle axis off the finger-curl centre (m)
    toe = H - zb * 0.86
    measures.append({'f': f, 'batShift': round(SHIFT.get(f, 0.0), 3), 'gripErrL': round(err['L'], 4), 'gripErrR': round(err['R'], 4), 'hands': list(H), 'toe': list(toe),
                     'bodyAdj': round(BODYADJ.get(f, 0.0), 3), 'wristBendL': BF['L'], 'wristBendR': BF['R'], 'releaseR': round(REL.get(f, 0.0), 3), 'elbowL': elbow_deg('L'), 'elbowR': elbow_deg('R'),
                     'headOverFrontFoot_m': round(world('head').y - world('foot.L').y, 3),
                     'weightFront': round((world('foot.R').y - world('root').y) / max(1e-6, world('foot.R').y - world('foot.L').y), 2),
                     'head': list(world('head')), 'footL': list(world('foot.L')), 'footR': list(world('foot.R')), 'pelvis': list(world('root'))})
worst = max(max(m['gripErrL'], m['gripErrR']) for m in measures)
cf = int(1.08 * FPS)
json.dump({'fps': FPS, 'start_t': 0.0, 'contacts': [], 'release_point': measures[cf]['hands'],   # viewer: the marker shows the hands at the contact pose
           'events': {'stance': 0, 'trigger': int(0.55 * FPS), 'backlift': int(0.80 * FPS), 'contact': cf, 'BR': cf},
           'measures': measures, 'gripErrMax': worst, 'gripAxisMax_m': {k: round(v, 4) for k, v in AXIS.items()}, 'wristBendMax_deg': {k: round(v, 1) for k, v in BEND.items()}, 'shot': {'defence': 'forward defence', 'drive': 'straight drive', 'backdef': 'back-foot defence'}[SHOT]}, open(OUT.replace('.glb', '_markers.json'), 'w'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='SCENE',
                          export_skins=True, export_yup=True, export_force_sampling=True, export_frame_range=False)
print('BATTING', json.dumps({'frames': len(frames), 'gripErrMax_m': round(worst, 4), 'gripAxis_m': {k: round(v, 4) for k, v in AXIS.items()}, 'wristBend_deg': {k: round(v, 1) for k, v in BEND.items()}, 'batShiftMax_m': round(max(SHIFT.values()), 3),
                             'bodyAdjMax_m': round(max(BODYADJ.values()), 3)}))
for f in range(0, len(frames), 12):
    m = measures[f]; print('ADJV', f, [round(v, 3) for v in ADJV[f]]); print('POSE', f, {k: m[k] for k in ('bodyAdj', 'elbowL', 'elbowR', 'headOverFrontFoot_m', 'weightFront', 'gripErrL', 'gripErrR')})
