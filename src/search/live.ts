// The first screen's live search (D025, D026). The pointer is the query; the
// owner's library answers it in a worker, and the points it looked at light
// up in the order it looked at them. The field is a still picture until the
// search is ready, and on a touch screen, with Save-Data or without a GPU
// until the visitor starts it.
import { isSoftware } from '../gl/software'
import { cloud, random } from './cloud'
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
import { Names } from './names'
import { Readout } from './readout'
import { Renderer, type Batch, type Color } from './renderer'
import { paint } from './still'
import type { Start } from './worker'
import { DIMENSIONS, wordPlaces, wordVectors } from './words'

export type Mode = 'points' | 'words'

export interface Sources {
  loader: string | null
  program: string | Blob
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

/** How far the resting points' colour goes towards the accent. */
const TINT = 0.6

const LENS = {
  points: { radius: 120, power: 1.9 },
  words: { radius: 150, power: 1.3 },
}

/** How each version's rows are searched; the words bring their graph along. */
const GRAPH = {
  points: { dim: 2, ef: 24, unit: false, m: 8, efConstruction: 60 },
  words: { dim: DIMENSIONS, ef: 24, unit: true, m: 0, efConstruction: 0 },
}

interface Trail {
  rows: Int32Array
  /** Places in `rows` of each point that was nearer than all before it. */
  steps: number[]
  start: number
}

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
const rested = () => new Promise((resolve) => setTimeout(resolve))

export async function mountSearch(
  hero: HTMLElement,
  backdrop: HTMLElement,
  mode: Mode,
  sources: Sources,
): Promise<void> {
  const readout = new Readout(hero.querySelector('.readout')!)
  const names = new Names(backdrop.querySelector('.names')!)
  let canvas = backdrop.querySelector('canvas')!
  let renderer: Renderer | null = null
  let engine: Engine | null = null

  // The made-up points keep their distances, so they cover the canvas. The
  // words' places mean little by themselves and stretch to fill the field.
  const tall = () => backdrop.clientWidth < backdrop.clientHeight * 0.9
  let wasTall = tall()
  let shares = mode === 'points' ? null : await wordPlaces(wasTall)
  let places = shares ? shares.slice() : cloud()
  let words: string[] = []
  const count = places.length / 2

  /** The open part of the field, where the query wanders. */
  let room: Box = [0, 0, 0, 0]
  await rested()
  let view = measure()
  await rested()
  let resting = rest()

  const lens: Lens = { x: 0, y: 0, radius: 0, power: 0 }
  const target = { x: 0, y: 0 }
  /** What was last asked, and what the last trail was for: a place in px, or a word. */
  let asked = { x: NaN, y: NaN }
  let trailed = { x: NaN, y: NaN }
  let trails: Trail[] = []
  /** How far each point of the last answers is lit, 0 to 1. */
  const lit = new Map<number, number>()
  let nearest: number[] = []
  /** When the nearest light up: after the trail, when the query has jumped. */
  let nearestFrom = 0
  let lastTrail = -Infinity
  let awake = false
  let inView = true
  let frame = 0
  let last = 0
  let wander = { from: 0, round: 0 }
  /** Whether the button, rather than the pointer, moved the query. */
  let pressed = false
  const dots: Batch = { data: new Float32Array(DOT * 4096), length: 0 }
  const lines: Batch = { data: new Float32Array(LINE * 1024), length: 0 }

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
      const from = element.closest('.header') ? 0 : top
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
    const edge = (selector: string, side: 'top' | 'bottom') =>
      hero.querySelector(selector)!.getBoundingClientRect()[side] - top
    // The field ends at the three numbers, or on a phone at the readout.
    const foot = Math.min(
      tall() ? edge('.readout', 'top') : edge('.areas', 'top') - 16,
      height,
    )
    room = tall()
      ? [60, edge('.lede', 'bottom') + 70, width - 60, foot - 90]
      : [width * 0.56, 120, width - 100, foot - 130]
    const flat = { width, height, scale: 1, dx: 0, dy: 0 }
    return {
      ...(shares ? flat : fit(width, height, PLANE, 0.66)),
      foot: [foot - (tall() ? 60 : 110), foot],
      boxes,
    }
  }

