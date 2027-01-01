// Runs vecindex, compiled from wasm/search, off the main thread (D025). The
// first message holds the points and starts it. The worker says BUILDING once
// it has the program and the version once the graph is built. Then each query
// arrives as a Float32Array, x, y and whether to measure, and is answered with
// an Int32Array: HEAD numbers, the nearest points and, if measured, the trail.
import { BUILDING, HEAD, NEAREST, type Start } from './protocol'
import { unpack } from '../lib/unpack'

interface Vecindex {
  version: string
  build(
    points: Uint8Array,
    m: number,
    efConstruction: number,
    ef: number,
  ): string | null
  search(x: number, y: number, out: Uint8Array): number
  measure(out: Uint8Array, atLeast: number): void
}

interface GoProgram {
  importObject: WebAssembly.Imports
  run(instance: WebAssembly.Instance): Promise<void>
}

declare const Go: new () => GoProgram
declare const vecindex: Vecindex

/** Rounds of both timed ways before the worker says that it is ready. */
const WARM = 20

/** The step of the browser's clock in milliseconds: the smallest change seen in a few. */
function clockStep(): number {
  let step = Infinity
  for (let i = 0; i < 4; i++) {
    const from = performance.now()
    let to = from
    while (to === from) to = performance.now()
    step = Math.min(step, to - from)
  }
  return step
}

async function start(s: Start): Promise<void> {
  await import(/* @vite-ignore */ s.loader)
  const file = await fetch(s.program)
  if (!file.ok) throw new Error(`${s.program}: ${file.status}`)
  const go = new Go()
  const { instance } = await WebAssembly.instantiate(
    await unpack(file),
    go.importObject,
  )
  void go.run(instance)

  self.postMessage(BUILDING)
  const error = vecindex.build(
    new Uint8Array(s.points.buffer),
    s.m,
    s.efConstruction,
    s.ef,
  )
  if (error) throw new Error(error)

  const found = new Int32Array(NEAREST + s.points.length / 2)
  const head = new Int32Array(HEAD)
  // Long enough that the clock's step is at most a tenth of what it times.
  const atLeast = Math.max(2, 10 * clockStep())
  // Browsers start WebAssembly on code compiled in haste and compile what runs
  // often again. Before that the search, which is more code than the loop it
  // stands beside, often took longer. So both run first, for 2 ms a round each
  // at points spread over the field, and these times are dropped.
  for (let i = 0; i < WARM; i++) {
    const at = 2 * Math.floor((i * s.points.length) / (2 * WARM))
    const [x, y] = s.points.subarray(at)
    vecindex.search(x, y, new Uint8Array(found.buffer))
    vecindex.measure(new Uint8Array(head.buffer), 2)
  }
  self.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    const [x, y, measured] = data
    const looked = vecindex.search(x, y, new Uint8Array(found.buffer))
    head.fill(0)
    if (measured) vecindex.measure(new Uint8Array(head.buffer), atLeast)
    const length = NEAREST + (measured ? looked : 0)
    const answer = new Int32Array(HEAD + length)
    answer.set(head)
    answer.set(found.subarray(0, length), HEAD)
    self.postMessage(answer, { transfer: [answer.buffer] })
  }
  self.postMessage(vecindex.version)
}

self.onmessage = ({ data }: MessageEvent<Start>) => {
  // A rejection alone would not reach the page's `onerror`.
  start(data).catch((error) =>
    setTimeout(() => {
      throw error
    }),
  )
}
