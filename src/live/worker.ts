// The matching core and its made-up traders, off the page's thread. Frames go
// to the page as Int32Arrays, the rest as small messages.

interface Core {
  mem: WebAssembly.Memory
  start(): void
  step(now: number): number
  place(side: number, price: number, qty: number, now: number): number
  cancel(id: number, now: number): void
  frame(from: number): number
  crash(): void
  replay(): void
  replayedHash(): bigint
  rebuild(to: number): void
  send(n: number): number
  logged(): number
}

export type ToWorker =
  | {
      type: 'load'
      loader: string
      wasm: string | ArrayBuffer | WebAssembly.Module
    }
  | { type: 'run'; on: boolean }
  | { type: 'step'; n: number }
  | { type: 'place'; side: number; price: number; qty: number }
  | { type: 'cancel'; id: number }
  | { type: 'crash' }
  | { type: 'recover'; slow: boolean }
  | { type: 'send' }
  | { type: 'log' }

export type FromWorker =
  | { type: 'ready'; module: WebAssembly.Module }
  | { type: 'failed'; reason: string }
  | { type: 'frame'; data: Int32Array<ArrayBuffer>; rebuilding: boolean }
  | { type: 'full' }
  | { type: 'recovered'; commands: number; ms: number; same: boolean }
  | { type: 'sending'; orders: number }
  | { type: 'sent'; ms: number; trades: number }
  | { type: 'log'; data: ArrayBuffer }

interface GoRuntime {
  importObject: WebAssembly.Imports
  run(instance: WebAssembly.Instance): Promise<void>
}

declare const self: {
  Go?: new () => GoRuntime
  onmessage: (event: MessageEvent<ToWorker>) => void
  postMessage(message: FromWorker, transfer?: Transferable[]): void
}

/** A replay seen: this many frames, each this long, so no bar turns more than three times a second. */
const SLOW_STEPS = 15
const SLOW_STEP = 170
/** A replay is timed over at least this long, as browsers round their clocks. */
const TIMED = 60
const MILLION = 1_000_000
const BATCH = 20_000

let core: Core
/** Commands whose quantities the page has. */
let known = 0
let timer: ReturnType<typeof setTimeout> | undefined
let running = false
let down = false

async function load(
  loader: string,
  wasm: string | ArrayBuffer | WebAssembly.Module,
): Promise<WebAssembly.Module> {
  // A page in one file brings the loader along with this script.
  if (!self.Go) await import(/* @vite-ignore */ loader)
  const go = new self.Go!()
  let module: WebAssembly.Module
  if (wasm instanceof WebAssembly.Module) module = wasm
  else {
    const packed =
      typeof wasm === 'string' ? await fetch(wasm) : new Response(wasm)
    if (!packed.ok) throw new Error(`${packed.url}: ${packed.status}`)
    // Some servers, Vite's among them, name the packing of a .gz file in its
    // headers, and the browser has unpacked it by now.
    const body = packed.headers.has('Content-Encoding')
      ? packed.body!
      : packed.body!.pipeThrough(new DecompressionStream('gzip'))
    module = await WebAssembly.compileStreaming(
      new Response(body, { headers: { 'Content-Type': 'application/wasm' } }),
    )
  }
  const instance = await WebAssembly.instantiate(module, go.importObject)
  void go.run(instance)
  core = instance.exports as unknown as Core
  return module
}

function frame(rebuilding = false): number {
  const at = core.frame(known)
  const [length] = new Int32Array(core.mem.buffer, at, 1)
  const data = new Int32Array(core.mem.buffer, at, length).slice()
  known = Math.max(known, data[4])
  self.postMessage({ type: 'frame', data, rebuilding }, [data.buffer])
  return data[4]
}

function tick(): void {
  const wait = core.step(performance.now())
  frame()
  if (wait) timer = setTimeout(tick, wait)
  else self.postMessage({ type: 'full' })
}

function run(on: boolean): void {
  running = on
  clearTimeout(timer)
  if (on && !down) timer = setTimeout(tick, 200)
}

const bookHash = () => {
  const at = core.frame(known)
  const header = new Uint32Array(core.mem.buffer, at, 12)
  return (BigInt(header[10]) << 32n) | BigInt(header[11])
}

let hashBefore = 0n

async function recover(slow: boolean): Promise<void> {
  // The time of one replay, from as many as fill the clock.
  let replays = 0
  const from = performance.now()
  let ms = 0
  do {
    core.replay()
    replays++
    ms = performance.now() - from
  } while (ms < TIMED)
  const same = BigInt.asUintN(64, core.replayedHash()) === hashBefore

  // Then once more in the book on the page, slowly in, slowly out.
  const commands = known
  if (slow)
    for (let i = 1; i < SLOW_STEPS; i++) {
      const t = i / SLOW_STEPS
      core.rebuild(Math.ceil(commands * t * t * t * (t * (6 * t - 15) + 10)))
      frame(true)
      await new Promise((done) => setTimeout(done, SLOW_STEP))
    }
  core.rebuild(commands)
  frame(slow)
  self.postMessage({
    type: 'recovered',
    commands,
    ms: ms / replays,
    same: same && bookHash() === hashBefore,
  })
  down = false
  if (running) timer = setTimeout(tick, 1000)
}

function send(): void {
  let trades = 0
  const from = performance.now()
  for (let sent = BATCH; sent <= MILLION; sent += BATCH) {
    trades = core.send(BATCH)
    self.postMessage({ type: 'sending', orders: sent })
  }
  self.postMessage({ type: 'sent', ms: performance.now() - from, trades })
}

self.onmessage = async ({ data: m }) => {
  const now = performance.now()
  switch (m.type) {
    case 'load':
      try {
        const module = await load(m.loader, m.wasm)
        // The second book needs no market.
        if (!(m.wasm instanceof WebAssembly.Module)) {
          core.start()
          frame()
        }
        return self.postMessage({ type: 'ready', module })
      } catch (error) {
        return self.postMessage({ type: 'failed', reason: String(error) })
      }
    case 'run':
      return run(m.on)
    case 'recover':
      return recover(m.slow)
    case 'send':
      return send()
  }
  if (down) return
  switch (m.type) {
    case 'step':
      for (let i = 0; i < m.n; i++) core.step(now)
      return void frame()
    case 'place':
      if (!core.place(m.side, m.price, m.qty, now))
        self.postMessage({ type: 'full' })
      return void frame()
    case 'cancel':
      core.cancel(m.id, now)
      return void frame()
    case 'crash':
      down = true
      clearTimeout(timer)
      hashBefore = bookHash()
      core.crash()
      return void frame(true)
    case 'log': {
      const commands = frame()
      const at = core.logged()
      const data = core.mem.buffer.slice(at, at + commands * 48) as ArrayBuffer
      return self.postMessage({ type: 'log', data }, [data])
    }
  }
}
