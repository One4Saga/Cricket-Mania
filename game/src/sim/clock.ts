/**
 * Delivery clock — the authoritative per-delivery timeline (review 12 CTL-011/012).
 *
 * - Speed and assist settings are LOCKED when the delivery is created; changing them mid-ball has no effect until the
 *   next delivery (CTL-011).
 * - Input is accepted against the delivery's own timeline using the event timestamp, never the frame phase (CTL-012).
 *   The same physical keypress maps to the same simulation time at 30, 60 or 120 fps and across frame stalls.
 * - Pausing (tab hidden) freezes the timeline; resuming continues it where it stopped.
 * Pure: wall times are passed in (milliseconds on the input-event clock) — no clock reads here (ADR-002).
 */
export interface DeliverySettings { readonly speed: number; readonly lineAssist: boolean }

/** Earliest accepted swing start before release (anticipation), simulation seconds. PROVISIONAL. */
export const EARLIEST_SWING = -0.3;

export class DeliveryClock {
  readonly settings: DeliverySettings;
  private readonly releaseWall: number;                 // release, ignoring pauses
  private readonly pauses: { from: number; to: number }[] = [];   // closed pause intervals, wall ms
  private pausedAt: number | null = null;

  /** @param startWall wall time the run-up starts; @param runupSim run-up length in simulation seconds;
   *  @param deadline last simulation time a swing may START (ball reaches the striker's stumps plane). */
  constructor(startWall: number, runupSim: number, settings: DeliverySettings, readonly deadline: number) {
    if (!(settings.speed > 0)) throw new Error('speed must be positive');
    this.settings = Object.freeze({ ...settings });
    this.releaseWall = startWall + (runupSim * 1000) / settings.speed;
  }

  /** Paused wall time before `wall` (closed pauses plus the open one). */
  private pausedBefore(wall: number): number {
    let ms = 0;
    for (const p of this.pauses) ms += Math.max(0, Math.min(wall, p.to) - p.from);
    if (this.pausedAt !== null) ms += Math.max(0, wall - this.pausedAt);
    return ms;
  }
  private inPause(wall: number): boolean {
    return this.pauses.some(p => wall > p.from && wall < p.to) || (this.pausedAt !== null && wall > this.pausedAt);
  }

  /** Simulation time (s, 0 = release) for a wall time. Paused intervals do not advance it. */
  simTime(wall: number): number {
    return ((wall - this.releaseWall - this.pausedBefore(wall)) / 1000) * this.settings.speed;
  }

  pause(wall: number) { if (this.pausedAt === null) this.pausedAt = wall; }
  resume(wall: number) { if (this.pausedAt !== null) { this.pauses.push({ from: this.pausedAt, to: Math.max(wall, this.pausedAt) }); this.pausedAt = null; } }
  get paused() { return this.pausedAt !== null; }

  /** Map an input event onto the timeline by its own timestamp; null when outside the accepted range or when the
   *  event happened while paused (no free thinking time). Late dispatch neither helps nor hurts (CTL-012/014). */
  acceptSwing(eventWall: number): number | null {
    if (this.inPause(eventWall)) return null;
    const t = this.simTime(eventWall);
    return t >= EARLIEST_SWING && t <= this.deadline ? t : null;
  }

  /** Wall time of release on the current timeline (for presentation/tests). */
  get releaseWallTime() { let ms = 0; for (const p of this.pauses) ms += p.to - p.from; return this.releaseWall + ms; }
}
