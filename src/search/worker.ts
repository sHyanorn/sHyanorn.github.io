// Runs vecindex, compiled from wasm/search, off the main thread (D025).
// Once built, a query arrives as a Float32Array and is answered with an
// Int32Array; engine.ts names their fields.
import { unpack } from './unpack'

interface Vecindex {
  version: string
  start(
    rows: Uint8Array,
    dim: number,
    ef: number,
    unit: boolean,
    graph: Uint8Array | null,
    m: number,
    efConstruction: number,
  ): string | null
  at(x: number, y: number): void
  like(row: number): void
  search(out: Uint8Array): number
  measure(out: Uint8Array, atLeast: number): void
}

interface GoProgram {
  importObject: WebAssembly.Imports
  run(instance: WebAssembly.Instance): Promise<void>
}

declare const Go: new () => GoProgram
declare const vecindex: Vecindex

export interface Start {
  /** The loader of Go's toolchain, and the program it runs. */
  loader: string | null
  program: string | Blob
  rows: Float32Array<ArrayBuffer>
  dim: number
  ef: number
  /** Whether the rows are scaled to unit length. */
  unit: boolean
  /** A graph built beforehand, or null to build one here with `m` and `efConstruction`. */
  graph: Uint8Array<ArrayBuffer> | null
  m: number
  efConstruction: number
}

const NEAREST = 10
/** The times of the search and of comparing every row, and the count of rows missed. */
const HEAD = 3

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
  if (s.loader) await import(/* @vite-ignore */ s.loader)
  const file =
    typeof s.program === 'string'
      ? await fetch(s.program)
      : new Response(s.program)
  const go = new Go()
  const { instance } = await WebAssembly.instantiate(
    await unpack(file),
    go.importObject,
  )
  void go.run(instance)

  const from = performance.now()
  const error = vecindex.start(
    new Uint8Array(s.rows.buffer),
    s.dim,
    s.ef,
    s.unit,
    s.graph,
    s.m,
    s.efConstruction,
  )
  if (error) throw new Error(error)
  const built = performance.now() - from

  const count = s.rows.length / s.dim
  const found = new Int32Array(NEAREST + count)
  const times = new Int32Array(HEAD)
  // Long enough that the clock's step is at most a tenth of what it times.
  const atLeast = Math.max(2, 10 * clockStep())
  self.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    const [x, y, measured] = data
    if (s.dim === 2) vecindex.at(x, y)
    else vecindex.like(x)
    const looked = vecindex.search(new Uint8Array(found.buffer))
    times.fill(0)
    if (measured) vecindex.measure(new Uint8Array(times.buffer), atLeast)
    const length = NEAREST + (measured ? looked : 0)
    const answer = new Int32Array(HEAD + length)
    answer.set(times)
    answer.set(found.subarray(0, length), HEAD)
    self.postMessage(answer, { transfer: [answer.buffer] })
  }
  self.postMessage({ version: vecindex.version, built })
}

self.onmessage = ({ data }: MessageEvent<Start>) => {
  // A rejection alone would not reach the page's `onerror`.
  start(data).catch((error) =>
    setTimeout(() => {
      throw error
    }),
  )
}