  /** The resting points: made once, sizes and opacities uneven but fixed. */
  function rest(): Float32Array<ArrayBuffer> {
    shares?.forEach((share, i) => {
      places[i] = share * (i % 2 ? view.foot[1] : view.width)
    })
    const next = random(9)
    const out = new Float32Array(DOT * count)
    for (let i = 0; i < count; i++) {
      const size = next()
      const big = size ** 6
      out[DOT * i] = places[2 * i]
      out[DOT * i + 1] = places[2 * i + 1]
      out[DOT * i + 2] =
        mode === 'points' ? 0.55 + 0.35 * size + 0.55 * big : 1.1 + 0.5 * size
      out[DOT * i + 3] =
        mode === 'points'
          ? 0.3 + 0.35 * next() + 0.3 * big
          : 0.35 + 0.3 * next()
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

  function still(): void {
    const rgb = restColor().map((c) => Math.round(c * 255))
    paint(canvas, resting, view, `rgb(${rgb.join(' ')})`, ratio())
    canvas.classList.add('ready')
  }

  /** The still picture again, if that is what shows: a lost WebGL canvas shows nothing. */
  function repaint(): void {
    if (canvas.classList.contains('ready')) still()
  }

  function colors(): void {
    renderer!.setColors(restColor(), color('--color-accent'))
  }

  /** A renderer on a canvas of its own, or null without a working WebGL2. */
  function open(): { software: boolean } | null {
    const next = canvas.cloneNode() as HTMLCanvasElement
    next.className = ''
    const gl = next.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    if (!gl) return null
    const software = isSoftware(gl)
    if (software && !started) return { software }
    try {
      renderer = new Renderer(gl)
    } catch {
      // The shaders failed to compile or link.
      return null
    }
    const was = canvas
    canvas = next
    was.after(next)
    renderer.setPoints(resting)
    renderer.setView(view, ratio())
    colors()
    draw()
    // The same picture takes over from the still one, or fades in.
    const shown = was.classList.contains('ready')
    next.style.transition = shown ? 'none' : ''
    requestAnimationFrame(() => {
      next.classList.add('ready')
      was.remove()
    })
    next.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      renderer = null
      next.classList.remove('ready')
      readout.hide()
    })
    return { software }
  }

  let started = false
  async function start(): Promise<void> {
    if (started) return
    started = true
    if (!renderer && !open()) {
      readout.hide()
      return
    }
    readout.building()
    try {
      engine = await load()
    } catch {
      // A blocked worker or a broken download leaves the still picture.
      readout.hide()
      return
    }
    hero.classList.add('live')
    readout.ready(engine.version)
    refit()
    awake = true
    begin()
  }

  async function load(): Promise<Engine> {
    let data: Pick<Start, 'rows' | 'graph'>
    if (shares) {
      const { names, ...vectors } = await wordVectors()
      words = names
      data = vectors
    } else
      data = { rows: places.slice() as Float32Array<ArrayBuffer>, graph: null }
    const { worker, ...files } = sources
    return startEngine(worker(), {
      ...files,
      ...GRAPH[mode],
      ...data,
    })
  }

  /** The first query, in the open part of the field. */
  function begin(): void {
    const spot = path(0)
    Object.assign(target, spot)
    Object.assign(lens, spot)
    wander.from = performance.now()
    run()
  }

  /** The wandering query's place, `t` from 0 to 1. */
  function path(t: number): { x: number; y: number } {
    const [left, top, right, bottom] = room
    const turn = 0.9 + 2.1 * wander.round + 2.4 * t
    return {
      x: (left + right) / 2 + ((right - left) / 2) * Math.sin(turn),
      y: (top + bottom) / 2 + ((bottom - top) / 2) * Math.cos(1.4 * turn),
    }
  }

  function wandering(now: number): boolean {
    if (!awake || reduced.matches || wander.round >= ROUNDS) return false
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
      awake && renderer && inView && document.visibilityState === 'visible'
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
    const open = LENS[mode].power - lens.power
    lens.power += open * (reduced.matches ? 1 : 1 - Math.exp(-dt / 260))

    // A phone's lens is smaller, or it would bend the whole field.
    lens.radius = Math.min(LENS[mode].radius, view.width / 4)

    const waiting = query(now)
    const moving = light(now, dt)
    draw()
    if (wanders || !settled() || waiting || moving || Math.abs(open) > 0.01)
      run()
  }

