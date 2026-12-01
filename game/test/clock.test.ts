import { describe, expect, it } from 'vitest';
import { DeliveryClock, EARLIEST_SWING } from '../src/sim/clock';

/** Simulate a frame loop at `fps` and deliver one keypress at `pressWall` the way a browser does: the event (with its
 *  own timestamp) is dispatched at the first frame boundary after it occurs, possibly much later during a stall. */
function run(fps: number, pressWall: number, stall?: { at: number; ms: number }) {
  const clock = new DeliveryClock(1000, 1.3, { speed: 1, lineAssist: true }, 0.7);
  let accepted: number | null = null, dispatched = false;
  for (let wall = 1000; wall < 4000; wall += 1000 / fps) {
    if (stall && wall >= stall.at && wall < stall.at + 1000 / fps) wall += stall.ms;
    if (!dispatched && wall >= pressWall) { accepted = clock.acceptSwing(pressWall); dispatched = true; }
  }
  return accepted;
}

describe('delivery clock — review 12 CTL-011/012', () => {
  const press = 1000 + 1300 + 412;   // 0.412 s after release
  it('the same keypress maps to the same simulation time at 30, 60 and 120 fps', () => {
    const r = [30, 60, 120].map(f => run(f, press));
    for (const t of r) expect(t).toBeCloseTo(0.412, 9);
  });
  it('a frame stall between the press and the next frame does not move or drop the swing', () => {
    expect(run(60, press, { at: press - 5, ms: 450 })).toBeCloseTo(0.412, 9);
  });
  it('rejects swings outside the window', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    expect(c.acceptSwing(1300 + (EARLIEST_SWING - 0.01) * 1000)).toBeNull();
    expect(c.acceptSwing(1300 + 710)).toBeNull();
    expect(c.acceptSwing(1300 + 700)).toBeCloseTo(0.7, 9);
  });
  it('settings are locked at creation (speed change mid-ball has no effect)', () => {
    const s = { speed: 0.5, lineAssist: true };
    const c = new DeliveryClock(0, 1.3, s, 0.7);
    s.speed = 1; s.lineAssist = false;
    expect(c.settings).toEqual({ speed: 0.5, lineAssist: true });
    expect(c.simTime(2600 + 1000)).toBeCloseTo(0.5, 9);   // half speed: release at 2.6 s wall
    expect(Object.isFrozen(c.settings)).toBe(true);
  });
  it('pause freezes the timeline (tab hidden); resume continues it', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    c.pause(1500);                                  // hidden 0.2 s after release
    expect(c.simTime(9000)).toBeCloseTo(0.2, 9);
    expect(c.acceptSwing(5000)).toBeNull();         // input while hidden is ignored
    c.resume(9000);
    expect(c.simTime(9100)).toBeCloseTo(0.3, 9);
    expect(c.acceptSwing(9100)).toBeCloseTo(0.3, 9);
  });

  // CTL-014: inputs around pause boundaries, delayed dispatch, repeated pauses
  it('input just before a pause keeps its original time even if dispatched after resume', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    c.pause(1500); c.resume(4000);
    expect(c.acceptSwing(1490)).toBeCloseTo(0.19, 9);
  });
  it('an input timestamped during a past pause is rejected after resume (no free thinking time)', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    c.pause(1500); c.resume(4000);
    expect(c.acceptSwing(2500)).toBeNull();
    expect(c.acceptSwing(4010)).toBeCloseTo(0.21, 9);
  });
  it('multiple pauses keep one continuous timeline', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    c.pause(1400); c.resume(2000); c.pause(2100); c.resume(5000);
    expect(c.simTime(5100)).toBeCloseTo(0.3, 9);    // 0.1 + 0.1 + 0.1 running time after release
    expect(c.acceptSwing(1450)).toBeNull();          // during the first pause
    expect(c.acceptSwing(2050)).toBeCloseTo(0.15, 9);
  });
  it('a delayed event gives no timing advantage: its time comes from its own timestamp', () => {
    const c = new DeliveryClock(0, 1.3, { speed: 1, lineAssist: false }, 0.7);
    const t1 = c.acceptSwing(1800);                  // dispatched late, e.g. after a 300 ms stall
    expect(t1).toBeCloseTo(0.5, 9);
  });
});
