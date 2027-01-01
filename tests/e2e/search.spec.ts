// The first screen's live search (D025): its answer is the true ten, its
// numbers are those of the trail on the screen, it starts only when it may,
// it rests when nobody looks, and the still picture stands in whenever it
// cannot run.
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import {
  atRest,
  fakeMaskedRenderer,
  fakeRenderer,
  hide,
  live,
  openSearch,
  readout,
  watchProgram,
} from './search'
import { BASE } from './site'

const phone = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
}

const draws = (page: Page) => page.evaluate(() => window.draws)

/** Draws made while `ms` pass. */
async function drawsIn(page: Page, ms: number) {
  const before = await draws(page)
  await page.waitForTimeout(ms)
  return (await draws(page)) - before
}

/** Errors on the console and uncaught ones. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

/** The share of the first screen's canvas that holds ink. */
const ink = (page: Page) =>
  page.locator('.backdrop canvas').evaluate((canvas: HTMLCanvasElement) => {
    const copy = new OffscreenCanvas(canvas.width, canvas.height)
    const ctx = copy.getContext('2d')!
    ctx.drawImage(canvas, 0, 0)
    const { data } = ctx.getImageData(0, 0, copy.width, copy.height)
    let inked = 0
    for (let i = 3; i < data.length; i += 4) if (data[i]) inked++
    return inked / (data.length / 4)
  })

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('the ten lit points are the ten nearest the pointer of all 20,000', async ({
    page,
  }) => {
    test.slow()
    await openSearch(page, BASE)
    await live(page)
    for (const [x, y] of [
      [1040, 330],
      [860, 420],
      [300, 520],
      [1300, 150],
      [620, 90],
    ]) {
      await page.mouse.move(x, y)
      await atRest(page)
      const { query, lit, nearest } = await page.evaluate(() => {
        const points = window.points!
        const { x, y } = window.asked.at(-1)!
        const all = Array.from({ length: points.length / 2 }, (_, i) => {
          const [px, py] = [points[2 * i], points[2 * i + 1]]
          return { px, py, d: (px - x) ** 2 + (py - y) ** 2 }
        }).sort((a, b) => a.d - b.d)
        const key = (px: number, py: number) =>
          `${px.toFixed(2)},${py.toFixed(2)}`
        return {
          query: { x, y },
          lit: window.lit
            .filter((p) => p[3] > 0.98)
            .map((p) => key(p[0], p[1])),
          nearest: all.slice(0, 10).map((p) => key(p.px, p.py)),
        }
      })
      // The plane, 1600 by 1000, covers the canvas like `object-fit: cover`.
      expect(query.x * 0.9).toBeCloseTo(x, -1)
      expect(Math.abs(query.x * 0.9 - x)).toBeLessThan(0.5)
      expect(Math.abs(query.y * 0.9 - y)).toBeLessThan(0.5)
      expect(lit.sort(), `at ${x}, ${y}`).toEqual(nearest.sort())
    }
  })

  for (const [path, words] of [
    [
      BASE,
      /looked at (\d+) of 20,000 made-up points, the ones that light up, in ([\d.]+ [nµm]s).*All 20,000 take ([\d.]+ [nµm]s) and give the same ten/,
    ],
    [
      `${BASE}zh/`,
      /看了 20,000 个虚构点里亮起的 (\d+) 个，用时 ([\d.]+ [nµm]s).*20,000 个全看一遍要 ([\d.]+ [nµm]s)，最近的十个相同/,
    ],
  ] as const)
    test(`${path}: the readout gives the last trail's count and times`, async ({
      page,
    }) => {
      await openSearch(page, path)
      await live(page)
      await page.mouse.move(1040, 330)
      await atRest(page)
      const answer = (await page.evaluate(() => window.answer))!
      const line = (await page.locator('.line').allTextContents()).join(' ')
      const [, looked, search, all] = line.match(words) ?? []
      const trail = answer.slice(13)
      expect(new Set(trail).size).toBe(trail.length)
      expect(Number(looked)).toBe(trail.length)
      expect(trail.length).toBeLessThan(400)
      const text = (ns: number) => {
        const [value, unit] =
          ns < 999.5
            ? [ns, 'ns']
            : ns < 999_500
              ? [ns / 1e3, 'µs']
              : [ns / 1e6, 'ms']
        return `${value.toFixed(value < 9.95 && unit !== 'ns' ? 1 : 0)} ${unit}`
      }
      expect(search).toBe(text(answer[0]))
      expect(all).toBe(text(answer[1]))
      expect(answer[0]).toBeGreaterThan(0)
      expect(answer[1]).toBeGreaterThan(0)
    })

  for (const [path, words] of [
    [BASE, 'and give 2 that it missed'],
    [`${BASE}zh/`, '搜索漏了十个里的 2 个'],
  ] as const)
    test(`${path}: a missed point is said`, async ({ page }) => {
      await openSearch(page, path)
      await live(page)
      await page.evaluate(() => (window.missed = 2))
      await page.mouse.move(900, 400)
      await expect(readout(page)).toContainText(words)
      await page.evaluate(() => (window.missed = 0))
      await page.mouse.move(1100, 300)
      await expect(readout(page)).not.toContainText(words)
    })

  test('the download waits until the text has painted', async ({ page }) => {
    await openSearch(page, BASE)
    await live(page)
    const { text, module } = await page.evaluate(async () => {
      const paints = await new Promise<PerformanceEntry[]>((resolve) =>
        new PerformanceObserver((list) => resolve(list.getEntries())).observe({
          type: 'largest-contentful-paint',
          buffered: true,
        }),
      )
      const module = performance
        .getEntriesByType('resource')
        .find((r) => /\/live\.[\w-]+\.js$/.test(r.name))!
      return { text: paints.at(-1)!.startTime, module: module.startTime }
    })
    expect(module).toBeGreaterThan(text)
  })

  // So that neither is timed on code the browser has yet to optimise.
  test('the search and the plain loop have both run before it is ready', async ({
    page,
  }) => {
    // Runs in the worker, before the program puts `vecindex` there.
    const count = () => {
      const places: string[] = []
      let times = 0
      let program: Record<string, unknown>
      Object.defineProperty(self, 'vecindex', {
        get: () => program,
        set({ search, measure, ...rest }) {
          program = {
            ...rest,
            search(...args: number[]) {
              places.push(`${args[0]}, ${args[1]}`)
              return search(...args)
            },
            measure(...args: number[]) {
              if (args[1] >= 2) times++
              return measure(...args)
            },
          }
        },
      })
      const post = self.postMessage.bind(self)
      self.postMessage = (message: unknown, ...rest: []) => {
        // The version, which says that it is ready.
        if (typeof message === 'string' && message !== 'building')
          Object.assign(self, { warmed: [new Set(places).size, times] })
        post(message, ...rest)
      }
    }
    await page.route('**/search.exec.js', async (route) => {
      const response = await route.fetch()
      const body = `${await response.text()};(${count})()`
      await route.fulfill({ response, body })
    })
    const started = page.waitForEvent('worker')
    await openSearch(page, BASE)
    await live(page)
    const warmed = await (
      await started
    ).evaluate(() => (self as unknown as { warmed: number[] }).warmed)
    expect(warmed).toEqual([20, 20])
  })

  test('no two trails start within a third of a second', async ({ page }) => {
    await openSearch(page, BASE)
    await live(page)
    await page.evaluate(async () => {
      window.asked = []
      for (let i = 0; i < 180; i++) {
        await new Promise(requestAnimationFrame)
        const clientX = 1000 + 300 * Math.sin(i / 9)
        const clientY = 330 + 180 * Math.cos(i / 7)
        dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }))
      }
    })
    const starts = await page.evaluate(() =>
      window.asked.filter((q) => q.measured).map((q) => q.at),
    )
    expect(starts.length).toBeGreaterThan(4)
    for (let i = 1; i < starts.length; i++)
      expect(starts[i] - starts[i - 1]).toBeGreaterThan(1000 / 3)
  })

  test('nothing is drawn out of view or in a hidden tab', async ({ page }) => {
    await openSearch(page, BASE)
    await live(page)
    expect(await drawsIn(page, 500), 'while the query wanders').toBeGreaterThan(
      5,
    )
    await page.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' }))
    await expect.poll(() => drawsIn(page, 400)).toBe(0)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.mouse.move(1000, 300)
    await expect.poll(() => drawsIn(page, 200)).toBeGreaterThan(0)
    await hide(page, true)
    await page.mouse.move(900, 400)
    expect(await drawsIn(page, 600), 'in a hidden tab').toBe(0)
    await hide(page, false)
    expect(await drawsIn(page, 400), 'back in the tab').toBeGreaterThan(0)
  })

  test('a pointer at rest ends the drawing', async ({ page }) => {
    await openSearch(page, BASE)
    await live(page)
    await page.mouse.move(1000, 300)
    await atRest(page)
    // Nor does a wander that was due wake it.
    expect(await drawsIn(page, 4500)).toBe(0)
  })

  test('the button moves the query and its result is read out', async ({
    page,
  }) => {
    await openSearch(page, BASE)
    await live(page)
    await page.mouse.move(1000, 300)
    await atRest(page)
    await expect(page.getByRole('status')).toBeEmpty()
    const before = await page.evaluate(() => window.asked.at(-1)!)
    await page.getByRole('button', { name: 'Search elsewhere' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('status')).toContainText(
      /looked at \d+ of 20,000/,
    )
    const after = await page.evaluate(() => window.asked.at(-1)!)
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(
      1,
    )
  })

  test('a result is read out though its trail left just short of the place', async ({
    page,
  }) => {
    await openSearch(page, BASE)
    await live(page)
    await page.mouse.move(1000, 300)
    await atRest(page)
    // The next trail leaves a third of a pixel from where the query comes to
    // rest, too near for another trail to follow.
    await page.evaluate(() => {
      window.asked.push = function (query) {
        if (query.measured) {
          this.push = Array.prototype.push
          const [clientX, clientY] = [query.x * 0.9 + 0.35, query.y * 0.9]
          dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }))
        }
        return Array.prototype.push.call(this, query)
      }
    })
    await page.getByRole('button', { name: 'Search elsewhere' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('status')).toContainText(
      /looked at \d+ of 20,000/,
    )
  })

  // Started from the keyboard, the button keeps the focus through every state,
  // and the first answer is read out once.
  for (const [path, labels, words] of [
    [
      BASE,
      ['Start the search', 'Loading', 'Building the index', 'Search elsewhere'],
      /looked at \d+ of 20,000/,
    ],
    [
      `${BASE}zh/`,
      ['开始搜索', '加载中', '正在建索引', '换个地方搜'],
      /亮起的 \d+ 个/,
    ],
  ] as const)
    test(`${path}: the keyboard starts the search and keeps its place`, async ({
      page,
    }) => {
      let send = () => {}
      const held = new Promise<void>((resolve) => (send = resolve))
      await page.route('**/search.wasm.gz', async (route) => {
        await held
        await route.continue()
      })
      // Tests run on SwiftShader, which counts as no GPU, so the button starts it.
      await page.goto(path)
      const button = readout(page).getByRole('button')
      await expect(button).toHaveText(labels[0])
      await page.evaluate(() => {
        const seen = { labels: [] as string[], read: [] as string[] }
        Object.assign(window, { seen })
        const button = document.querySelector('.readout button')!
        const heard = document.querySelector('.readout .heard')!
        const options = { childList: true, characterData: true, subtree: true }
        new MutationObserver(() =>
          seen.labels.push(button.textContent!.trim()),
        ).observe(button, options)
        new MutationObserver(() => seen.read.push(heard.textContent!)).observe(
          heard,
          options,
        )
      })
      await button.focus()
      await page.keyboard.press('Enter')
      await expect(button).toHaveText(labels[1])
      await expect(button).toBeFocused()
      await expect(button).toHaveAttribute('aria-disabled', 'true')
      // Nothing to press again meanwhile.
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
      await expect(button).toHaveText(labels[1])
      send()
      await live(page)
      await expect(button).toHaveText(labels[3])
      await expect(button).toBeFocused()
      await expect(button).toHaveAttribute('aria-disabled', 'false')
      await expect(page.getByRole('status')).toHaveText(words)
      // The query wanders on, and its later answers are not read out.
      await page.waitForTimeout(2000)
      const seen = await page.evaluate(
        () => (window as unknown as { seen: Record<string, string[]> }).seen,
      )
      expect(seen.labels).toEqual(labels.slice(1))
      expect(seen.read).toHaveLength(1)
    })

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('nothing moves by itself, and a trail shows whole', async ({
      page,
    }) => {
      await openSearch(page, BASE)
      await live(page)
      await page.waitForTimeout(1200)
      const places = await page.evaluate(
        () => new Set(window.asked.map(({ x, y }) => `${x} ${y}`)).size,
      )
      expect(places, 'places asked for without a pointer').toBe(1)
      expect(await drawsIn(page, 1000)).toBe(0)
      await page.mouse.move(1000, 300)
      await atRest(page)
      const { lit, trail } = await page.evaluate(() => ({
        lit: window.lit.length,
        trail: window.answer!.length - 13,
      }))
      expect(lit).toBe(trail + 10)
    })
  })

  for (const [what, init] of [
    [
      'without WebAssembly',
      () => {
        delete (window as { WebAssembly?: unknown }).WebAssembly
      },
    ],
    [
      'without WebGL2',
      () => {
        const { getContext } = HTMLCanvasElement.prototype
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          ...args: Parameters<typeof getContext>
        ) {
          return args[0] === 'webgl2' ? null : getContext.apply(this, args)
        } as typeof getContext
      },
    ],
    [
      'when the shaders fail',
      () => {
        const { shaderSource } = WebGL2RenderingContext.prototype
        WebGL2RenderingContext.prototype.shaderSource = function (shader, s) {
          shaderSource.call(this, shader, s.replace('void main', 'void none'))
        }
      },
    ],
  ] as const)
    test(`${what} the gradients stay alone`, async ({ page }) => {
      const errors = watchErrors(page)
      const program = watchProgram(page)
      await page.addInitScript(init)
      await openSearch(page, BASE)
      await expect(page.locator('.backdrop canvas')).toHaveCount(0)
      await expect(page.locator('.backdrop')).toHaveCSS(
        'background-image',
        /gradient/,
      )
      await expect(readout(page).getByRole('button')).toBeHidden()
      await expect(page.locator('.line').first()).toBeHidden()
      expect(program).toEqual([])
      expect(errors).toEqual([])
    })

  for (const name of [
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
    'llvmpipe (LLVM 17.0.6, 256 bits)',
    'softpipe',
    'ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'Software Rasterizer',
  ])
    for (const fake of [fakeRenderer, fakeMaskedRenderer])
      test(`${name}, ${fake === fakeRenderer ? 'named' : 'masked'}: the search waits for the button`, async ({
        page,
      }) => {
        const program = watchProgram(page)
        await page.addInitScript(fake, name)
        await page.goto(BASE)
        await expect(readout(page)).toHaveAttribute('data-state', 'offer')
        expect(program).toEqual([])
      })

  // Firefox names the renderer in RENDERER and warns about the extension.
  test('a named renderer leaves the debug extension alone', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype
      const getExtension: (
        this: WebGL2RenderingContext,
        name: string,
      ) => unknown = gl.getExtension
      gl.getExtension = function (this: WebGL2RenderingContext, name: string) {
        if (name === 'WEBGL_debug_renderer_info')
          document.documentElement.dataset.debugInfo = 'asked'
        return getExtension.call(this, name)
      } as typeof gl.getExtension
    })
    await openSearch(page, BASE)
    await live(page)
    await expect(page.locator('html')).not.toHaveAttribute('data-debug-info')
  })

  test('without a GPU a picture and a button stand in', async ({ page }) => {
    const program = watchProgram(page)
    // No renderer is faked here: tests run on SwiftShader.
    await page.goto(BASE)
    await expect(page.locator('.backdrop canvas')).toHaveClass('ready')
    await expect(
      page.getByRole('button', { name: 'Start the search' }),
    ).toBeVisible()
    expect(await ink(page)).toBeGreaterThan(0.005)
    expect(program).toEqual([])
  })

  for (const [what, answer] of [
    ['is missing', { status: 404, body: 'not here' }],
    ['is broken', { status: 200, body: 'not a program' }],
  ] as const)
    test(`a program that ${what} leaves the picture and a button that starts over`, async ({
      page,
    }) => {
      await page.route('**/search.wasm.gz', (route) => route.fulfill(answer))
      await openSearch(page, BASE)
      const button = page.getByRole('button', { name: 'Start the search' })
      await expect(button).toBeVisible()
      await expect(page.locator('.backdrop canvas')).toHaveClass('ready')
      await expect(page.locator('.line').first()).toBeHidden()
      await page.unroute('**/search.wasm.gz')
      await button.click()
      await live(page)
    })

  test('forced colours hide the field, and nothing loads', async ({ page }) => {
    const program = watchProgram(page)
    await page.emulateMedia({ forcedColors: 'active' })
    await openSearch(page, BASE)
    await page.waitForTimeout(1500)
    expect(program).toEqual([])
    await expect(page.locator('.line').first()).toBeHidden()
  })

  test('a lost context leaves the picture, and the search goes on when it returns', async ({
    page,
  }) => {
    const errors = watchErrors(page)
    await openSearch(page, BASE)
    await live(page)
    await page.mouse.move(1000, 300)
    await atRest(page)
    await page.evaluate(() => {
      window.lose = window.gl!.getExtension('WEBGL_lose_context')!
      window.lose.loseContext()
    })
    const canvas = page.locator('.backdrop canvas')
    await expect
      .poll(() =>
        canvas.evaluate((c: HTMLCanvasElement) => !!c.getContext('2d')),
      )
      .toBe(true)
    await expect(canvas).toHaveClass('ready')
    expect(await ink(page), 'the still picture').toBeGreaterThan(0.005)

    await page.evaluate(() => window.lose!.restoreContext())
    await expect
      .poll(() =>
        canvas.evaluate((c: HTMLCanvasElement) => !!c.getContext('webgl2')),
      )
      .toBe(true)
    await live(page)
    await page.evaluate(() => (window.lit = []))
    await page.mouse.move(860, 420)
    await atRest(page)
    expect(await page.evaluate(() => window.lit.length)).toBe(10)
    expect(errors).toEqual([])
  })

  test('a context lost while a trail is lit raises no error', async ({
    page,
  }) => {
    const errors = watchErrors(page)
    await openSearch(page, BASE)
    await live(page)
    await page.mouse.move(1000, 300)
    // Half a second after the last question no answer is due, which would take
    // the next frame back, and the last trail still fades.
    const lit = await page.evaluate(async () => {
      for (let quiet = 0, asked = 0; quiet < 30; quiet++) {
        await new Promise(requestAnimationFrame)
        if (window.asked.length !== asked) quiet = 0
        asked = window.asked.length
      }
      const lit = window.lit.length
      window.gl!.getExtension('WEBGL_lose_context')!.loseContext()
      return lit
    })
    expect(lit, 'points lit when the context goes').toBeGreaterThan(10)
    const button = page.getByRole('button', { name: 'Start the search' })
    await expect(button).toBeVisible()
    expect(await ink(page), 'the still picture').toBeGreaterThan(0.005)
    expect(errors).toEqual([])
  })

  test('a context that does not return brings the button, which opens another', async ({
    page,
  }) => {
    await openSearch(page, BASE)
    await live(page)
    await page.evaluate(() =>
      window.gl!.getExtension('WEBGL_lose_context')!.loseContext(),
    )
    const button = page.getByRole('button', { name: 'Start the search' })
    await expect(button).toBeVisible()
    expect(await ink(page), 'the still picture').toBeGreaterThan(0.005)
    await button.click()
    await live(page)
    await page.mouse.move(860, 420)
    await atRest(page)
    expect(await page.evaluate(() => window.lit.length)).toBe(10)
  })

  test('a field taken off the page raises no error', async ({ page }) => {
    const errors = watchErrors(page)
    // The still picture, which reads its colour from the canvas.
    await page.goto(BASE)
    await expect(readout(page).getByRole('button')).toBeVisible()
    await page.evaluate(() => document.querySelector('.backdrop')!.remove())
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.setViewportSize({ width: 900, height: 700 })
    await page.waitForTimeout(500)
    expect(errors).toEqual([])
  })
})

