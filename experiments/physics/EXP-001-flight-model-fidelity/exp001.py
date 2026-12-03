"""EXP-001: flight-model fidelity vs cost (G0 research experiment, not production code).

Question: how far does a closed-form (constant-coefficient) delivery model diverge
from a numerically integrated model with drag, swing and spin-lift, over the
release-to-bounce flight of a cricket delivery?

All coefficients are labelled: SRC-011 values where sourced; ASSUMPTION otherwise.
"""
import math, time, itertools, sys

M = 0.156            # kg, ball mass used by SRC-011 eq. 3.1
D = 0.072            # m, nominal diameter (ASSUMPTION within Law 4 range, CMKB-06)
A = math.pi * (D / 2) ** 2
R_BALL = D / 2        # position = BALL CENTRE; flat-ground contact when z = R_BALL (PHY-003)
G = 9.81

def rho(alt_m=0.0, temp_c=25.0):
    # ISA-style barometric approximation (K2, standard physics); humidity neglected (SRC-011)
    p = 101325.0 * (1 - 2.25577e-5 * alt_m) ** 5.25588
    return p / (287.05 * (temp_c + 273.15))

def numeric(v0, elev_deg, h0, cd, cs, cl_spin, r, dt=1e-3):
    """Semi-implicit Euler, 3D. x downpitch, y lateral, z up.
    Drag opposite velocity; swing force horizontal and perpendicular to velocity;
    spin 'lift' (dip/drift) as a coefficient along a fixed unit vector (simplified Magnus)."""
    e = math.radians(elev_deg)
    vx, vy, vz = v0 * math.cos(e), 0.0, v0 * math.sin(e)
    x, y, z = 0.0, 0.0, h0
    k = 0.5 * r * A / M
    t = 0.0
    while z > R_BALL and t < 3.0:
        sp = math.sqrt(vx*vx + vy*vy + vz*vz)
        h = math.hypot(vx, vy) or 1e-9
        ax = -k*cd*sp*vx + k*cs*sp*sp*(-vy/h)
        ay = -k*cd*sp*vy + k*cs*sp*sp*(vx/h)
        az = -k*cd*sp*vz - G - k*cl_spin*sp*sp   # positive cl_spin = topspin dip
        px, py, pz = x, y, z
        vx += ax*dt; vy += ay*dt; vz += az*dt
        x += vx*dt; y += vy*dt; z += vz*dt
        t += dt
    if z < R_BALL:   # interpolate the ground contact inside the last step
        f = (pz - R_BALL) / (pz - z)
        x, y, t = px + f*(x-px), py + f*(y-py), t - dt + f*dt
    return x, y, t, math.sqrt(vx*vx+vy*vy+vz*vz)

def analytic(v0, elev_deg, h0, cd, cs, cl_spin, r):
    """Closed form: gravity parabola in z with an effective vertical acceleration,
    exponential drag on speed along x, swing displacement s = rho*A*Cs*x^2/(4m) (SRC-011 eq. 3.1-3.2)."""
    e = math.radians(elev_deg)
    k = 0.5 * r * A / M
    vz0 = v0 * math.sin(e)
    gz = G + k*cl_spin*v0*v0
    t = (vz0 + math.sqrt(vz0*vz0 + 2*gz*(h0-R_BALL))) / gz   # time to z=R ignoring drag on z
    vx0 = v0 * math.cos(e)
    # drag on x: dv/dt = -k cd v^2  ->  x(t) = ln(1 + k cd vx0 t)/(k cd)
    x = math.log(1 + k*cd*vx0*t) / (k*cd)
    y = r * A * cs * x * x / (4 * M)
    v_end = vx0 / (1 + k*cd*vx0*t)
    return x, y, t, v_end