  const settled = () => Math.hypot(target.x - lens.x, target.y - lens.y) < 0.2

  /** Asks for the place under the query if it has changed; returns whether an answer is due. */
  function query(now: number): boolean {
    if (!engine) return false
    const at = mode === 'points' ? { x: lens.x, y: lens.y } : word()
    const far = (from: { x: number; y: number }, limit: number) =>
      !(Math.hypot(at.x - from.x, at.y - from.y) <= limit)
    // At rest the last trail is for the very place that the ten belong to.
    const near = settled() ? 0.5 : TRAIL_MOVE
    const trail = far(trailed, mode === 'points' ? near : 0)
    const due = trail && now - lastTrail >= TRAIL_EVERY
    // Names that changed with every move would flicker; they come with a trail.
    const fresh = mode === 'points' && far(asked, 0.2)
    if (!engine.busy && (due || fresh)) {
      const jump = far(asked, mode === 'points' ? 160 : 0)
      asked = at
      if (due) {
        trailed = at
        lastTrail = now
      }
      const [x, y] =
        mode === 'points'
          ? [(at.x - view.dx) / view.scale, (at.y - view.dy) / view.scale]
          : [at.x, 0]
      engine.ask(x, y, due, (a) => heard(a, x, y, jump && due))
    }
    return trail || fresh || engine.busy
  }

  /** The word nearest the query's place; `y` is unused. */
  function word(): { x: number; y: number } {
    const x = (lens.x - view.dx) / view.scale
    const y = (lens.y - view.dy) / view.scale
    let best = 0
    let least = Infinity
    for (let i = 0; i < count; i++) {
      const d = (places[2 * i] - x) ** 2 + (places[2 * i + 1] - y) ** 2
      if (d < least) [best, least] = [i, d]
    }
    return { x: best, y: 0 }
  }

  function heard(a: Answer, x: number, y: number, jumped: boolean): void {
    const now = performance.now()
    nearest = [...a.nearest].filter((row) => row >= 0)
    if (a.trail.length) {
      const steps: number[] = []
      if (mode === 'points') {
        let least = Infinity
        a.trail.forEach((row, i) => {
          const d = Math.hypot(places[2 * row] - x, places[2 * row + 1] - y)
          if (d < least) {
            least = d
            steps.push(i)
          }
        })
      }
      if (reduced.matches) trails = []
      trails.push({ rows: a.trail, steps, start: now })
      if (jumped) nearestFrom = now + (reduced.matches ? 0 : TRAIL * 0.8)
      readout.show(a.trail.length, a)
      if (pressed && settled()) {
        pressed = false
        readout.say()
      }
    }
    if (mode === 'words') {
      nearest.unshift(x)
      names.show(nearest, words, places, view, {
        ...lens,
        power: LENS.words.power,
      })
    }
    run()
  }

  function dot(row: number, radius: number, alpha: number): void {
    if (dots.length + DOT > dots.data.length) return
    dots.data.set(
      [places[2 * row], places[2 * row + 1], radius, alpha, 1],
      dots.length,
    )
    dots.length += DOT
  }

  function line(
    from: [number, number],
    to: [number, number],
    a: number,
    b: number,
    width: number,
  ): void {
    if (lines.length + LINE > lines.data.length) return
    lines.data.set([...from, ...to, a, b, width], lines.length)
    lines.length += LINE
  }

  const at = (row: number): [number, number] => [
    places[2 * row],
    places[2 * row + 1],
  ]

