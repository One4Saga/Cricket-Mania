/**
 * Fixed-step game loop with interpolated rendering. Update runs at a fixed rate whatever the display refresh rate
 * (REQ-081: higher fps must not change gameplay). Rendering receives the leftover fraction for interpolation.
 */
export interface LoopHooks { update(dt: number): void; render(alpha: number, now: number): void }

export function startLoop(hooks: LoopHooks, hz = 120, maxCatchUp = 8): () => void {
  const dt = 1 / hz;
  let last = performance.now(), acc = 0, raf = 0, running = true;
  const frame = (now: number) => {
    if (!running) return;
    acc += Math.min(0.25, (now - last) / 1000);   // clamp long stalls (tab switch)
    last = now;
    let n = 0;
    while (acc >= dt && n < maxCatchUp) { hooks.update(dt); acc -= dt; n++; }
    if (n === maxCatchUp) acc = 0;                  // drop backlog rather than spiral
    hooks.render(acc / dt, now);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { running = false; cancelAnimationFrame(raf); };
}
