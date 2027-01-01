// matching-engine's own core on its page (D028 to D030): the book on the
// screen is the one the core holds, the film takes its place wherever the
// core cannot run, and every state of it is accessible. Needs Go, which
// replays the page's log outside the browser.
import { AxeBuilder } from '@axe-core/playwright'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { BUY, readFrame, rowPrices, SELL } from '../../src/live/frame'
import { measureOverflow } from './overflow'
import { BASE } from './site'

const EN = `${BASE}projects/matching-engine/`
const ZH = `${BASE}zh/projects/matching-engine/`
/** book.Command in memory. */
const COMMAND = 48

const number = (text: string) => Number(text.replace(/,/g, ''))

async function open(page: Page, path = EN): Promise<void> {
  await page.goto(path)
  await expect(page.locator('.live')).toHaveClass(/ready/)
}

/** Waits until the book is rebuilt after the plug. */
async function recovered(page: Page): Promise<void> {
  await expect(page.locator('.plug button')).not.toHaveAttribute(
    'aria-disabled',
  )
}

/** The book as it stands on the page: each price, its size and its orders. */
const onScreen = (page: Page) =>
  page.locator('.live .row:not(.gone)').evaluateAll((rows) =>
    rows.map((row) => ({
      price: Number((row as HTMLElement).dataset.price),
      shown: row.querySelector('.price')!.textContent,
      size: row.querySelector('.size')!.textContent,
      orders: [...row.querySelectorAll<HTMLElement>('.bar i:not(.gone)')].map(
        (i) => ({
          id: Number(i.dataset.id),
          qty: Number(i.style.getPropertyValue('--q')),
          own: i.classList.contains('own'),
        }),
      ),
    })),
  )

/**
 * Keeps hold of the core in the page's worker, which shows it to nobody. Call
 * it before the page opens.
 */
async function holdCore(page: Page): Promise<void> {
  await page.route('**/_astro/worker-*.js', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body: `{
        const { instantiate } = WebAssembly
        WebAssembly.instantiate = async (...args) => {
          const made = await instantiate(...args)
          self.core = made.exports
          return made
        }
      }
      ${await response.text()}`,
    })
  })
}

/** The log in the tab, as it lies in the core's memory. */
async function logOf(page: Page): Promise<Buffer> {
  const bytes = await page.workers()[0].evaluate((size) => {
    const { core } = self as unknown as {
      core: {
        mem: WebAssembly.Memory
        frame(from: number): number
        logged(): number
      }
    }
    const commands = new Int32Array(core.mem.buffer, core.frame(2 ** 30), 4)[3]
    return [...new Uint8Array(core.mem.buffer, core.logged(), commands * size)]
  }, COMMAND)
  return Buffer.from(bytes)
}

test('the book on the page is the one the core holds', async ({ page }) => {
  test.setTimeout(90_000)
  // With reduced motion the made-up traders move only when asked to.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await holdCore(page)
  await open(page)
  let seed = 7
  const below = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31
    return Math.floor(seed / 65536) % n
  }
  for (let i = 0; i < 220; i++) {
    const turn = below(10)
    await page.evaluate(
      ([turn, side, qty, row]) => {
        const click = (selector: string, n = 0) =>
          document
            .querySelectorAll<HTMLElement>(`.live ${selector}`)
            [n]?.click()
        if (turn < 5) return click('.run')
        if (turn === 9) return click('.cancel:not(:disabled)')
        click('[name=side]', side)
        click('[name=qty]', qty)
        if (turn === 8) click('.market')
        else click('.row', row)
      },
      [turn, below(2), below(4), below(20)],
    )
    if (i === 110) {
      await page.locator('.plug button').click()
      await recovered(page)
    }
  }

  // Read before the plug is pulled again, which draws everything anew.
  const screen = await onScreen(page)
  await page.locator('.plug button').click()
  await recovered(page)
  expect(await onScreen(page), 'after the replay').toEqual(screen)
  const log = await logOf(page)
  const core = readFrame(
    JSON.parse(
      execFileSync('go', ['run', '.', 'replay'], {
        cwd: 'wasm/book',
        input: log,
        encoding: 'utf8',
        maxBuffer: 1e8,
      }),
    ) as number[],
  )
  expect(core.commands).toBe(log.length / COMMAND)
  expect(core.commands).toBeGreaterThan(5000)
  expect(core.mine.length, "the visitor's orders").toBeGreaterThan(10)
  expect(
    screen.map(({ shown, size, ...row }) => ({
      ...row,
      shown: number(shown!),
      size: number(size || '0'),
    })),
  ).toEqual(
    [BUY, SELL].flatMap((side) =>
      rowPrices(side, core.centre).map((price) => ({
        price,
        shown: price,
        size: core.levels.find((l) => l.price === price)?.qty ?? 0,
        orders: core.resting
          .filter((o) => o.price === price)
          .map(({ id, qty, own }) => ({ id, qty, own })),
      })),
    ),
  )
  const hashes = await page.locator('.proof code').allTextContents()
  expect(hashes.map((h) => h.replace(/ /g, ''))).toEqual([core.hash, core.hash])
})

