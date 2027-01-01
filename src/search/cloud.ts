// The made-up points of the first screen (D025): the same on every visit.
import { PLANE } from './geometry'

export const COUNT = 20_000
const SEED = 27

/** Mulberry32, a small generator of 32 bits of state (Tommy Ettinger, public domain). */
export function random(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** One point in this many lies anywhere at all. */
const LOOSE = 8
/** How far the others are strewn about the curve, in units of the plane. */
const SPREAD = 4.5

/**
 * COUNT places on the plane, x and y in turn: steps of Clifford's map, whose
 * orbit gathers into folded bands, strewn a little so that no two coincide.
 */
export function cloud(): Float32Array {
  const next = random(SEED)
  const normal = () =>
    Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())
  const points = new Float32Array(2 * COUNT)
  let x = 0.1
  let y = 0.1
  for (let i = 0; i < points.length; i += 2) {
    ;[x, y] = [
      Math.sin(1.1 * y) - 1.03 * Math.cos(1.1 * x),
      Math.sin(-1.32 * x) + 1.54 * Math.cos(-1.32 * y),
    ]
    const loose = next() * LOOSE < 1
    points[i] = loose
      ? next() * PLANE.width
      : ((x + 1.88) / 3) * PLANE.width + SPREAD * normal()
    points[i + 1] = loose
      ? next() * PLANE.height
      : ((y + 1.97) / 4.17) * PLANE.height + SPREAD * normal()
  }
  return points
}
