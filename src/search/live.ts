// The first screen's live search (D025). The pointer is the query; the
// owner's library answers it in a worker, and the points it looked at light
// up in the order it looked at them. The field is a still picture until the
// search is ready, and on a touch screen, with Save-Data or without a GPU
// until the visitor starts it. The still picture also stands in while the
// WebGL context is lost.
import { cloud, COUNT, random } from './cloud'
import { startEngine, type Answer, type Engine } from './engine'
import {
  DOT,
  fit,
  LINE,
  PLANE,
  type Box,
  type Lens,
  type View,
} from './geometry'
import type { Start } from './protocol'
import { Readout } from './readout'
import { Renderer, type Batch, type Color } from './renderer'
import { isSoftware } from './software'
import { paint } from './still'

export interface Sources extends Pick<Start, 'loader' | 'program'> {
  worker: () => Worker
}

/** Milliseconds a trail takes to light up, and the time it then fades in. */
const TRAIL = 520
const FADE = 620
/** Shortest time between two trails, so that no point lights up three times a second. */
const TRAIL_EVERY = 360
/** How far the pointer moves before its place gets a trail of its own, in px. */
const TRAIL_MOVE = 10
/** Time constant of the query following the pointer, in milliseconds. */
const LAG = 45

/** Without a pointer the query wanders for this long, rests, and after a few rounds stays. */
const WANDER = 4400
const REST = 3600
const ROUNDS = 3

/** How long a lost WebGL context may take to come back before the button does, in milliseconds. */
const PATIENCE = 1000

/** How far the resting points' colour goes towards the accent. */
const TINT = 0.6

const LENS = { radius: 120, power: 1.9 }
const GRAPH = { m: 8, efConstruction: 60, ef: 24 }

interface Point {
  x: number
  y: number
}

interface Trail {
  points: Int32Array
  /** Places in `points` of each one that was nearer than all before it. */
  steps: number[]
  start: number
}

const NOWHERE: Point = { x: NaN, y: NaN }

/** Whether a place is more than `limit` from another, or there is no other. */
const far = (a: Point, b: Point, limit: number) =>
  !(Math.hypot(a.x - b.x, a.y - b.y) <= limit)

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const dark = matchMedia('(prefers-color-scheme: dark)')

/** Whether the visitor starts the search: touch screens, and where data is saved. */
function byHand(): boolean {
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  return (
    matchMedia('(hover: none) and (pointer: coarse)').matches ||
    connection?.saveData === true
  )
}

/** Lets the page breathe between two pieces of set-up, so that neither lengthens the other's task. */
const pause = () => new Promise((resolve) => setTimeout(resolve))