test('the caption names the version the core is built from', async ({
  page,
}) => {
  const version = /^require \S+\/matching-engine (v\d\S*)$/m.exec(
    readFileSync('wasm/book/go.mod', 'utf8'),
  )![1]
  for (const path of [EN, ZH]) {
    await page.goto(path)
    await expect(page.locator('.live figcaption code')).toHaveText(version)
  }
})

test.describe('the film takes the place of the book', () => {
  async function expectFilm(page: Page): Promise<void> {
    await expect(page.locator('main video')).toBeVisible()
    for (const part of ['.panel', '.machine', 'figcaption'])
      await expect(page.locator(`.live ${part}`)).toBeHidden()
  }

  test('without JavaScript', async ({ browser, baseURL }) => {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({
        baseURL,
        javaScriptEnabled: false,
        viewport: { width, height: 844 },
      })
      const page = await context.newPage()
      await page.goto(EN)
      await expectFilm(page)
      await context.close()
    }
  })

  for (const name of ['WebAssembly', 'DecompressionStream'])
    test(`without ${name}`, async ({ page }) => {
      await page.addInitScript(
        (name) => Reflect.deleteProperty(globalThis, name),
        name,
      )
      await page.goto(EN)
      await expectFilm(page)
    })

  test('when the core does not load', async ({ page }) => {
    await page.route('**/book.wasm.gz', (route) =>
      route.fulfill({ status: 404 }),
    )
    await page.goto(EN)
    await expectFilm(page)
  })
})

test('a page that runs the core asks for no film', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (request) => asked.push(request.url()))
  await open(page)
  await page.waitForLoadState('networkidle')
  expect(asked.filter((url) => url.endsWith('/book.wasm.gz'))).toHaveLength(1)
  expect(asked.filter((url) => /\.mp4$|poster/.test(url))).toEqual([])
})

test('a phone loads the core at the first tap, which places its order', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  const asked: string[] = []
  page.on('request', (request) => asked.push(request.url()))
  await page.goto(EN)
  await page.waitForLoadState('networkidle')
  expect(asked.filter((url) => url.includes('/wasm/'))).toEqual([])
  const row = page.locator('.rows.buy .row').nth(2)
  const price = await row.locator('.price').textContent()
  await row.tap()
  await expect(page.locator('.mine li b')).toHaveText(`Buy 20 at ${price}`)
  await context.close()
})

