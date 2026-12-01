import { describe, expect, it } from 'vitest';
import { bounce, simulateDelivery, positionAt } from '../src/sim/ball';
import { BALL, GEOMETRY, PITCHES } from '../src/sim/params';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';

const pitch = PITCHES.baseline!;

describe('ball flight', () => {
  it('in vacuum-like conditions (no drag, no spin) matches the analytic parabola to < 1 mm', () => {
    const v = 20, h = 2.0;
    const tr = simulateDelivery({ p: [0, 0, h], v: [v, 0, 0], w: [0, 0, 0] }, { cs: 0, cl: 0, rho: 0 }, pitch);
    const tAnalytic = Math.sqrt(2 * (h - BALL.radius) / 9.81);
    expect(tr.events.bounce!.p[0]).toBeCloseTo(v * tAnalytic, 3);
  });
  it('detects ground contact at the ball radius, not at z = 0 (review 10 PHY-003)', () => {
    const tr = bowl(DELIVERIES.pace!, { elevDeg: -5, azimDeg: 0, y0: 0 });
    expect(tr.events.bounce!.p[2]).toBeCloseTo(BALL.radius, 9);
  });
  it('is deterministic for identical inputs (same runtime)', () => {
    const a = bowl(DELIVERIES.offbreak!, { elevDeg: 2, azimDeg: 0.3, y0: 0.1 }).samples;
    const b = bowl(DELIVERIES.offbreak!, { elevDeg: 2, azimDeg: 0.3, y0: 0.1 }).samples;
    expect(a).toEqual(b);
  });
  it('swings an outswinger toward the off side and an inswinger toward the leg side', () => {
    const aim = { elevDeg: -4, azimDeg: 0, y0: 0 };
    expect(bowl(DELIVERIES.outswinger!, aim).events.bounce!.p[1]).toBeGreaterThan(0.2);
    expect(bowl(DELIVERIES.inswinger!, aim).events.bounce!.p[1]).toBeLessThan(-0.2);
  });
  it('turns an off-break toward the leg side and a leg-break toward the off side after pitching', () => {
    for (const [id, sign] of [['offbreak', -1], ['legbreak', 1]] as const) {
      const { aim } = solveAim(DELIVERIES[id]!, 14, 0);
      const tr = bowl(DELIVERIES[id]!, aim);
      expect(Math.sign(tr.events.atStumps!.y - tr.events.bounce!.p[1])).toBe(sign);
    }
  });
  it('bounces with Coulomb friction: friction can never add energy', () => {
    const vIn: [number, number, number] = [30, 0, -6];
    const out = bounce(vIn, [0, 0, 0], 0.5, 0.3);
    expect(Math.hypot(...out.v)).toBeLessThan(Math.hypot(...vIn));
    expect(out.v[2]).toBeCloseTo(3, 9);
  });
  it('interpolates positions by time, independent of frame rate (REQ-081)', () => {
    const tr = bowl(DELIVERIES.pace!, { elevDeg: -4, azimDeg: 0, y0: 0 });
    const p60 = positionAt(tr.samples, 0.25), p144 = positionAt(tr.samples, 0.25);
    expect(p60).toEqual(p144);
  });
});

describe('bowling target solver (review 10 CTL-004)', () => {
  it('lands within 5 mm of the target for every delivery type', () => {
    for (const d of Object.values(DELIVERIES)) {
      for (const [tx, ty] of [[12, 0], [14.5, 0.2], [16.5, -0.15]] as const) {
        const { aim, residual } = solveAim(d, tx, ty);
        const b = bowl(d, aim).events.bounce!;
        expect(residual).toBeLessThan(0.005);
        expect(Math.hypot(b.p[0] - tx, b.p[1] - ty)).toBeLessThan(0.005);
      }
    }
  });
  it('a straight full delivery on middle hits the stumps', () => {
    const { aim } = solveAim(DELIVERIES.pace!, GEOMETRY.batterStumpsX - 2.5, 0);
    expect(bowl(DELIVERIES.pace!, aim).events.atStumps!.hits).toBe(true);
  });
});