export async function mountSearch(
  hero: HTMLElement,
  backdrop: HTMLElement,
  sources: Sources,
): Promise<void> {
  const readout = new Readout(hero.querySelector('.readout')!)
  /** What shows: the still picture, or the renderer's canvas. */
  let canvas = backdrop.querySelector('canvas')!
  let renderer: Renderer | null = null
  let engine: Engine | null = null
  let starting = false
  let begun = false

  const places = cloud()
  /** The open part of the field, where the query wanders. */
  let room: Box = [0, 0, 0, 0]
  await pause()
  let view = measure()
  await pause()
  const resting = rest()

  const lens: Lens = { x: 0, y: 0, radius: 0, power: 0 }
  const target: Point = { x: 0, y: 0 }
  /** The places last asked for, and last given a trail. */
  let asked = NOWHERE
  let trailed = NOWHERE
  let trails: Trail[] = []
  /** How far each point of the last answers is lit, 0 to 1. */
  const lit = new Map<number, number>()
  let nearest: Int32Array = new Int32Array()
  /** When the nearest light up: after the trail, when the query has jumped. */
  let nearestFrom = 0
  let lastTrail = -Infinity
  let inView = true
  let frame = 0
  let last = 0
  let wander = { from: 0, round: 0 }
  /** The answer the button has yet to read out: the first, or the one at rest. */
  let awaited: 'first' | 'rest' | null = null
  const dots: Batch = { data: new Float32Array(DOT * 4096), length: 0 }
  const lines: Batch = { data: new Float32Array(LINE * 1024), length: 0 }

  /** How far a block still has to rise in its entrance (D014). Points keep clear of where the text will stand. */
  function lift(element: Element): number {
    const block = element.closest('.rise') ?? element
    return parseFloat(getComputedStyle(block).translate.split(' ')[1]) || 0
  }

  /** The canvas, the plane on it, and the text that points keep clear of. */
  function measure(): View {
    const { clientWidth: width, clientHeight: height } = backdrop
    const top = backdrop.getBoundingClientRect().top
    const boxes: Box[] = []
    const range = document.createRange()
    for (const element of document.querySelectorAll(
      '.header .name, .header .links a, .intro h1, .intro .lede, .readout > :not(.heard)',
    )) {
      // The header is sticky: its boxes are measured from the viewport's top.
      const from = (element.closest('.header') ? 0 : top) + lift(element)
      range.selectNodeContents(element)
      const lines = new Map<number, Box>()
      for (const r of range.getClientRects()) {
        if (!r.width) continue
        const key = Math.round((r.top + r.bottom) / 24)
        const line = lines.get(key)
        const box: Box = [r.left, r.top - from, r.right, r.bottom - from]
        if (!line) lines.set(key, box)
        else {
          line[0] = Math.min(line[0], box[0])
          line[1] = Math.min(line[1], box[1])
          line[2] = Math.max(line[2], box[2])
          line[3] = Math.max(line[3], box[3])
        }
      }
      boxes.push(...lines.values())
    }
    const edge = (selector: string, side: 'top' | 'bottom') => {
      const element = hero.querySelector(selector)!
      return element.getBoundingClientRect()[side] - top - lift(element)
    }
    // The field ends at the three numbers, or on a phone at the readout.
    const tall = width < height * 0.9
    const foot = Math.min(
      tall ? edge('.readout', 'top') : edge('.areas', 'top') - 16,
      height,
    )
    room = tall
      ? [60, edge('.lede', 'bottom') + 70, width - 60, foot - 90]
      : [width * 0.56, 120, width - 100, foot - 130]
    return {
      ...fit(width, height, PLANE, 0.66),
      foot: [foot - (tall ? 60 : 110), foot],
      boxes,
    }
  }

  /** The resting points, their sizes and opacities uneven but fixed. */
  function rest(): Float32Array<ArrayBuffer> {
    const next = random(9)
    const out = new Float32Array(DOT * COUNT)
    for (let i = 0; i < COUNT; i++) {
      const size = next()
      const big = size ** 6
      out[DOT * i] = places[2 * i]
      out[DOT * i + 1] = places[2 * i + 1]
      out[DOT * i + 2] = 0.55 + 0.35 * size + 0.55 * big
      out[DOT * i + 3] = 0.3 + 0.35 * next() + 0.3 * big
    }
    return out
  }

  const ratio = () => Math.min(2, devicePixelRatio || 1)

  // light-dark() resolves only in a computed value, so each token passes
  // through the canvas's own colour.
  function color(token: string): Color {
    canvas.style.color = `var(${token})`
    const [r, g, b] = getComputedStyle(canvas).color.match(/[\d.]+/g)!
    canvas.style.removeProperty('color')
    return [Number(r) / 255, Number(g) / 255, Number(b) / 255]
  }

  /** Resting points lie between the muted text colour and the accent. */
  function restColor(): Color {
    const accent = color('--color-accent')
    return color('--color-text-muted').map(
      (c, i) => c + (accent[i] - c) * TINT,
    ) as Color
  }

  /** Puts a canvas in the place of the one that shows. The live field fades in when it comes first; a still picture, or the same picture on another canvas, shows at once. */
  function show(next: HTMLCanvasElement): void {
    next.className = canvas.className
    canvas.replaceWith(next)
    canvas = next
    requestAnimationFrame(() => next.classList.add('ready'))
  }

  function still(): void {
    const next = canvas.cloneNode() as HTMLCanvasElement
    const rgb = restColor().map((c) => Math.round(c * 255))
    paint(next, resting, view, `rgb(${rgb.join(' ')})`, ratio())
    show(next)
  }

  /** Sets a renderer up on a context and shows its canvas; false if the shaders fail or the context is lost. */
  function render(
    stage: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
  ): boolean {
    try {
      renderer = new Renderer(gl)
    } catch {
      return false
    }
    renderer.setPoints(resting)
    renderer.setView(view, ratio())
    renderer.setColors(restColor(), color('--color-accent'))
    renderer.draw(lens, dots, lines)
    show(stage)
    return true
  }

  /** Opens a WebGL2 canvas. `software` leaves one that shades on the CPU unopened unless the visitor asked. */
  function open(anyway: boolean): 'open' | 'software' | 'none' {
    const stage = canvas.cloneNode() as HTMLCanvasElement
    const gl = stage.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    if (!gl) return 'none'
    if (!anyway && isSoftware(gl)) return 'software'
    if (!render(stage, gl)) return 'none'

    // A phone may take the context from a page in the background. The still
    // picture stands in until it returns; if it does not, the button offers a
    // new one.
    let patience = 0
    stage.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      if (canvas !== stage) return
      renderer = null
      // Takes back the frame already asked for, which has nothing to draw on.
      run()
      still()
      patience = window.setTimeout(() => {
        if (!renderer) readout.offer()
      }, PATIENCE)
    })
    stage.addEventListener('webglcontextrestored', () => {
      if (renderer) return
      clearTimeout(patience)
      if (render(stage, gl) && engine) resume()
    })
    return 'open'
  }

  async function start(): Promise<void> {
    if (starting) return
    starting = true
    if (!renderer && open(true) !== 'open') return readout.hide()
    if (!engine) {
      readout.loading()
      refit()
      const { worker, ...files } = sources
      try {
        engine = await startEngine(
          worker(),
          { ...files, ...GRAPH, points: places.slice() },
          () => {
            readout.building()
            refit()
          },
        )
      } catch {
        // A blocked worker or a broken download: the picture stays, and the
        // button starts over.
        starting = false
        return readout.offer()
      }
    }
    starting = false
    if (renderer) resume()
    else readout.offer()
  }

  /** Goes live, for the first time or after a lost context. */
  function resume(): void {
    hero.classList.add('live')
    readout.live(engine!.version)
    refit()
    if (!begun) {
      begun = true
      Object.assign(target, path(0))
      Object.assign(lens, target)
      wander.from = performance.now()
    }
    run()
  }

  /** The wandering query's place, `t` from 0 to 1. */
  function path(t: number): Point {
    const [left, top, right, bottom] = room
    const turn = 0.9 + 2.1 * wander.round + 2.4 * t
    return {
      x: (left + right) / 2 + ((right - left) / 2) * Math.sin(turn),
      y: (top + bottom) / 2 + ((bottom - top) / 2) * Math.cos(1.4 * turn),
    }
  }

  function wandering(now: number): boolean {
    if (reduced.matches || wander.round >= ROUNDS) return false
    const t = now - wander.from
    if (t < 0) return false
    if (t < WANDER) {
      const s = t / WANDER
      Object.assign(target, path(s * s * (3 - 2 * s)))
      return true
    }
    wander = { from: now + REST, round: wander.round + 1 }
    setTimeout(run, REST)
    return false
  }

  function run(): void {
    const on =
      begun && renderer && inView && document.visibilityState === 'visible'
    if (on && !frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    } else if (!on && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function tick(now: number): void {
    frame = 0
    const dt = Math.min(now - last, 100)
    last = now
    const wanders = wandering(now)
    const follow = reduced.matches ? 1 : 1 - Math.exp(-dt / LAG)
    lens.x += (target.x - lens.x) * follow
    lens.y += (target.y - lens.y) * follow
    // A phone's lens is smaller, or it would bend the whole field.
    lens.radius = Math.min(LENS.radius, view.width / 4)
    const opening = LENS.power - lens.power
    lens.power += opening * (reduced.matches ? 1 : 1 - Math.exp(-dt / 260))

    const waiting = query(now)
    const moving = light(now, dt)
    renderer!.draw(lens, dots, lines)
    // At rest with no answer due, the readout is the one for this place.
    if (awaited === 'rest' && settled() && !waiting) say()
    if (wanders || !settled() || waiting || moving || opening > 0.01) run()
  }

  function say(): void {
    awaited = null
    readout.say()
  }

  const settled = () => !far(target, lens, 0.2)

  /** Asks for the place under the query if it has changed; returns whether an answer is due. */
  function query(now: number): boolean {
    const at = { x: lens.x, y: lens.y }
    // At rest the last trail is for the very place that the ten belong to.
    const trail = far(at, trailed, settled() ? 0.5 : TRAIL_MOVE)
    const due = trail && now - lastTrail >= TRAIL_EVERY
    const fresh = far(at, asked, 0.2)
    if (!engine!.busy && (due || fresh)) {
      const jumped = due && far(at, asked, 160)
      asked = at
      if (due) {
        trailed = at
        lastTrail = now
      }
      const x = (at.x - view.dx) / view.scale
      const y = (at.y - view.dy) / view.scale
      engine!.ask(x, y, due, (a) => heard(a, x, y, jumped))
    }
    return trail || fresh || engine!.busy
  }

  function heard(a: Answer, x: number, y: number, jumped: boolean): void {
    const now = performance.now()
    nearest = a.nearest
    if (a.trail.length) {
      const steps: number[] = []
      let least = Infinity
      a.trail.forEach((point, i) => {
        const d = Math.hypot(places[2 * point] - x, places[2 * point + 1] - y)
        if (d < least) {
          least = d
          steps.push(i)
        }
      })
      if (reduced.matches) trails = []
      trails.push({ points: a.trail, steps, start: now })
      if (jumped) nearestFrom = now + (reduced.matches ? 0 : TRAIL * 0.8)
      readout.show(a)
      if (awaited === 'first') say()
    }
    run()
  }

  const at = (point: number): [number, number] => [
    places[2 * point],
    places[2 * point + 1],
  ]

  function dot(point: number, radius: number, alpha: number): void {
    if (dots.length + DOT > dots.data.length) return
    dots.data.set([...at(point), radius, alpha, 1], dots.length)
    dots.length += DOT
  }

  function line(
    from: [number, number],
    to: [number, number],
    alpha: number,
    width: number,
  ): void {
    if (lines.length + LINE > lines.data.length) return
    lines.data.set([...from, ...to, alpha, width], lines.length)
    lines.length += LINE
  }

  /** Fills the two batches with what is lit now; returns whether any of it is changing. */
  function light(now: number, dt: number): boolean {
    dots.length = lines.length = 0
    const quiet = reduced.matches
    trails = trails.filter((t) => quiet || now - t.start < TRAIL + 6 * FADE)
    for (const { points, steps, start } of trails) {
      const t = now - start
      const step = TRAIL / points.length
      const after = quiet ? 0 : Math.max(0, t - TRAIL)
      for (let s = 1; s < steps.length; s++) {
        const from = at(points[steps[s - 1]])
        const to = at(points[steps[s]])
        const end = steps[s] * step
        const begin = Math.max(steps[s - 1] * step, end - 110)
        const drawn = quiet ? 1 : Math.min(1, (t - begin) / (end - begin))
        if (drawn <= 0) break
        const head: [number, number] = [
          from[0] + (to[0] - from[0]) * drawn,
          from[1] + (to[1] - from[1]) * drawn,
        ]
        line(from, head, 0.75 * Math.exp(-after / FADE), 1.4)
      }
      for (let i = 0; i < points.length; i++) {
        const age = quiet ? 0 : t - i * step
        if (age < 0) break
        const a = quiet
          ? 0.6
          : Math.min(1, age / 50) * Math.exp(-Math.max(0, age - 50) / FADE)
        if (a > 0.01) dot(points[i], 1 + 1.7 * a, 0.95 * a)
      }
    }

    const shown = now >= nearestFrom
    for (const point of nearest) if (!lit.has(point)) lit.set(point, 0)
    let changing = trails.length > 0 && !quiet
    const centre: [number, number] = [
      (lens.x - view.dx) / view.scale,
      (lens.y - view.dy) / view.scale,
    ]
    for (const [point, level] of lit) {
      const goal = shown && nearest.includes(point) ? 1 : 0
      const next = quiet
        ? goal
        : level + (goal - level) * (1 - Math.exp(-dt / (goal ? 70 : 90)))
      if (!goal && next < 0.02) {
        lit.delete(point)
        continue
      }
      lit.set(point, next)
      if (Math.abs(goal - next) > 0.01) changing = true
      if (goal) line(centre, at(point), 0.55 * next, 1)
      dot(point, 3.4 * (0.4 + 0.6 * next), next)
    }
    return changing || !shown
  }

  function refit(): void {
    view = measure()
    if (!renderer) return still()
    renderer.setView(view, ratio())
    renderer.draw(lens, dots, lines)
    asked = trailed = NOWHERE
    trails = []
    run()
  }

  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = backdrop
    // A backdrop taken off the page has no size and no colours to read.
    if (!clientWidth) return
    if (clientWidth !== view.width || clientHeight !== view.height) refit()
  }).observe(backdrop)
  dark.addEventListener('change', () => {
    if (!backdrop.isConnected) return
    if (!renderer) return still()
    renderer.setColors(restColor(), color('--color-accent'))
    renderer.draw(lens, dots, lines)
  })
  reduced.addEventListener('change', () => {
    trails = trails.slice(-1)
    run()
  })
  new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting
    run()
  }).observe(backdrop)
  document.addEventListener('visibilitychange', run)

  const point = (event: PointerEvent) => {
    if (!begun || event.pageY > view.foot[1]) return
    target.x = event.pageX
    target.y = event.pageY
    wander.round = ROUNDS
    run()
  }
  addEventListener('pointermove', point, { passive: true })
  addEventListener('pointerdown', point, { passive: true })

  readout.onPress(() => {
    if (!renderer || !engine) {
      if (starting) return
      awaited = 'first'
      return void start()
    }
    // Another place in the open, for a keyboard or a screen reader.
    wander.round = ROUNDS
    awaited = 'rest'
    for (let i = 0; i < 40; i++) {
      target.x = view.width * (0.08 + 0.84 * Math.random())
      target.y = view.foot[0] * (0.1 + 0.85 * Math.random())
      if (clear(target)) break
    }
    run()
  })

  /** Whether a place is well away from the text. */
  function clear({ x, y }: Point): boolean {
    return view.boxes.every(
      ([l, t, r, b]) =>
        Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0)) > 90,
    )
  }

  if (!byHand()) {
    const opened = open(false)
    // Without WebGL2 the gradients stay alone.
    if (opened === 'none') return canvas.remove()
    if (opened === 'open') return start()
  }
  await pause()
  still()
  readout.offer()
}
