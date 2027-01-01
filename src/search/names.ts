// Names beside the lit words (D026), as HTML over the canvas.
import { place, type Lens, type View } from './geometry'

const SPACE = 6
/** Places tried around a word, as shares of the label's size, then farther out. */
const SIDES = [
  [1, 0],
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, -1],
  [-1, -1],
  [1, 1],
  [-1, 1],
]

interface Label {
  element: HTMLElement
  x: number
  y: number
  row: number
  width: number
  height: number
}

export class Names {
  #box: HTMLElement
  #labels: Label[] = []

  constructor(box: HTMLElement) {
    this.#box = box
  }

  /** Names the query, first, and its nearest words; a name with no free place beside its word is left out. */
  show(
    rows: number[],
    names: string[],
    places: Float32Array,
    view: View,
    lens: Lens,
  ): void {
    this.#box.replaceChildren()
    const taken = view.boxes.map(([l, t, r, b]) => [
      l - 14,
      t - 14,
      r + 14,
      b + 14,
    ])
    this.#labels = []
    const points = rows.map((row) =>
      place(view, lens, places[2 * row], places[2 * row + 1]),
    )
    for (const [x, y] of points) taken.push([x - 3, y - 3, x + 3, y + 3])
    rows.forEach((row, i) => {
      const element = document.createElement('span')
      element.textContent = names[row]
      if (i === 0) element.className = 'query'
      this.#box.append(element)
      const width = element.offsetWidth
      const height = element.offsetHeight
      const [px, py] = points[i]
      for (const out of [1, 2.2, 3.6])
        for (const [sx, sy] of SIDES) {
          const x =
            px +
            sx * (width / 2 + SPACE) * (sx ? 1 : 0) +
            sx * (out - 1) * height
          const y = py + sy * (height / 2 + SPACE) * out
          const box = [
            x - width / 2,
            y - height / 2,
            x + width / 2,
            y + height / 2,
          ]
          if (
            box[0] < 4 ||
            box[1] < 4 ||
            box[2] > view.width - 4 ||
            box[3] > view.foot[1] ||
            taken.some(
              (t) =>
                box[0] < t[2] &&
                box[2] > t[0] &&
                box[1] < t[3] &&
                box[3] > t[1],
            )
          )
            continue
          taken.push(box)
          this.#labels.push({
            element,
            row,
            width,
            height,
            x: x - px,
            y: y - py,
          })
          return
        }
      element.remove()
    })
    this.follow(places, view, lens)
  }

  /** Keeps each name beside its word as the lens moves. */
  follow(places: Float32Array, view: View, lens: Lens): void {
    for (const { element, row, x, y, width, height } of this.#labels) {
      const [px, py] = place(view, lens, places[2 * row], places[2 * row + 1])
      element.style.transform = `translate(${(px + x - width / 2).toFixed(1)}px, ${(py + y - height / 2).toFixed(1)}px)`
    }
  }

  clear(): void {
    this.#labels = []
    this.#box.replaceChildren()
  }
}