// Everything pressed while the page is loading happens once it has loaded, in
// order and as it was set when it was pressed.
for (const [what, file] of [
  ['core', '**/book.wasm.gz'],
  ['script', '**/_astro/book.*.js'],
])
  test(`what is pressed before the ${what} is there happens afterwards`, async ({
    page,
  }) => {
    let arrive = () => {}
    const arrived = new Promise<void>((done) => (arrive = done))
    await page.route(file, async (route) => {
      await arrived
      await route.continue()
    })
    await page.goto(EN)
    const run = page.locator('.run')
    await expect(run).toHaveText('Loading')
    const [plug, million] = [
      page.locator('.plug button'),
      page.locator('.million button'),
    ]
    const row = page.locator('.rows.buy .row').nth(1)
    const price = await row.locator('.price').textContent()
    await run.click()
    await run.click()
    await plug.click()
    await row.click()
    await page.getByRole('radio', { name: 'Sell', exact: true }).check()
    await page.getByRole('radio', { name: '50', exact: true }).check()
    await page.locator('.market').click()
    await million.click()
    await page.getByRole('radio', { name: 'Buy', exact: true }).check()
    for (const button of [plug, row, page.locator('.market'), million])
      await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(run).toHaveText('Loading')

    arrive()
    await expect(page.locator('.result')).toContainText('for 1,000,000', {
      timeout: 15_000,
    })
    await expect(page.locator('.verdict')).toContainText('The same book', {
      timeout: 15_000,
    })
    await expect(page.locator('.mine li b')).toHaveText([
      'Sell 50 at market',
      `Buy 20 at ${price}`,
    ])
    await expect(plug).not.toHaveAttribute('aria-disabled')
    await expect(page.locator('.live [aria-busy]')).toHaveCount(0)
    await expect(run).toHaveText('Pause')
    const commands = await page.locator('.commands').textContent()
    await expect(page.locator('.commands')).not.toHaveText(commands!)
  })

test('an order and a cancel pressed during the replay follow it', async ({
  page,
}) => {
  await open(page)
  await page.locator('.rows.buy .row').nth(9).click()
  await expect(page.locator('.mine li')).toHaveCount(1)
  // So that the replay brings the order back before its last step, when this
  // cancels it.
  await page
    .workers()[0]
    .evaluate(() =>
      self.dispatchEvent(
        new MessageEvent('message', { data: { type: 'step', n: 60 } }),
      ),
    )
  await page.evaluate(() => {
    const live = document.querySelector('.live')!
    const pressed: string[] = []
    Object.assign(globalThis, { pressed })
    new MutationObserver(() => {
      if (!live.classList.contains('down')) return
      const cancel = live.querySelector<HTMLElement>('.cancel:not(:disabled)')
      if (!cancel || pressed.length || !document.querySelector('.mine li'))
        return
      if (!/replayed$/.test(live.querySelector('.commands')!.textContent!))
        return
      pressed.push(live.querySelector('.commands')!.textContent!)
      cancel.click()
    }).observe(live, { childList: true, subtree: true, characterData: true })
  })
  await page.locator('.plug button').click()
  await page.locator('.rows.sell .row').nth(8).click()
  expect(await page.locator('.live').getAttribute('class')).toContain('down')
  await recovered(page)
  const pressed = await page.evaluate(
    () => (globalThis as unknown as { pressed: string[] }).pressed,
  )
  expect(pressed, 'the cancel came during the replay').toHaveLength(1)
  // The newest first: a buy at a seller's price trades at once.
  await expect(page.locator('.mine .pick span')).toHaveText([
    /^traded 20 at /,
    '20 canceled',
  ])
})

test('a core that breaks gives way to the film', async ({ page }) => {
  // No market runs, so the press is what finds it broken.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await page.workers()[0].evaluate(() => {
    performance.now = () => {
      throw new Error('broken on purpose')
    }
  })
  await page.locator('.plug button').click()
  await expect(page.locator('main video')).toBeVisible()
  await expect(page.locator('.live .panel')).toBeHidden()
})

test('a million orders can be sent again after they failed', async ({
  page,
}) => {
  await open(page)
  let broken = true
  let refused = 0
  await page.route('**/book.exec.js', (route) => {
    if (!broken) return route.continue()
    refused++
    return route.fulfill({ status: 404 })
  })
  const million = page.locator('.million button')
  await million.click()
  await expect.poll(() => refused).toBe(1)
  await expect(million).not.toHaveAttribute('aria-disabled')
  await expect(page.locator('.live .panel')).toBeVisible()
  broken = false
  await million.click()
  await expect(page.locator('.result')).toContainText('for 1,000,000', {
    timeout: 15_000,
  })
})

test('with reduced motion nothing moves until it is asked to', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const before = await onScreen(page)
  await page.waitForTimeout(1500)
  expect(await onScreen(page)).toEqual(before)
  await page.locator('.run').click()
  await expect(page.locator('.commands')).toHaveText(
    '4,106 commands in the log',
  )
})

