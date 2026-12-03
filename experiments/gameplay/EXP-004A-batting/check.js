// Headless inspection of the bat model (node check.js). Not a test suite.
const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/physics.js', 'utf8'));
vm.runInThisContext(fs.readFileSync(__dirname + '/bat.js', 'utf8'));
const P = globalThis.CMPhysics, B = globalThis.CMBat, G = P.GEOM;
const lines = [];
function run(key, L, shot, aim, lineOffset, tsOffsetMs) {
  const d = P.DELIVERIES[key], rel = P.solveRelease(d, G.batterStumpsX - L, 0.05, 0), del = P.simulate(rel, d);
  // true line of the ball at the hands' x (what a perfect judge of line would choose)
  const s = del.samples.find(q => q.p[0] >= B.BAT.handsX);
  const input = { shot, aim, yLine: s.p[1] + lineOffset, ts: 0 };
  const ideal = B.idealStart(del, input);
  if (ideal === null) return `${key.padEnd(10)} L=${L} ${shot.padEnd(6)} aim ${aim}: no contact possible on this line`;
  input.ts = ideal + tsOffsetMs / 1000;
  const c = B.findContact(del, input);
  if (!c) return `${key.padEnd(10)} L=${L} ${shot.padEnd(6)} aim ${String(aim).padStart(3)} line ${lineOffset >= 0 ? '+' : ''}${(lineOffset*100).toFixed(0)}cm timing ${tsOffsetMs >= 0 ? '+' : ''}${tsOffsetMs}ms: MISS${del.atStumps.hitsStumps ? ' -> bowled' : ''}`;
  const imp = B.impact(c, input);
  if (!imp) return `${key} separating`;
  const fl = B.flight(c.c, imp.v, { boundary: 65 }), sc = B.score(fl);
  const dir = Math.atan2(imp.v[1], -imp.v[0]) / Math.PI * 180;
  return `${key.padEnd(10)} L=${L} ${shot.padEnd(6)} aim ${String(aim).padStart(3)} line ${lineOffset >= 0 ? '+' : ''}${(lineOffset*100).toFixed(0)}cm timing ${tsOffsetMs >= 0 ? '+' : ''}${String(tsOffsetMs).padStart(3)}ms: contact ${(c.s*100).toFixed(0)}cm from hands${imp.edge > 0 ? ' EDGE ' + imp.edge.toFixed(2) : ''}, bat ${imp.batSpeed.toFixed(1)} m/s, exit ${(Math.hypot(...imp.v)*3.6).toFixed(0)} km/h dir ${dir.toFixed(0)}° elev ${(Math.asin(imp.v[2]/Math.hypot(...imp.v))*180/Math.PI).toFixed(0)}° -> ${sc.label} (${sc.runs})`;
}
for (const [key, L] of [['straight', 4], ['straight', 7], ['outswinger', 6], ['offbreak', 3], ['slower', 6]]) {
  lines.push(run(key, L, 'drive', 0, 0, 0));
  lines.push(run(key, L, 'drive', 0, 0, -40));
  lines.push(run(key, L, 'drive', 0, 0, 40));
  lines.push(run(key, L, 'drive', 0, 0.06, 0));
  lines.push(run(key, L, 'loft', 0, 0, 0));
  lines.push(run(key, L, 'defend', 0, 0, 0));
  lines.push(run(key, L, 'drive', 40, 0, 0));
}
const out = lines.join('\n'); console.log(out); fs.writeFileSync(__dirname + '/check-result.txt', out + '\n');
