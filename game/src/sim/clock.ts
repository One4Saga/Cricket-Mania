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
  private releaseWall: number;
  private pausedAt: number | null = null;

  /** @param startWall wall time the run-up starts; @param runupSim run-up length in simulation seconds;
   *  @param deadline last simulation time a swing may START (ball reaches the striker's stumps plane). */
  constructor(startWall: number, runupSim: number, settings: DeliverySettings, readonly deadline: number) {
    if (!(settings.speed > 0)) throw new Error('speed must be positive');
    this.settings = Object.freeze({ ...settings });
    this.releaseWall = startWall + (runupSim * 1000) / settings.speed;
  }

  /** Simulation time (s, 0 = release) for a wall time. While paused, time stands still. */
  simTime(wall: number): number {
    const w = this.pausedAt ?? wall;
    return ((w - this.releaseWall) / 1000) * this.settings.speed;
  }

  pause(wall: number) { if (this.pausedAt === null) this.pausedAt = wall; }
  resume(wall: number) { if (this.pausedAt !== null) { this.releaseWall += wall - this.pausedAt; this.pausedAt = null; } }
  get paused() { return this.pausedAt !== null; }

  /** Map an input event onto the timeline; null when outside the accepted range. */
  acceptSwing(eventWall: number): number | null {
    if (this.pausedAt !== null && eventWall > this.pausedAt) return null;
    const t = this.simTime(eventWall);
    return t >= EARLIEST_SWING && t <= this.deadline ? t : null;
  }

  get releaseWallTime() { return this.releaseWall; }
}
