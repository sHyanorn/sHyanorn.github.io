// The live order book on matching-engine's page. The build has drawn the
// opening book; this starts the matching core in a worker, and redraws the
// book, the open queue and the visitor's orders from every frame it sends.
import type { Lang } from '../lib/i18n'
import {
  BUY,
  readFrame,
  RESTING,
  rowPrices,
  SELL,
  type Frame,
  type Order,
  type Resting,
} from './frame'
import type { Press } from './start'
import { answered, asked, number, precise, text } from './text'
import { Wave } from './wave'
import type { FromWorker, ToWorker } from './worker'

/** As long as the transitions in LiveBook.astro. */
const LEAVE = 320
/** How long the queue of an order that has left stays open. */
const LINGER = 1800
/** The book stays empty this long before the replay. */
const EMPTY = 1100
/** Orders that have left the book stay listed up to this many. */
const KEEP = 3
const TAPE = 8

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

/** Full widths of a bar, in quantity: the first that holds `most`. */
function scale(most: number, first: number): number {
  let full = first
  while (full < most) full *= 1.5
  return Math.round(full)
}

/**
 * Starts the core and returns what answers a press. `failed` puts the film
 * back when the core does not start, or breaks.
 */
export function mount(
  root: HTMLElement,
  failed: (reason: unknown) => void,
): (press: Press) => void {
  const lang = root.dataset.lang as Lang
  const t = text[lang]
  const get = <T extends Element = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!
  const ladder = get('.ladder')
  const sides = { [BUY]: get('.rows.buy'), [SELL]: get('.rows.sell') }
  const tape = get('.tape ol')
  const queue = get('.queue ol')
  const mineBox = get('.mine')
  const mine = get('.mine ol')
  const runButton = get<HTMLButtonElement>('.run')
  const plugButton = get<HTMLButtonElement>('.plug button')
  const verdict = get('.verdict')
  const veil = get('.veil')
  const [before, after] = root.querySelectorAll<HTMLElement>('.proof code')
  const sendButton = get<HTMLButtonElement>('.million button')
  const result = get('.result')

  const start = () =>
    new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  const loader = root.dataset.loader!
  const worker = start()
  const tell = (message: ToWorker) => worker.postMessage(message)

  let wave = new Wave()
  let last: Frame | undefined
  let held: Frame | undefined
  let holding = false
  let module: WebAssembly.Module | undefined
  let paused = false
  let inView = true
  let down = false
  let full = false
  /** Commands in the log. */
  let total = 0
  /** The open queue, and the visitor's order it follows, if any. */
  let open = { side: BUY, price: 0, id: 0, until: 0 }

  // Blocks: one per order, as wide as its quantity.

  const drawn = new WeakMap<Element, Map<number, HTMLElement>>()

  function blocksOf(box: Element): Map<number, HTMLElement> {
    let map = drawn.get(box)
    if (!map) {
      map = new Map(
        [...box.children].map((el) => [
          Number((el as HTMLElement).dataset.id),
          el as HTMLElement,
        ]),
      )
      drawn.set(box, map)
    }
    return map
  }

  function drop(el: HTMLElement, hit: boolean): void {
    if (reduce.matches) return el.remove()
    el.classList.add('gone')
    if (hit) el.classList.add('hit')
    setTimeout(() => el.remove(), LEAVE)
  }

  /** Draws a queue: its orders in their order; one that is gone closes up. */
  function blocks(
    box: Element,
    orders: Resting[],
    hit: boolean,
    fill?: (el: HTMLElement, o: Resting) => void,
  ): void {
    const map = blocksOf(box)
    const here = new Set(orders.map((o) => o.id))
    for (const [id, el] of map)
      if (!here.has(id)) {
        map.delete(id)
        drop(el, hit)
      }
    for (const o of orders) {
      let el = map.get(o.id)
      const fresh = !el
      if (!el) {
        el = document.createElement(box === queue ? 'li' : 'i')
        el.dataset.id = String(o.id)
        if (o.own) el.className = 'own'
        map.set(o.id, el)
      }
      if (el.dataset.qty !== String(o.qty)) {
        if (!fresh && hit) {
          el.classList.remove('hit')
          void el.offsetWidth
          el.classList.add('hit')
        }
        el.dataset.qty = String(o.qty)
        el.style.setProperty('--q', String(o.qty))
        fill?.(el, o)
      }
      if (fresh) box.append(el)
    }
  }

  // The two sides

  function drawRows(f: Frame, still: boolean): void {
    const traded = new Set(newTrades(f).map((trade) => trade.price))
    const at = new Map<number, Resting[]>()
    for (const o of f.resting) {
      const level = at.get(o.price)
      if (level) level.push(o)
      else at.set(o.price, [o])
    }
    const most = Math.max(0, ...f.levels.map((l) => l.qty))
    ladder.style.setProperty('--full', String(scale(most, 200)))
    for (const side of [BUY, SELL]) {
      const box = sides[side as 1 | 2]
      const rows = [...box.querySelectorAll<HTMLElement>('.row:not(.gone)')]
      const old = new Map(rows.map((row) => [Number(row.dataset.price), row]))
      const prices = rowPrices(side, f.centre)
      // How many places down the rows move.
      const moved =
        (prices[0] - Number(rows[0].dataset.price)) * (side === BUY ? 1 : -1)
      const slide = !still && !reduce.matches && Math.abs(moved) < 4
      // One stop for the Tab key a side: the price in focus, or the best one. A
      // price that leaves the page under the focus hands it to the nearest.
      const focused = rows.find((row) => row === document.activeElement)
      const at0 = Number(focused?.dataset.price ?? prices[0])
      const stop = prices.reduce((a, b) =>
        Math.abs(b - at0) < Math.abs(a - at0) ? b : a,
      )
      const sizes = new Map(
        f.levels.filter((l) => l.side === side).map((l) => [l.price, l.qty]),
      )
      prices.forEach((price, i) => {
        let row = old.get(price)
        if (!row) {
          row = rows[0].cloneNode(true) as HTMLElement
          row.classList.remove('open', 'gone', 'holds-own')
          row.ariaBusy = null
          row.dataset.price = String(price)
          row.querySelector('.price')!.textContent = number(price)
          row.querySelector('.bar')!.textContent = ''
          if (slide) {
            row.style.setProperty('--i', String(i - moved))
            box.append(row)
            void row.offsetWidth
          }
        }
        old.delete(price)
        row.style.setProperty('--i', String(i))
        row.tabIndex = price === stop ? 0 : -1
        // In the order they are read, which is not the order they arrive in.
        if (box.children[i] !== row && document.activeElement !== row)
          box.insertBefore(row, box.children[i] ?? null)
        const qty = sizes.get(price) ?? 0
        const size = row.querySelector('.size')!
        const shown = qty ? number(qty) : ''
        if (size.textContent !== shown) size.textContent = shown
        blocks(
          row.querySelector('.bar')!,
          at.get(price) ?? [],
          traded.has(price),
        )
        row.classList.toggle('holds-own', !!at.get(price)?.some((o) => o.own))
        row.classList.toggle(
          'open',
          price === open.price && side === open.side && f.orders > 0,
        )
      })
      if (focused && stop !== at0)
        box
          .querySelector<HTMLElement>(`[data-price="${stop}"]`)!
          .focus({ preventScroll: true })
      for (const row of old.values()) {
        if (slide) {
          row.classList.add('gone')
          row.style.setProperty(
            '--i',
            String(Number(row.style.getPropertyValue('--i')) + moved),
          )
          setTimeout(() => row.remove(), LEAVE)
        } else row.remove()
      }
    }
  }

  function newTrades(f: Frame): Frame['trades'] {
    const seen = drawnTrades
    return f.trades.filter((trade) => trade.seq > seen)
  }

  // The trades

  let drawnTrades = Number(
    tape.firstElementChild?.getAttribute('data-seq') ?? 0,
  )

  function drawTape(f: Frame): void {
    if (!f.trades.length) tape.textContent = ''
    const fresh = newTrades(f)
    for (const trade of fresh) {
      const item = tape.dataset.item!
      const li = document.createElement('li')
      li.dataset.seq = String(trade.seq)
      if (trade.own) li.className = 'own'
      const up = trade.taker === BUY
      li.innerHTML = item
      li.querySelector('svg')!.classList.toggle('down', !up)
      li.querySelector('.sr')!.textContent = up ? t.bought : t.sold
      li.querySelector('b')!.textContent = number(trade.price)
      li.querySelector('.of')!.textContent = `× ${trade.qty}`
      tape.prepend(li)
      if (tape.children.length > TAPE) tape.lastElementChild!.remove()
    }
    if (fresh.length && !down && !reduce.matches)
      tape.animate(
        { translate: ['-7.25rem', '0'] },
        { duration: LEAVE, easing: 'cubic-bezier(0, 0, 0.2, 1)' },
      )
    drawnTrades = f.trades.at(-1)?.seq ?? 0
  }

  // The open queue

  function choose(f: Frame, now: number): void {
    const own = f.mine.find((o) => o.id === open.id)
    if (own?.state === RESTING) return
    if (own && !open.until) open.until = now + LINGER
    if (open.until > now) return
    const waiting = f.mine.filter((o) => o.state === RESTING).at(-1)
    if (waiting) return follow(waiting)
    // No order to follow: stay near the best price of the side picked.
    open.side = picked('side')
    const best = f.levels.find((l) => l.side === open.side)
    const here = f.levels.find(
      (l) => l.side === open.side && l.price === open.price,
    )
    open.id = open.until = 0
    if (best && (!here || Math.abs(best.price - open.price) > 2))
      open.price = best.price
  }

  function follow(o: Order): void {
    open = { side: o.side, price: o.price, id: o.id, until: 0 }
  }

  let openDrawn = ''

  function drawQueue(f: Frame): void {
    const level = f.levels.find(
      (l) => l.side === open.side && l.price === open.price,
    )
    const orders = f.resting.filter((o) => o.price === open.price)
    const here = level ? orders : []
    const which = `${open.side} ${open.price}`
    const hit = newTrades(f).some((trade) => trade.price === open.price)
    if (which !== openDrawn && openDrawn) {
      queue.textContent = ''
      drawn.delete(queue)
      if (!reduce.matches)
        queue.animate(
          { opacity: [0, 1] },
          { duration: 240, easing: 'ease-out' },
        )
    }
    openDrawn = which
    queue.style.setProperty(
      '--full',
      String(scale((level?.qty ?? 0) * 1.1, 140)),
    )
    blocks(queue, here, hit, (el, o) => {
      el.innerHTML = o.own ? `<span>${t.you}</span><b></b>` : '<b></b>'
      el.querySelector('b')!.textContent = number(o.qty)
    })
    get('.queue .at').textContent = number(open.price)
    get('.queue .count').textContent = t.orders(level?.orders ?? 0)
  }

  // The visitor's orders

  const told = new Map<number, string>()
  const status = get('.status')

  function drawMine(f: Frame): void {
    const done = f.mine.filter((o) => o.state !== RESTING).slice(-KEEP)
    const shown = f.mine.filter((o) => o.state === RESTING || done.includes(o))
    const focused = document.activeElement
    const held = mine.contains(focused) ? focused!.closest('li') : null
    const here = new Set(shown.map((o) => String(o.id)))
    const listed = new Map<string, HTMLElement>()
    // The orders under the one in focus, before it goes.
    const after = held ? [...mine.children].slice(placeOf(held) + 1) : []
    for (const li of [...mine.children] as HTMLElement[])
      if (here.has(li.dataset.id!)) listed.set(li.dataset.id!, li)
      else li.remove()
    get('.hint').hidden = shown.length > 0
    const latest = shown.find((o) => o.id === open.id) ?? shown.at(-1)
    get('.said').textContent = latest ? answered(lang, latest) : t.hint
    for (const o of shown) {
      let li = listed.get(String(o.id))
      if (!li) {
        li = document.createElement('li')
        li.dataset.id = String(o.id)
        li.innerHTML = `<button type="button" class="pick"><b></b><span></span></button><button type="button" class="cancel"></button>`
        li.querySelector('b')!.textContent = asked(lang, o)
        const cancel = li.querySelector('.cancel')!
        cancel.textContent = t.cancel
        cancel.setAttribute('aria-label', `${t.cancel}: ${asked(lang, o)}`)
        mine.prepend(li)
      }
      const says = answered(lang, o)
      const span = li.querySelector('.pick span')!
      if (span.textContent !== says) span.textContent = says
      li.classList.toggle('done', o.state !== RESTING)
      li.classList.toggle('open', o.id === open.id)
      li.querySelector<HTMLButtonElement>('.cancel')!.disabled =
        o.state !== RESTING
      // Said aloud when something happened to the order, not at each step up.
      const event = `${o.state} ${o.done}`
      if (told.get(o.id) !== event) {
        told.set(o.id, event)
        if (!down) status.textContent = `${asked(lang, o)}: ${says}`
      }
    }
    if (held && !focusable(focused!)) pass(after)
  }

  const placeOf = (li: Element) => [...mine.children].indexOf(li)
  const focusable = (el: Element) => el.isConnected && !el.matches(':disabled')

  /** The focus of an order that is over goes to the next that can be canceled, else to the market order. */
  function pass(after: Element[]): void {
    const next = [...after, ...mine.children]
      .map((li) => li.querySelector<HTMLElement>('.cancel'))
      .find((button) => button && focusable(button))
    // The list scrolls to it, and the page stays: it may be elsewhere by now.
    ;(next ?? get('.market')).focus({ preventScroll: true })
    if (!next) return
    const [row, box] = [next, mineBox].map((el) => el.getBoundingClientRect())
    if (row.top < box.top) mineBox.scrollTop -= box.top - row.top
    if (row.bottom > box.bottom) mineBox.scrollTop += row.bottom - box.bottom
  }

  // Frames

  function draw(f: Frame, still = false): void {
    // A replay fills the queue that was open, whatever the best price was.
    if (!down) choose(f, performance.now())
    drawRows(f, still)
    drawQueue(f)
    drawTape(f)
    drawMine(f)
  }

  function drawWave(f: Frame): void {
    wave.add(f.log)
    get('.wave .all').setAttribute('d', wave.path(false))
    get('.wave .own').setAttribute('d', wave.path(true))
  }

  function receive(data: Int32Array, rebuilding: boolean): void {
    const f = readFrame(data)
    if (rebuilding && !f.commands && last) {
      before.textContent = spaced(last.hash)
      get('.proof').hidden = false
    }
    if (f.log.length) drawWave(f)
    if (!rebuilding) total = f.commands
    get('.commands').textContent =
      rebuilding && f.commands
        ? t.replayed(number(f.commands), number(total))
        : t.commands(number(total))
    veil.style.setProperty(
      '--reach',
      String(rebuilding || down ? wave.reach(f.commands) : 1),
    )
    last = f
    if (holding) held = f
    else draw(f, rebuilding)
  }

  const spaced = (hash: string) => hash.replace(/(.{4})(?!$)/g, '$1 ')

  worker.onmessage = ({ data: m }: MessageEvent<FromWorker>) => {
    switch (m.type) {
      case 'ready':
        module = m.module
        root.classList.add('ready')
        update()
        return flush()
      case 'failed':
        return fail(m.reason)
      case 'frame':
        return receive(m.data, m.rebuilding)
      case 'full':
        full = true
        return update()
      case 'recovered':
        down = false
        root.classList.remove('down')
        mineBox.style.cssText = ''
        veil.style.setProperty('--reach', '1')
        after.textContent = m.same ? spaced(last!.hash) : '?'
        verdict.textContent = m.same
          ? t.same(number(m.commands), precise(m.ms))
          : t.different
        status.textContent = verdict.textContent
        plugButton.removeAttribute('aria-disabled')
        update()
        return flush()
    }
  }
  worker.onerror = (event) => fail(event.message)

  function fail(reason: string): void {
    worker.onmessage = worker.onerror = null
    worker.terminate()
    failed(reason)
  }

  // What the visitor does

  const ticket = get<HTMLFormElement>('.ticket')
  const picked = (name: string) => Number(new FormData(ticket).get(name))

  /** What was pressed before it could be done: most of it needs the book. */
  interface Later {
    button: HTMLElement
    does: () => void
    book: boolean
  }
  const waiting: Later[] = []

  /** Does it now, or once the core is there and the book is back; its button says that it waits. */
  function soon(later: Later): void {
    const waits = !module || (later.book && down)
    later.button.ariaBusy = waits ? 'true' : null
    if (waits) waiting.push(later)
    else later.does()
  }

  const flush = () => waiting.splice(0).forEach(soon)

  function act({ button, side, qty }: Press): void {
    const needsBook = (does: () => void) => soon({ button, does, book: true })
    const again = waiting.some((later) => later.button === button)
    if (button.matches('.run')) {
      if (!module) return
      if (full) needsBook(startOver)
      else if (reduce.matches) needsBook(() => tell({ type: 'step', n: 10 }))
      else {
        paused = !paused
        update()
      }
    } else if (button.matches('.million button')) {
      if (!again) soon({ button, does: send, book: false })
    } else if (button.matches('.plug button')) {
      if (!again && !down) needsBook(pull)
    } else if (button.matches('.row, .market')) {
      const price = Number(button.dataset.price ?? 0)
      needsBook(() => place(side, price, qty))
    } else {
      const id = Number(button.closest('li')!.dataset.id)
      if (button.matches('.cancel'))
        return needsBook(() => tell({ type: 'cancel', id }))
      const order = last?.mine.find((o) => o.id === id)
      if (order?.state !== RESTING) return
      follow(order)
      draw(last!)
    }
  }

  function place(side: number, price: number, qty: number): void {
    if (full) return
    // The queue opens on the new order as soon as the book has it. One that
    // trades at once first opens the queue it takes from.
    const other = side === BUY ? SELL : BUY
    const best = last?.levels.find((l) => l.side === other)?.price
    const takes =
      best !== undefined &&
      (!price || (side === BUY ? price >= best : price <= best))
    open = takes
      ? { side: other, price: best, id: 0, until: performance.now() + LINGER }
      : { side, price, id: 0, until: 0 }
    tell({ type: 'place', side, price, qty })
  }

  function pull(): void {
    down = true
    root.classList.add('down')
    plugButton.setAttribute('aria-disabled', 'true')
    after.textContent = ''
    verdict.textContent = t.gone
    // The room of the visitor's orders stays until they are back.
    const { display } = getComputedStyle(mineBox)
    mineBox.style.cssText = `display: ${display}; height: ${mineBox.offsetHeight}px`
    get('.plug').scrollIntoView({ block: 'nearest' })
    tell({ type: 'crash' })
    const slow = !reduce.matches
    setTimeout(
      () => {
        if (slow) verdict.textContent = t.replaying
        tell({ type: 'recover', slow })
      },
      slow ? EMPTY : 0,
    )
  }

  let sending = false

  /** A million orders go through a book in a worker of its own, whose memory ends with it. */
  function send(): void {
    if (sending) return
    sending = true
    sendButton.setAttribute('aria-disabled', 'true')
    const [big, small] = result.children as HTMLCollectionOf<HTMLElement>
    const second = start()
    const end = (time: string, what: string) => {
      second.terminate()
      sending = false
      sendButton.removeAttribute('aria-disabled')
      big.textContent = time
      small.textContent = what
    }
    second.onmessage = ({ data: m }: MessageEvent<FromWorker>) => {
      switch (m.type) {
        case 'ready':
          return second.postMessage({ type: 'send' } satisfies ToWorker)
        case 'sending':
          big.textContent = number(m.orders)
          small.textContent = ''
          return
        case 'sent':
          end(t.seconds(precise(m.ms / 1000)), t.sent(number(m.trades)))
          status.textContent = `${big.textContent} ${small.textContent}`
          return
        case 'failed':
          console.warn('The second book did not run:', m.reason)
          return end('', '')
      }
    }
    second.onerror = (event) => {
      console.warn('The second book broke:', event.message)
      end('', '')
    }
    second.postMessage({
      type: 'load',
      loader,
      wasm: module!,
    } satisfies ToWorker)
  }

  /** A new book from the same seed, once the log of this one is full. */
  function startOver(): void {
    full = false
    wave = new Wave()
    told.clear()
    tape.textContent = ''
    drawnTrades = 0
    open = { side: picked('side'), price: 0, id: 0, until: 0 }
    get('.proof').hidden = true
    verdict.textContent = ''
    tell({ type: 'restart' })
    update()
  }

  ticket.addEventListener('submit', (event) => event.preventDefault())
  ticket.addEventListener('change', () => {
    if (last) draw(last)
  })

  // The arrow keys go from price to price, as in any toolbar.
  ladder.addEventListener('keydown', (event) => {
    const row = (event.target as Element).closest<HTMLElement>('.row')
    if (!row) return
    const rows = [
      ...row.parentElement!.querySelectorAll<HTMLElement>('.row:not(.gone)'),
    ].filter((el) => el.checkVisibility({ visibilityProperty: true }))
    const to = {
      ArrowUp: rows[rows.indexOf(row) - 1],
      ArrowDown: rows[rows.indexOf(row) + 1],
      Home: rows[0],
      End: rows.at(-1),
    }[event.key]
    if (!to) return
    event.preventDefault()
    row.tabIndex = -1
    to.tabIndex = 0
    to.focus()
  })

  // The rows stand still under a finger or a pressed button, so that the
  // price pressed is the price ordered.
  ladder.addEventListener('pointerdown', () => (holding = true))
  for (const end of ['pointerup', 'pointercancel'])
    addEventListener(end, () =>
      setTimeout(() => {
        holding = false
        if (held) draw(held)
        held = undefined
      }, 60),
    )

  // When it runs

  function update(): void {
    const still = reduce.matches
    const on = !paused && !still && !full
    tell({
      type: 'run',
      on: on && inView && document.visibilityState === 'visible',
    })
    const label = full ? t.again : still ? t.step : on ? t.pause : t.start
    runButton.querySelector('span')!.textContent = label
    runButton.dataset.state = on ? 'on' : 'off'
    get('.over').hidden = !full
  }

  const seen = new Set<Element>([root])
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) seen.add(entry.target)
      else seen.delete(entry.target)
    inView = seen.size > 0
    if (module) update()
  })
  for (const part of root.querySelectorAll('.panel, .machine'))
    observer.observe(part)
  seen.clear()
  document.addEventListener('visibilitychange', () => module && update())
  reduce.addEventListener('change', () => module && update())

  tell({ type: 'load', loader, wasm: root.dataset.wasm! })
  return act
}
