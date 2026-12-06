import { describe, expect, it } from 'vitest';
import { BAT, findContact, handsHeightFor, idealSwingStart, impact, type ShotInput } from '../src/sim/bat';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY } from '../src/sim/params';
import { simulateDelivery } from '../src/sim/ball';

function setup(id: string, length: number) {
  const d = DELIVERIES[id]!, { aim } = solveAim(d, GEOMETRY.batterStumpsX - length, 0.05);
  const tr = bowl(d, aim);
  const line = tr.samples.find(s => s.p[0] >= BAT.handsX)!.p[1];
  return { tr, line, handsZ: handsHeightFor(tr.samples) };
}
function play(id: string, length: number, shot: ShotInput['shot'], dtMs: number, lineErr = 0, aimDeg = 0) {
  const { tr, line, handsZ } = setup(id, length);
  const base = { shot, aimDeg, yLine: line + lineErr, handsZ };
  const ideal = idealSwingStart(tr.samples, base)!;
  const input = { ...base, ts: ideal + dtMs / 1000 };
  const c = findContact(tr.samples, input);
  return { c, imp: c ? impact(c, input) : null, tr };
}
const deg = (v: readonly number[]) => ({ dir: Math.atan2(v[1]!, -v[0]!) * 180 / Math.PI, elev: Math.asin(v[2]! / Math.hypot(...v)) * 180 / Math.PI });

describe('bat contact — outcomes emerge from geometry (observations of this configuration, not cricket rules)', () => {
  it('a perfectly timed drive on the line is middled and goes along the aim', () => {
    const { imp } = play('pace', 6, 'drive', 0, 0, 30);
    expect(imp!.edge).toBe(0);
    expect(Math.abs(deg(imp!.v).dir - 30)).toBeLessThan(8);
  });
  it('an early swing sends the ball upward, a late swing sends it down (face angle)', () => {
    const early = play('pace', 6, 'drive', -40).imp!, late = play('pace', 6, 'drive', 30).imp;
    expect(deg(early.v).elev).toBeGreaterThan(10);
    if (late) expect(deg(late.v).elev).toBeLessThan(0);
  });
  it('a line error of 6 cm produces an edge', () => {
    expect(play('pace', 6, 'drive', 0, 0.06).imp!.edge).toBeGreaterThan(0.2);
  });
  it('a soft-hands block deadens the ball', () => {
    const imp = play('pace', 6, 'defend', 0).imp!;
    expect(Math.hypot(...imp.v)).toBeLessThan(10);
  });
  it('does not tunnel through the bat at 160 km/h (swept test, PHY-007)', () => {
    const fast = { p: [0, 0, 1.0] as [number, number, number], v: [44.4, 0, 0] as [number, number, number], w: [0, 0, 0] as [number, number, number] };
    const tr = simulateDelivery(fast, { cs: 0, cl: 0, rho: 1.2 }, { name: 't', e: 0.48, mu: 0.32 });
    const base = { shot: 'drive' as const, aimDeg: 0, yLine: 0, handsZ: handsHeightFor(tr.samples) };
    const ideal = idealSwingStart(tr.samples, base);
    expect(ideal).not.toBeNull();
    expect(findContact(tr.samples, { ...base, ts: ideal! })).not.toBeNull();
  });
  it('a ball 30 cm wide of the bat line is missed', () => {
    const { c } = play('pace', 6, 'drive', 0, 0.3);
    expect(c).toBeNull();
  });
});
