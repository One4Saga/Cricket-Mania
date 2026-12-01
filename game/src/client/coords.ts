/**
 * The ONLY place that converts simulation coordinates to Three.js coordinates.
 * Sim frame: x toward the batter, +y = bowler's right = OFF side (RH batter), z up. That frame is mirror-handed
 * (left-handed); Three.js is right-handed. The mapping (x, y, z) -> (-y, z, x) has determinant -1, i.e. it is the
 * mirror that puts the off side on the correct side of the screen. Never convert anywhere else.
 */
import { Vector3 } from 'three';
import type { Vec3 } from '../sim';

export const toThree = (p: Vec3, out = new Vector3()): Vector3 => out.set(-p[1], p[2], p[0]);
export const fromThree = (v: Vector3): Vec3 => [v.z, -v.x, v.y];