test('each side is one tab stop, and arrows move between its prices', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const focused = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      return el.dataset.price
        ? `${el.closest('.rows')!.classList[1]} ${el.dataset.price}`
        : el.className || el.tagName
    })
  const prices = (side: string) =>
    page
      .locator(`.rows.${side} .row`)
      .evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.price))
  const [buy, sell] = [await prices('buy'), await prices('sell')]
  await page.locator('.market').focus()
  const stops: string[] = []
  // The quantities, both sides, then the visitor's orders.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab')
    stops.push(await focused())
  }
  expect(stops.slice(1)).toEqual([`buy ${buy[0]}`, `sell ${sell[0]}`, 'mine'])

  await page.keyboard.press('Shift+Tab')
  for (const [key, price] of [
    ['ArrowDown', sell[1]],
    ['ArrowDown', sell[2]],
    ['ArrowUp', sell[1]],
    ['End', sell[9]],
    ['ArrowDown', sell[9]],
    ['Home', sell[0]],
  ] as const) {
    await page.keyboard.press(key)
    expect(await focused(), key).toBe(`sell ${price}`)
  }
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.locator('.mine li b')).toHaveText(
    `Buy 20 at ${Number(buy[1]).toLocaleString('en')}`,
  )
  // The focus and the one stop stay with the price while the book moves.
  for (let i = 0; i < 40; i++)
    await page.evaluate(() =>
      document.querySelector<HTMLElement>('.run')!.click(),
    )
  await expect(page.locator('.commands')).toHaveText(
    '4,497 commands in the log',
  )
  expect(await focused()).toMatch(/^buy /)
  expect(await page.locator('.rows.buy .row[tabindex="0"]').count()).toBe(1)
  expect(await page.locator('.rows.sell .row[tabindex="0"]').count()).toBe(1)
})

test('the focus goes on to the next order when one is canceled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  for (const row of [7, 8, 9])
    await page.locator('.rows.buy .row').nth(row).click()
  const orders = page.locator('.mine li')
  await expect(orders).toHaveCount(3)
  const names = await page.locator('.mine li b').allTextContents()
  const focused = page.locator(':focus')
  await orders.nth(1).locator('.cancel').focus()
  for (const next of [`Cancel: ${names[2]}`, `Cancel: ${names[0]}`]) {
    await page.keyboard.press('Enter')
    await expect(focused).toHaveAttribute('aria-label', next)
  }
  await page.keyboard.press('Enter')
  await expect(focused).toHaveText('At market')
  await expect(page.locator('.mine li.done')).toHaveCount(3)
})

test('every order that waits is listed and can be canceled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  // Three that are over, then thirty that wait.
  for (let i = 0; i < 3; i++) await page.locator('.market').click()
  for (let i = 0; i < 30; i++)
    await page
      .locator('.rows.buy .row')
      .nth(7 + (i % 3))
      .click()
  const cancels = page.locator('.mine .cancel:enabled')
  await expect(cancels).toHaveCount(30)
  await cancels.last().click()
  await expect(cancels).toHaveCount(29)
  await expect(page.locator('.mine li.done').first()).toContainText(
    '20 canceled',
  )
})

test('forced colours keep the orders, the choices and the buttons', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await open(page)
  await page.locator('.rows.buy .row').nth(1).click()
  await expect(page.locator('.queue li.own')).toBeVisible()
  // Each colour as the browser paints it, and the page's own behind it.
  const paint = await page.evaluate(() => {
    const page = getComputedStyle(document.body).backgroundColor
    const look = (selector: string) => {
      const style = getComputedStyle(document.querySelector(selector)!)
      const fill = style.backgroundColor
      return {
        // See-through looks like the page behind it.
        fill: /^rgba\(.*, 0\)$/.test(fill) ? page : fill,
        edge: style.borderTopWidth === '0px' ? '' : style.borderTopColor,
      }
    }
    return {
      page,
      bar: look('.bar i:not(.own)'),
      ownBar: look('.bar i.own'),
      block: look('.queue li:not(.own)'),
      ownBlock: look('.queue li.own'),
      picked: look('.choice input:checked + span'),
      other: look('.choice input:not(:checked) + span'),
      market: look('.market'),
      plug: look('.plug button'),
      million: look('.million button'),
    }
  })
  const stands = ({ fill, edge }: { fill: string; edge: string }) =>
    fill !== paint.page || (edge !== '' && edge !== paint.page)
  for (const part of ['bar', 'block', 'market', 'plug', 'million'] as const)
    expect(stands(paint[part]), part).toBe(true)
  for (const [mine, others] of [
    [paint.ownBar, paint.bar],
    [paint.ownBlock, paint.block],
    [paint.picked, paint.other],
  ])
    expect(mine.fill).not.toBe(others.fill)
})

