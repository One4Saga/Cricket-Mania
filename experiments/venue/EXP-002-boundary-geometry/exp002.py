"""EXP-002: boundary-geometry representations (G0 research experiment, not production code).

A synthetic, original 'ground' (not a real venue): a rounded-rectangle fence (squarish, like a
multi-purpose stadium) with the rope 3 yd (2.74 m) inside it (ICC 19.1.4 run-off), a pitch strip offset
from the field centre, and a per-match rope pull-in. The reference boundary is a dense polygon.
Representations compared for the question that matters in play:
  'distance from the centre of the pitch in use to the rope along bearing theta'
and 'is point P beyond the rope?'.
"""
import math, time, random

def superellipse(a, b, n, k=4096):
    pts = []
    for i in range(k):
        t = 2*math.pi*i/k
        c, s = math.cos(t), math.sin(t)
        pts.append((a*math.copysign(abs(c)**(2/n), c), b*math.copysign(abs(s)**(2/n), s)))
    return pts

def ray_poly(o, th, poly):
    """Distance from o along bearing th to polygon edge (largest hit; o is inside)."""
    ox, oy = o; dx, dy = math.cos(th), math.sin(th); best = 0.0
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i+1) % n]
        ex, ey = x2-x1, y2-y1
        den = dx*ey - dy*ex
        if abs(den) < 1e-12: continue
        t = ((x1-ox)*ey - (y1-oy)*ex) / den
        u = ((x1-ox)*dy - (y1-oy)*dx) / den
        if t > 0 and 0 <= u <= 1: best = max(best, t)
    return best

def inside_poly(p, poly):
    x, y = p; c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i+1) % n]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c = not c
    return c

def main():
    random.seed(1)  # fixed seed: reproducible sampling only
    # fence: 160 m x 140 m superellipse n=3.5 (squarish); rope = fence scaled in by 2.74 m + 6 m match pull-in
    fence = superellipse(80, 70, 3.5)
    rope = [(x*(1-(2.74+6)/80), y*(1-(2.74+6)/70)) for x, y in fence]
    pitch_c = (0.0, 9.0)                      # strip 9 m off the square's centre line (multiple strips)
    ref = lambda th: ray_poly(pitch_c, th, rope)
    bearings = [2*math.pi*i/720 for i in range(720)]
    truth = [ref(t) for t in bearings]
    print(f"rope distance from pitch centre: min {min(truth):.1f} m, max {max(truth):.1f} m (ICC 2026: 59.43–82.29 m)")
    # 1) circle with mean radius
    R = sum(truth)/len(truth)
    e_circle = max(abs(R - d) for d in truth)
    # 2) ellipse fitted on 4 cardinal distances about pitch centre (straight up/down, square left/right)
    def ell(th):
        a = (ref(0)+ref(math.pi))/2; b = (ref(math.pi/2)+ref(3*math.pi/2))/2
        return a*b/math.sqrt((b*math.cos(th))**2+(a*math.sin(th))**2)
    e_ell = max(abs(ell(t)-d) for t, d in zip(bearings, truth))
    # 3) radial table, N samples, linear interpolation in angle
    res = {}
    for N in (8, 16, 32, 64):
        tab = [ref(2*math.pi*i/N) for i in range(N)]
        def rt(th, tab=tab, N=N):
            f = (th % (2*math.pi))/(2*math.pi)*N; i = int(f) % N; w = f-int(f)
            return tab[i]*(1-w)+tab[(i+1) % N]*w
        res[N] = (max(abs(rt(t)-d) for t, d in zip(bearings, truth)), rt)
    # 4) coarse polygon (N vertices sampled from the rope)
    poly_err = {}
    for N in (16, 32, 64):
        step = len(rope)//N; cp = rope[::step]
        poly_err[N] = (max(abs(ray_poly(pitch_c, t, cp)-d) for t, d in zip(bearings, truth)), cp)
    print(f"max radial error vs dense reference:")
    print(f"  circle (mean R)           {e_circle:5.2f} m")
    print(f"  ellipse (4 distances)     {e_ell:5.2f} m")
    for N, (e, _) in res.items(): print(f"  radial table N={N:<3}       {e:5.2f} m")
    for N, (e, _) in poly_err.items(): print(f"  polygon N={N:<3}            {e:5.2f} m")
    # boundary decision agreement for random landing points near the rope
    pts = []
    while len(pts) < 20000:
        th = random.uniform(0, 2*math.pi); r = ref(th) + random.uniform(-3, 3)
        pts.append((pitch_c[0]+r*math.cos(th), pitch_c[1]+r*math.sin(th)))
    truth_in = [inside_poly(p, rope) for p in pts]
    def agree(fn):
        ok = 0
        for p, t in zip(pts, truth_in):
            dx, dy = p[0]-pitch_c[0], p[1]-pitch_c[1]
            ok += ((math.hypot(dx, dy) < fn(math.atan2(dy, dx))) == t)
        return ok/len(pts)*100
    print("boundary decision agreement for landings within ±3 m of the rope:")
    print(f"  ellipse        {agree(ell):6.2f} %")
    for N in (32, 64): print(f"  radial N={N:<3}  {agree(res[N][1]):6.2f} %")
    t0 = time.perf_counter()
    for p in pts[:5000]: res[64][1](math.atan2(p[1]-pitch_c[1], p[0]-pitch_c[0]))
    t_rt = (time.perf_counter()-t0)/5000*1e6
    t0 = time.perf_counter()
    for p in pts[:500]: inside_poly(p, poly_err[64][1])
    t_pg = (time.perf_counter()-t0)/500*1e6
    print(f"query cost (CPython): radial table {t_rt:.2f} us; polygon-64 point-in-polygon {t_pg:.1f} us")
    # pitch offset effect: same ground, strip moved from 0 to 9 m
    d0 = [ray_poly((0, 0), t, rope) for t in (0, math.pi/2, math.pi, 3*math.pi/2)]
    d9 = [ray_poly(pitch_c, t, rope) for t in (0, math.pi/2, math.pi, 3*math.pi/2)]
    print("cardinal distances (straight+, square+, straight-, square-), centred strip vs 9 m offset:")
    print("  ", [round(x, 1) for x in d0], "->", [round(x, 1) for x in d9])

if __name__ == "__main__":
    main()