  /** Fills the two batches with what is lit now; returns whether any of it is changing. */
  function light(now: number, dt: number): boolean {
    dots.length = lines.length = 0
    const quiet = reduced.matches
    trails = trails.filter((t) => quiet || now - t.start < TRAIL + 6 * FADE)
    for (const { rows, steps, start } of trails) {
      const t = now - start
      const step = TRAIL / rows.length
      const after = quiet ? 0 : Math.max(0, t - TRAIL)
      for (let s = 1; s < steps.length; s++) {
        const from = at(rows[steps[s - 1]])
        const to = at(rows[steps[s]])
        const end = steps[s] * step
        const begin = Math.max(steps[s - 1] * step, end - 110)
        const drawn = quiet ? 1 : Math.min(1, (t - begin) / (end - begin))
        if (drawn <= 0) break
        const head: [number, number] = [
          from[0] + (to[0] - from[0]) * drawn,
          from[1] + (to[1] - from[1]) * drawn,
        ]
        const a = 0.75 * Math.exp(-after / FADE)
        line(from, head, a, a, 1.4)
      }
      for (let i = 0; i < rows.length; i++) {
        const age = quiet ? 0 : t - i * step
        if (age < 0) break
        const a = quiet
          ? 0.6
          : Math.min(1, age / 50) * Math.exp(-Math.max(0, age - 50) / FADE)
        if (a > 0.01) dot(rows[i], 1 + 1.7 * a, 0.95 * a)
      }
    }

    const shown = now >= nearestFrom
    for (const row of nearest) if (!lit.has(row)) lit.set(row, 0)
    let changing = trails.length > 0 && !quiet
    const centre: [number, number] = [
      (lens.x - view.dx) / view.scale,
      (lens.y - view.dy) / view.scale,
    ]
    const from = mode === 'words' && nearest.length ? at(nearest[0]) : centre
    for (const [row, level] of lit) {
      const goal = shown && nearest.includes(row) ? 1 : 0
      const next = quiet
        ? goal
        : level + (goal - level) * (1 - Math.exp(-dt / (goal ? 70 : 90)))
      if (!goal && next < 0.02) lit.delete(row)
      else lit.set(row, next)
      if (Math.abs(goal - next) > 0.01) changing = true
      const first = mode === 'words' && row === nearest[0]
      if (goal) line(from, at(row), 0.55 * next, 0.55 * next, 1)
      dot(row, (first ? 4.6 : 3.4) * (0.4 + 0.6 * next), next)
    }
    return changing || !shown
  }

  function draw(): void {
    renderer?.draw(lens, dots, lines)
    if (mode === 'words') names.follow(places, view, lens)
  }

  async function refit(): Promise<void> {
    if (shares && tall() !== wasTall) {
      wasTall = tall()
      shares = await wordPlaces(wasTall)
    }
    view = measure()
    resting = rest()
    if (!renderer) return repaint()
    renderer.setPoints(resting)
    renderer.setView(view, ratio())
    asked = { x: NaN, y: NaN }
    trails = []
    draw()
    run()
  }

  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = backdrop
    if (clientWidth !== view.width || clientHeight !== view.height) void refit()
  }).observe(backdrop)
  dark.addEventListener('change', () => {
    if (!renderer) return repaint()
    colors()
    draw()
  })
  new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting
    run()
  }).observe(backdrop)
  document.addEventListener('visibilitychange', run)

  const point = (event: PointerEvent) => {
    if (!awake || event.pageY > view.foot[1]) return
    target.x = event.pageX
    target.y = event.pageY
    wander.round = ROUNDS
    run()
  }
  addEventListener('pointermove', point, { passive: true })
  addEventListener('pointerdown', point, { passive: true })

  readout.onPress(() => {
    if (!awake) return void start()
    // Another place in the open, for a keyboard or a screen reader.
    wander.round = ROUNDS
    pressed = true
    for (let i = 0; i < 40; i++) {
      target.x = view.width * (0.08 + 0.84 * Math.random())
      target.y = view.foot[0] * (0.1 + 0.85 * Math.random())
      if (clear(target.x, target.y)) break
    }
    run()
  })

  /** Whether a place is well away from the text. */
  function clear(x: number, y: number): boolean {
    return view.boxes.every(
      ([l, t, r, b]) =>
        Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0)) > 90,
    )
  }

  if (!byHand()) {
    const opened = open()
    // Without WebGL2 the gradients stay alone (D015).
    if (!opened) return canvas.remove()
    if (!opened.software) return start()
  }
  await rested()
  still()
  readout.offer()
}
