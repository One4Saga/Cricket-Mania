// Bounce investigation (analysis only; the harness baseline is unchanged). node bounce-analysis.js
// Question: is the low bounce a physics-parameter issue or a camera/perception issue?
const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/physics.js', 'utf8'));
const P = globalThis.CMPhysics, G = P.GEOM;
const out = [];
const base = P.DELIVERIES.straight;
out.push('Stock pace ball (133 km/h release, h=2.2 m). Height at the stumps (cm) by length from the stumps:');
out.push('e     mu    backspin  | L=5m  L=6m  L=7m  L=8m  L=9m | off-pitch speed at L=7 (m/s) | impact angle at L=7 (deg)');
for (const e of [0.40, 0.48, 0.55, 0.62, 0.70]) for (const mu of [0.32]) for (const bs of [0, 10]) {
  const d = Object.assign({}, base, { spinRev: bs, axis: [0, -1, 0], cl: 0 });   // backspin: axis -y
  const pitch = { e, mu };
  const row = [];
  let extra = '';
  for (const L of [5, 6, 7, 8, 9]) {
    const rel = P.solveRelease(d, G.batterStumpsX - L, 0, 0, pitch);
    const r = P.simulate(rel, d, pitch);
    row.push(String(Math.round(r.atStumps.z * 100)).padStart(4));
    if (L === 7) {
      // impact angle from the last sample before the bounce
      const s = r.samples, i = s.findIndex(q => q.t >= r.bounce.t) - 1, a = s[i - 1].p, b = s[i].p;
      const ang = Math.atan2(a[2] - b[2], b[0] - a[0]) * 180 / Math.PI;
      extra = `${r.bounce.vAfter.toFixed(1).padStart(6)}                     | ${ang.toFixed(1)}`;
    }
  }
  out.push(`${e.toFixed(2)}  ${mu.toFixed(2)}  ${String(bs).padStart(3)} rev/s | ${row.join('  ')} | ${extra}`);
}
// perception: angular elevation of the ball above the eye-line at the popping crease (camera at 1.55 m)
out.push('');
out.push('Camera check: at L=7 m, e=0.48, the ball reaches the batter at ~0.6-0.7 m; the camera eye is at 1.55 m,');
out.push('so the ball arrives ~0.9 m below eye level - it reads as "low" partly because the eye is high (stance height ASSUMPTION).');
const txt = out.join('\n'); console.log(txt); fs.writeFileSync(__dirname + '/bounce-analysis-result.txt', txt + '\n');
