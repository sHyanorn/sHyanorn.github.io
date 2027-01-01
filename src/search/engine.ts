// The page's side of the worker (D025): one query at a time, the newest.
import type { Start } from './worker'

export interface Answer {
  /** The nearest rows, nearest first. */
  nearest: Int32Array
  /** With a measured query: the rows the search looked at, in order. */
  trail: Int32Array
  /** With a measured query: nanoseconds for the search and for comparing every row, and how many of the nearest the search missed. */
  search: number
  all: number
  missed: number
}

export interface Engine {
  version: string
  /** Milliseconds the graph took to build. */
  built: number
  /** Whether the worker is still on the last query. */
  readonly busy: boolean
  ask(
    x: number,
    y: number,
    measured: boolean,
    answer: (a: Answer) => void,
  ): void
}

export function startEngine(worker: Worker, start: Start): Promise<Engine> {
  return new Promise((resolve, reject) => {
    worker.onerror = (event) => reject(new Error(event.message))
    worker.onmessage = ({ data }) => {
      let waiting: ((a: Answer) => void) | null = null
      worker.onmessage = ({ data }: MessageEvent<Int32Array>) => {
        const answer = waiting!
        waiting = null
        answer({
          search: data[0],
          all: data[1],
          missed: data[2],
          nearest: data.subarray(3, 13),
          trail: data.subarray(13),
        })
      }
      resolve({
        version: data.version,
        built: data.built,
        get busy() {
          return waiting !== null
        },
        ask(x, y, measured, answer) {
          waiting = answer
          worker.postMessage(new Float32Array([x, y, measured ? 1 : 0]))
        },
      })
    }
    worker.postMessage(start, [start.rows.buffer])
  })
}