for (const [what, options, init] of [
  ['a touch screen', phone, undefined],
  [
    'Save-Data',
    { viewport: { width: 1440, height: 900 } },
    () =>
      Object.defineProperty(navigator, 'connection', {
        value: { saveData: true },
      }),
  ],
] as const)
  test.describe(what, () => {
    test.use(options)

    for (const path of [BASE, `${BASE}zh/`])
      test(`${path}: the program is fetched only after the button`, async ({
        page,
      }) => {
        if (init) await page.addInitScript(init)
        const program = watchProgram(page)
        await openSearch(page, path)
        const button = readout(page).getByRole('button')
        await expect(button).toBeVisible()
        expect(await ink(page), 'the still picture').toBeGreaterThan(0.005)
        await page.waitForTimeout(1000)
        expect(program).toEqual([])
        expect(await page.evaluate(() => !!window.gl), 'WebGL opened').toBe(
          false,
        )
        await button.click()
        await live(page)
        expect(program.toSorted()).toEqual([
          'search.exec.js',
          'search.wasm.gz',
          expect.stringMatching(/^worker/),
        ])
      })
  })

test.describe('a finger', () => {
  test.use(phone)

  test('is the query', async ({ page }) => {
    await openSearch(page, BASE)
    await readout(page).getByRole('button').tap()
    await live(page)
    await page.touchscreen.tap(230, 560)
    await atRest(page)
    const { x, y } = await page.evaluate(() => window.asked.at(-1)!)
    const shift = (390 - 1600 * 0.844) * 0.66
    expect(Math.abs(x * 0.844 + shift - 230)).toBeLessThan(0.5)
    expect(Math.abs(y * 0.844 - 560)).toBeLessThan(0.5)
  })

  test('the field does not jump when it comes alive', async ({ page }) => {
    // The program is held back, so the renderer's first frame stays.
    await page.route('**/search.wasm.gz', () => {})
    // The picture is drawn while the text has yet to rise, and must leave
    // room for where the text will stand.
    const browser = await page.context().newCDPSession(page)
    const speed = (playbackRate: number) =>
      browser.send('Animation.setPlaybackRate', { playbackRate })
    await browser.send('Animation.enable')
    await speed(0)
    await openSearch(page, BASE)
    await expect(readout(page).getByRole('button')).toBeVisible()
    const risen = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.timeline === document.timeline)
          .every((a) => a.playState === 'finished'),
      )
    expect(await risen()).toBe(false)
    await speed(1)
    await expect.poll(risen).toBe(true)
    const field = { x: 0, y: 420, width: 390, height: 240 }
    const before = await page.screenshot({ clip: field })
    await readout(page).getByRole('button').tap()
    await expect(readout(page)).toHaveAttribute('data-state', 'loading')
    expect(await page.evaluate(() => !!window.gl)).toBe(true)
    await expect.poll(risen).toBe(true)
    const after = await page.screenshot({ clip: field })
    const pixels = (png: Buffer) =>
      sharp(png).greyscale().blur(2).raw().toBuffer()
    const [a, b] = await Promise.all([pixels(before), pixels(after)])
    let apart = 0
    for (let i = 0; i < a.length; i++)
      apart = Math.max(apart, Math.abs(a[i] - b[i]))
    expect(apart, 'largest difference of a pixel, out of 255').toBeLessThan(24)
  })
})
