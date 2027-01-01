import { describe, expect, it } from 'vitest'
import { t } from '../lib/i18n'
import { cloud, COUNT } from './cloud'
import { CLEAR, MAX_BOXES, open, type View } from './geometry'
import { duration } from './readout'
import plane from './shaders/plane.glsl?raw'

describe('cloud', () => {
  it('gives the same points on every visit', () => {
    const points = cloud()
    expect(points.length).toBe(2 * COUNT)
    expect(points.every(Number.isFinite)).toBe(true)
    expect(points).toEqual(cloud())
  })

  it('has as many points as the readout says', () => {
    const count = COUNT.toLocaleString('en')
    for (const lang of ['en', 'zh'] as const)
      for (const key of ['searchTrail', 'searchAll'] as const)
        expect(t(lang, key)).toContain(count)
  })
})

describe('open', () => {
  const view: View = {
    width: 1000,
    height: 800,
    scale: 1,
    dx: 0,
    dy: 0,
    foot: [500, 600],
    boxes: [[100, 100, 300, 140]],
  }

  it('hides points at the text and shows them in full away from it', () => {
    expect(open(view, 200, 120)).toBe(0)
    expect(open(view, 300 + CLEAR.from, 120)).toBe(0)
    expect(open(view, 300 + CLEAR.to, 120)).toBe(1)
    const between = open(view, 300 + (CLEAR.from + CLEAR.to) / 2, 120)
    expect(between).toBeCloseTo(0.5)
  })

  it('fades points out at the foot', () => {
    expect(open(view, 700, 500)).toBe(1)
    expect(open(view, 700, 600)).toBe(0)
  })

  it('has room for as many boxes in the shader as here', () => {
    expect(plane).toContain(`MAX_BOXES = ${MAX_BOXES};`)
  })
})

describe('duration', () => {
  it('writes at most three figures and a unit', () => {
    expect(duration(640)).toEqual(['640', 'ns'])
    expect(duration(999)).toEqual(['999', 'ns'])
    expect(duration(1000)).toEqual(['1.0', 'µs'])
    expect(duration(5340)).toEqual(['5.3', 'µs'])
    expect(duration(9960)).toEqual(['10', 'µs'])
    expect(duration(999_400)).toEqual(['999', 'µs'])
    expect(duration(999_600)).toEqual(['1.0', 'ms'])
    expect(duration(12_300_000)).toEqual(['12', 'ms'])
  })
})
