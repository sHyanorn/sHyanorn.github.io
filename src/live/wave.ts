// The log as a picture: a column for every so many commands, as tall as the
// largest quantity among them. Columns fill from the left; when they run out,
// each takes in its neighbour and the picture halves.
export const COLUMNS = 192
export const HEIGHT = 32

export class Wave {
  #tall = new Uint16Array(COLUMNS)
  #own = new Uint8Array(COLUMNS)
  /** Commands in a column. */
  #each = 8
  #commands = 0

  add(log: ArrayLike<number>): void {
    for (let i = 0; i < log.length; i++) {
      if (this.#commands === this.#each * COLUMNS) this.#halve()
      const column = Math.floor(this.#commands++ / this.#each)
      const qty = Math.min(log[i] >> 1, 100)
      if (qty > this.#tall[column]) this.#tall[column] = qty
      if (log[i] & 1) this.#own[column] = 1
    }
  }

  #halve(): void {
    for (let i = 0; i < COLUMNS / 2; i++) {
      this.#tall[i] = Math.max(this.#tall[2 * i], this.#tall[2 * i + 1])
      this.#own[i] = this.#own[2 * i] | this.#own[2 * i + 1]
    }
    this.#tall.fill(0, COLUMNS / 2)
    this.#own.fill(0, COLUMNS / 2)
    this.#each *= 2
  }

  /** How far across the picture a number of commands reaches, from 0 to 1. */
  reach(commands: number): number {
    return commands / (this.#each * COLUMNS)
  }

  /** An SVG path of the made-up traders' columns, or of the visitor's. */
  path(own: boolean): string {
    let d = ''
    for (let i = 0; i < COLUMNS; i++) {
      if (!this.#tall[i] || (this.#own[i] === 1) !== own) continue
      const half = own
        ? HEIGHT / 2
        : 1 + (Math.sqrt(this.#tall[i]) / 10) * (HEIGHT / 2 - 2)
      d += `M${i + 0.5} ${(HEIGHT / 2 - half).toFixed(1)}v${(2 * half).toFixed(1)}`
    }
    return d
  }
}
