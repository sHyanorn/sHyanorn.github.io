// The page's side of the worker (D025): one query at a time.
import { BUILDING, HEAD, NEAREST, type Start } from './protocol'

export interface Answer {
  /** The nearest points, nearest first. */
  nearest: Int32Array
  /** With a measured query: the points that the search looked at, in order. */
  trail: Int32Array
  /** With a measured query: nanoseconds for the search and for comparing every point, and how many of the nearest the search missed. */
  search: number
  all: number
  missed: number
}

export interface Engine {
  /** The version of vecindex that runs. */
  version: string
  /** Whether the worker is still on the last query. */
  readonly busy: boolean
  ask(
    x: number,
    y: number,
    measured: boolean,
    answer: (a: Answer) => void,
  ): void
}

/** Starts the worker; `building` is called once the program has arrived. */
export function startEngine(
  worker: Worker,
  start: Start,
  building: () => void,
): Promise<Engine> {
  return new Promise((resolve, reject) => {
    worker.onerror = (event) => {
      event.preventDefault()
      worker.terminate()
      reject(new Error(event.message))
    }
    worker.onmessage = ({ data: version }: MessageEvent<string>) => {
      if (version === BUILDING) return building()
      let waiting: ((a: Answer) => void) | null = null
      worker.onmessage = ({ data }: MessageEvent<Int32Array>) => {
        const answer = waiting!
        waiting = null
        answer({
          search: data[0],
          all: data[1],
          missed: data[2],
          nearest: data.subarray(HEAD, HEAD + NEAREST),
          trail: data.subarray(HEAD + NEAREST),
        })
      }
      resolve({
        version,
        get busy() {
          return waiting !== null
        },
        ask(x, y, measured, answer) {
          waiting = answer
          worker.postMessage(new Float32Array([x, y, measured ? 1 : 0]))
        },
      })
    }
    worker.postMessage(start, [start.points.buffer])
  })
}
