// The field as a still picture on a 2D canvas (D025): what a touch screen
// shows before a tap. The same points, sizes and opacities as the renderer.
import { DOT, open, type View } from './geometry'

/** Points of like opacity are filled together, in this many steps. */
const STEPS = 12

export function paint(
  canvas: HTMLCanvasElement,
  dots: Float32Array,
  view: View,
  color: string,
  ratio: number,
): void {
  canvas.width = Math.round(view.width * ratio)
  canvas.height = Math.round(view.height * ratio)
  const ctx = canvas.getContext('2d')!
  ctx.scale(ratio, ratio)
  ctx.fillStyle = color
  const layers = Array.from({ length: STEPS }, () => new Path2D())
  for (let i = 0; i < dots.length; i += DOT) {
    const x = dots[i] * view.scale + view.dx
    const y = dots[i + 1] * view.scale + view.dy
    const r = dots[i + 2]
    if (x < -r || y < -r || x > view.width + r || y > view.height + r) continue
    const layer = Math.round(dots[i + 3] * open(view, x, y) * STEPS)
    if (!layer) continue
    layers[layer - 1].moveTo(x + r, y)
    layers[layer - 1].arc(x, y, r, 0, 7)
  }
  layers.forEach((layer, i) => {
    ctx.globalAlpha = (i + 1) / STEPS
    ctx.fill(layer)
  })
}