test('a full log ends the book, and a new one starts over', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const opening = await onScreen(page)
  await page.locator('.rows.buy .row').nth(1).click()
  await page
    .workers()[0]
    .evaluate(() =>
      self.dispatchEvent(
        new MessageEvent('message', { data: { type: 'step', n: 70_000 } }),
      ),
    )
  const commands = page.locator('.commands')
  await expect(commands).toHaveText('65,536 commands in the log')
  await expect(page.locator('.over')).toBeVisible()
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(commands).toHaveText('4,096 commands in the log')
  await expect(page.locator('.over')).toBeHidden()
  await expect(page.locator('.mine li')).toHaveCount(0)
  expect(await onScreen(page)).toEqual(opening)
  await page.getByRole('button', { name: 'Step' }).click()
  await expect(commands).toHaveText('4,106 commands in the log')
})

for (const path of [EN, ZH])
  test(`${path}: the two hashes fit a 320 px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, path)
    await page.locator('.plug button').click()
    await recovered(page)
    await expect(page.locator('.proof')).toBeVisible()
    const lines = await page
      .locator('.proof code, .verdict')
      .evaluateAll((els) =>
        els.map((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          const rects = [...range.getClientRects()]
          return {
            lines: new Set(rects.map((r) => Math.round(r.top))).size,
            top: Math.min(...rects.map((r) => r.top)),
            bottom: Math.max(...rects.map((r) => r.bottom)),
          }
        }),
      )
    expect(lines.slice(0, 2).map((l) => l.lines)).toEqual([1, 1])
    for (let i = 1; i < lines.length; i++)
      expect(lines[i].top).toBeGreaterThanOrEqual(lines[i - 1].bottom)
    const { page: wider, rows } = await page.evaluate(measureOverflow)
    expect(wider).toBe(0)
    expect(rows.filter((r) => r.kind !== 'scroll')).toEqual([])
  })

for (const colorScheme of ['light', 'dark'] as const)
  for (const [path, width] of [
    [EN, 1440],
    [ZH, 390],
  ] as const)
    test(`${path} ${width} ${colorScheme}: no axe violations with orders, without a book, and after the replay`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme })
      // Keeps the book down until the test has looked at it.
      await page.addInitScript(() => {
        const post = Worker.prototype.postMessage
        Worker.prototype.postMessage = function (message, ...rest: []) {
          if (message.type !== 'recover')
            return post.call(this, message, ...rest)
          Object.assign(globalThis, {
            recover: () => post.call(this, message),
          })
        }
      })
      await open(page, path)
      const violations = async () => {
        const { violations } = await new AxeBuilder({ page })
          .withTags([
            'wcag2a',
            'wcag2aa',
            'wcag21a',
            'wcag21aa',
            'wcag22aa',
            'best-practice',
          ])
          .include('.live')
          .analyze()
        return violations.map((v) => `${v.id}: ${v.nodes[0].target}`)
      }
      await page.locator('.live .row').nth(1).click()
      await page.locator('.market').click()
      await expect(page.locator('.mine li')).toHaveCount(2)
      // The pause lets a fade end, which axe would read as low contrast.
      await page.locator('.run').click()
      await page.waitForTimeout(700)
      expect(await violations(), 'with orders').toEqual([])

      await page.locator('.plug button').click()
      await expect(page.locator('.queue li')).toHaveCount(0)
      await page.waitForFunction(() => 'recover' in globalThis)
      expect(await violations(), 'without a book').toEqual([])

      await page.evaluate(() =>
        (globalThis as unknown as { recover(): void }).recover(),
      )
      await recovered(page)
      await expect(page.locator('.mine li')).toHaveCount(2)
      await page.waitForTimeout(700)
      expect(await violations(), 'after the replay').toEqual([])
    })
