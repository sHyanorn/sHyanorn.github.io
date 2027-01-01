// The plane the points lie on, and how it meets the screen (D025). The WebGL
// renderer, the still picture and the labels share this one mapping.

/** The plane's size in units of its own; it covers the canvas like `object-fit: cover`. */
export const PLANE = { width: 1600, height: 1000 }

/** A point as the renderer takes it: x, y, radius, opacity, and 0 to 1 from the resting to the lit colour. */
export const DOT = 5
/** A line: both ends, their opacities, and the width. */
export const LINE = 7

/** Text that points keep clear of: left, top, right, bottom. */
export type Box = [number, number, number, number]
export const MAX_BOXES = 24
/** Points are gone this close to a text box, and whole this far from it, in px. */
export const CLEAR = { from: 8, to: 84 }

export interface View {
  /** The canvas in CSS px. */
  width: number
  height: number
  /** Plane to canvas: scale, then shift. */
  scale: number
  dx: number
  dy: number
  /** Points fade out between these heights, above the columns under the field. */
  foot: [number, number]
  boxes: Box[]
}

/** Around the query the plane opens like a lens, so that near points come apart. */
export interface Lens {
  x: number
  y: number
  radius: number
  /** 0 is flat; the centre is enlarged 1 + power times. */
  power: number
}

/** Fits a plane of the given size to a canvas; `anchor` is the share of the cut-off width on the left. */
export function fit(
  width: number,
  height: number,
  plane: { width: number; height: number },
  anchor: number,
): Pick<View, 'width' | 'height' | 'scale' | 'dx' | 'dy'> {
  const scale = Math.max(width / plane.width, height / plane.height)
  return {
    width,
    height,
    scale,
    dx: (width - plane.width * scale) * anchor,
    dy: (height - plane.height * scale) / 2,
  }
}

export function smoothstep(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** Where a point of the plane shows under the lens. */
export function place(
  view: View,
  lens: Lens,
  x: number,
  y: number,
): [number, number] {
  const px = x * view.scale + view.dx
  const py = y * view.scale + view.dy
  const vx = px - lens.x
  const vy = py - lens.y
  const r = Math.hypot(vx, vy) / lens.radius
  if (r >= 1) return [px, py]
  const k = (1 + lens.power) / (1 + lens.power * r)
  return [lens.x + vx * k, lens.y + vy * k]
}

/** How much of a point shows at a place on the canvas: 0 at the text, 1 in the open. */
export function open(view: View, x: number, y: number): number {
  let shown = 1 - smoothstep(view.foot[0], view.foot[1], y)
  for (const [left, top, right, bottom] of view.boxes) {
    const away = Math.hypot(
      Math.max(left - x, x - right, 0),
      Math.max(top - y, y - bottom, 0),
    )
    shown = Math.min(shown, smoothstep(CLEAR.from, CLEAR.to, away))
  }
  return shown
}
