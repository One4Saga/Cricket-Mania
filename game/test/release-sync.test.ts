import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { makeRig, poseBowler, placeRig, handWorld } from '../src/client/figure';
import { fromThree } from '../src/client/coords';
import { DELIVERIES } from '../src/sim/delivery';

// Review 13: the release animation must be synchronised with the authoritative release event.
describe('bowling action release synchronisation', () => {
  for (const [fam, id] of [['pace', 'pace'], ['finger', 'offbreak'], ['wrist', 'legbreak']] as const)
    for (const arm of ['R', 'L'] as const)
      it(`${fam} ${arm}-arm: the bowling hand is at the simulated release point at t = 0`, () => {
        const r = makeRig({ shirt: '#fff' }, 1.9), y0 = arm === 'R' ? 0.22 : -0.22;   // over the wicket (ICC App. A 9)
        placeRig(r, poseBowler(r, { arm, family: fam, runup: 1.4, speed: 6 }, 0, y0), [1, 0, 0]);
        const h = fromThree(handWorld(r, arm, new THREE.Vector3()));
        const rel = [0, y0, DELIVERIES[id]!.releaseHeight];
        expect(Math.hypot(h[0] - rel[0]!, h[1] - rel[1]!, h[2] - rel[2]!)).toBeLessThan(0.16);
      });
});
