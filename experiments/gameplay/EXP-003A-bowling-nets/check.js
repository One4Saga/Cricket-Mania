// Headless sanity check of physics.js (node check.js). Not a test suite; a reproducible inspection.
const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/physics.js', 'utf8'));
const P = globalThis.CMPhysics;
const lines = [];
for (const [key, d] of Object.entries(P.DELIVERIES)) {
  for (const tx of [12.0, 14.5, 16.5]) {
    const rel = P.solveRelease(d, tx, 0.0, 0);
    const r = P.simulate(rel, d);
    const b = r.bounce, s = r.atStumps;
    // straight-line reference: same release, no swing/spin
    const plain = Object.assign({}, d, { cs: 0, cl: 0, spinRev: 0 });
    const r0 = P.simulate(rel, plain);
    lines.push([key.padEnd(10), `aim ${tx.toFixed(1)}m`,
      `land x=${b.x.toFixed(2)} y=${(b.y * 100).toFixed(1)}cm`,
      `swing@bounce ${((b.y - r0.bounce.y) * 100).toFixed(1)}cm`,
      `at stumps y=${(s.y * 100).toFixed(1)}cm z=${(s.z * 100).toFixed(0)}cm`,
      `t=${s.t.toFixed(3)}s`, `v ${(b.vBefore * 3.6).toFixed(0)}->${(b.vAfter * 3.6).toFixed(0)} km/h`,
      s.hitsStumps ? 'HITS' : 'misses'].join(' | '));
  }
}
// determinism: same inputs twice -> identical samples
const d = P.DELIVERIES.offbreak, rel = P.solveRelease(d, 15, 0.1, 0);
const a = P.simulate(rel, d).samples, b = P.simulate(rel, d).samples;
const same = a.length === b.length && a.every((s, i) => s.p.every((v, j) => v === b[i].p[j]));
lines.push(`determinism (same process, same inputs): ${same ? 'identical' : 'DIFFERENT'}`);
const out = lines.join('\n'); console.log(out); fs.writeFileSync(__dirname + '/check-result.txt', out + '\n');
