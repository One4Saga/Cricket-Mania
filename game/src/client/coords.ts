/**
 * The ONLY place that converts simulation coordinates to Three.js coordinates. Never convert anywhere else.
 * Sim frame: x toward the batter, +y = OFF side of a right-handed batter, z up. For a right-hander the off side is the
 * BOWLER'S LEFT (Wikipedia "Off side", 2026-12-06: "To the opposing bowler facing a right-hand batsman, it is the left
 * side of the field"), and the simulation already places right-arm over-the-wicket releases on -y (bowler's right).
 * So the sim frame (forward, left, up) is right-handed, like Three.js, and the mapping is a plain rotation:
 * (x, y, z) -> (y, z, x), determinant +1. From M1 to 2026-12-06 it was the mirror (-y, z, x), which drew every scene
 * as its mirror image (a right-arm bowler to a "right-handed" batter looked like a left-hander's field). Found when the
 * VIG-001 skinned batter, authored as a real right-hander, came out facing the wrong way.
 */
import { Vector3 } from 'three';
import type { Vec3 } from '../sim';

export const toThree = (p: Vec3, out = new Vector3()): Vector3 => out.set(p[1], p[2], p[0]);
export const fromThree = (v: Vector3): Vec3 => [v.z, v.x, v.y];