def run():
    rows = []
    for v_kmh, elev, h0, cs, cl in itertools.product(
            [70, 110, 140, 155], [-7, -4, 0, 3], [2.0, 2.3], [0.0, 0.3, -0.1], [0.0, 0.1]):
        v0 = v_kmh / 3.6
        for cd in (0.4, 0.5):
            for alt in (0, 1500):
                r = rho(alt)
                xn, yn, tn, vn = numeric(v0, elev, h0, cd, cs, cl, r)
                xa, ya, ta, va = analytic(v0, elev, h0, cd, cs, cl, r)
                if not (4.0 < xn < 22.0):
                    continue          # not a playable length; skip
                rows.append((v_kmh, elev, h0, cs, cl, cd, alt, xn, xa-xn, yn, ya-yn, tn, ta-tn, vn))
    n = len(rows)
    dx = max(abs(r[8]) for r in rows); dy = max(abs(r[10]) for r in rows); dt = max(abs(r[12]) for r in rows)
    print(f"cases={n}")
    print(f"max |pitch-length error|  = {dx*100:.1f} cm")
    print(f"max |lateral error|       = {dy*100:.1f} cm")
    print(f"max |time-to-bounce error|= {dt*1000:.1f} ms")
    # speed loss release->bounce (numeric)
    loss = [(1 - r[13] / (r[0]/3.6)) * 100 for r in rows]
    print(f"speed lost to bounce: {min(loss):.1f}–{max(loss):.1f} %")
    # altitude effect on swing for same inputs
    base = {(r[0],r[1],r[2],r[3],r[4],r[5]): r for r in rows if r[6]==0}
    alt = [(r, base.get((r[0],r[1],r[2],r[3],r[4],r[5]))) for r in rows if r[6]==1500]
    ratios = [a[9]/b[9] for a,b in alt if b and abs(b[9])>0.05]
    if ratios: print(f"swing at 1500 m / sea level: {min(ratios):.3f}–{max(ratios):.3f}")
    worst = sorted(rows, key=lambda r: -abs(r[8]))[:3]
    print("worst length cases (kmh, elev, h0, Cs, Cl, Cd, alt, x_num, dx):")
    for w in worst: print("  ", [round(v,3) for v in w[:9]])
    # cost
    t0 = time.perf_counter()
    for _ in range(2000): analytic(38.0, -4, 2.2, 0.45, 0.3, 0.0, 1.18)
    ta_us = (time.perf_counter()-t0)/2000*1e6
    t0 = time.perf_counter()
    for _ in range(200): numeric(38.0, -4, 2.2, 0.45, 0.3, 0.0, 1.18)
    tn_us = (time.perf_counter()-t0)/200*1e6
    print(f"cost per delivery (CPython, dev container): analytic {ta_us:.1f} us, numeric dt=1ms {tn_us:.0f} us")

if __name__ == "__main__" and len(sys.argv) == 1:
    run()

def dt_sweep():
    """Coarser fixed steps vs the 1 ms reference (determinism needs a fixed step anyway)."""
    import itertools
    worst = {}
    for dt in (0.002, 0.005, 1/120, 1/60):
        m = 0.0
        for v_kmh, elev, cs, cl in itertools.product([70,110,140,155],[-7,-4,0,3],[0.0,0.3],[0.0,0.1]):
            v0 = v_kmh/3.6; r = rho(0)
            ref = numeric(v0, elev, 2.2, 0.45, cs, cl, r, dt=1e-4)
            if not (4.0 < ref[0] < 22.0): continue
            got = numeric(v0, elev, 2.2, 0.45, cs, cl, r, dt=dt)
            m = max(m, abs(got[0]-ref[0]), abs(got[1]-ref[1]))
        worst[dt] = m
    for dt, m in worst.items():
        print(f"dt={dt*1000:.1f} ms: max position error at bounce vs 0.1 ms reference = {m*100:.1f} cm")

if __name__ == "__main__" and "--sweep" in sys.argv:
    dt_sweep()

def numeric_rk2(v0, elev_deg, h0, cd, cs, cl_spin, r, dt):
    """Explicit midpoint (2nd order) with the same force model and crossing interpolation."""
    e = math.radians(elev_deg); k = 0.5*r*A/M
    def acc(vx, vy, vz):
        sp = math.sqrt(vx*vx+vy*vy+vz*vz); h = math.hypot(vx, vy) or 1e-9
        return (-k*cd*sp*vx + k*cs*sp*sp*(-vy/h), -k*cd*sp*vy + k*cs*sp*sp*(vx/h), -k*cd*sp*vz - G - k*cl_spin*sp*sp)
    vx, vy, vz = v0*math.cos(e), 0.0, v0*math.sin(e); x, y, z, t = 0.0, 0.0, h0, 0.0
    while z > R_BALL and t < 3.0:
        px, py, pz = x, y, z
        a1 = acc(vx, vy, vz)
        mx, my, mz = vx+a1[0]*dt/2, vy+a1[1]*dt/2, vz+a1[2]*dt/2
        a2 = acc(mx, my, mz)
        x += mx*dt; y += my*dt; z += mz*dt
        vx += a2[0]*dt; vy += a2[1]*dt; vz += a2[2]*dt; t += dt
    if z < R_BALL:
        f = (pz-R_BALL)/(pz-z); x, y = px+f*(x-px), py+f*(y-py)
    return x, y

if __name__ == "__main__" and "--rk2" in sys.argv:
    for dt in (1/120, 1/60, 1/30):
        m = 0.0
        for v_kmh, elev, cs, cl in itertools.product([70,110,140,155],[-7,-4,0,3],[0.0,0.3],[0.0,0.1]):
            v0 = v_kmh/3.6; r = rho(0)
            ref = numeric(v0, elev, 2.2, 0.45, cs, cl, r, dt=1e-4)
            if not (4.0 < ref[0] < 22.0): continue
            got = numeric_rk2(v0, elev, 2.2, 0.45, cs, cl, r, dt)
            m = max(m, abs(got[0]-ref[0]), abs(got[1]-ref[1]))
        print(f"RK2 dt={dt*1000:.1f} ms: max position error at bounce = {m*100:.2f} cm")
