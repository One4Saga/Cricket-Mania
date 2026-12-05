import { describe, expect, it } from 'vitest';
import { resolveBall, toBallOutcome } from '../src/sim/adjudicate';
import { BAT, handsHeightFor, idealSwingStart } from '../src/sim/bat';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY } from '../src/sim/params';

function delivery(id: string, length: number, y = 0) {
  const d = DELIVERIES[id]!; return bowl(d, solveAim(d, GEOMETRY.batterStumpsX - length, y).aim);
}
function shotFor(tr: ReturnType<typeof bowl>, shot: 'drive' | 'loft' | 'defend', dtMs = 0, aimDeg = 0, lineErr = 0) {
  const yLine = tr.samples.find(s => s.p[0] >= BAT.handsX)!.p[1] + lineErr;
  const base = { shot, aimDeg, yLine, handsZ: handsHeightFor(tr.samples) };
  return { ...base, ts: idealSwingStart(tr.samples, base)! + dtMs / 1000 };
}

describe('adjudication', () => {
  it('leaving a straight full ball that hits the stumps is bowled; a wide one is a good leave', () => {
    expect(resolveBall(delivery('pace', 2.5, 0), null).kind).toBe('bowled');
    expect(resolveBall(delivery('pace', 6, 0.6), null).kind).toBe('left');
  });
  it('a perfect lofted drive clears or reaches the rope', () => {
    const tr = delivery('pace', 6, 0.05);
    expect(['four', 'six']).toContain(resolveBall(tr, shotFor(tr, 'loft')).kind);
  });
  it('a block scores nothing', () => {
    const tr = delivery('pace', 6, 0.05);
    const r = resolveBall(tr, shotFor(tr, 'defend'));
    expect(r.runs).toBe(0); expect(r.contact).not.toBeNull();
  });
  it('maps to match outcomes: a boundary sets the allowance, bowled is a dismissal', () => {
    const tr = delivery('pace', 6, 0.05);
    const r = resolveBall(tr, shotFor(tr, 'loft'));
    expect(toBallOutcome(r, 3).outcome.boundary).toBe(r.runs as 4 | 6);
    expect(toBallOutcome(resolveBall(delivery("pace", 2.5, 0), null), 3).outcome.dismissal?.kind).toBe('bowled');
  });
  it('is deterministic', () => {
    const tr = delivery('outswinger', 7, 0.1), s = shotFor(tr, 'drive', 10, 15);
    expect(resolveBall(tr, s).label).toBe(resolveBall(tr, s).label);
    expect(resolveBall(tr, s).after?.end).toEqual(resolveBall(tr, s).after?.end);
  });
});

import { findContact as fc2 } from '../src/sim/bat';
import { terminalTime } from '../src/sim/adjudicate';
import { bowl as bowl2, solveAim as aim2, DELIVERIES as D2 } from '../src/sim/delivery';
import { GEOMETRY as G2 } from '../src/sim/params';
describe('chronological resolution — review 12 PHY-011', () => {
  it('no contact is found after the ball has reached the stumps', () => {
    const d = D2.pace!, traj = bowl2(d, aim2(d, G2.batterStumpsX - 5, 0).aim);
    const tStump = terminalTime(traj);
    expect(Number.isFinite(tStump)).toBe(true);
    // a very late swing that could only meet the ball beyond the stumps
    for (let ts = tStump - 0.3; ts < tStump + 0.2; ts += 0.01) {
      const c = fc2(traj.samples, { shot: 'drive', ts, aimDeg: 0, yLine: 0, handsZ: 0.95 }, tStump);
      if (c) expect(c.t).toBeLessThanOrEqual(tStump);
    }
  });
});
