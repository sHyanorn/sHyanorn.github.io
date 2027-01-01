// The two live parts in the engines of Firefox and Safari (D008): the search
// on the home page (D025) and the order book (D028 to D030) start, answer and
// raise no error, on a desktop and on an iPhone. Chromium runs this too.
import { devices, expect, test, type Page } from '@playwright/test'
import { measureOverflow } from './overflow'
import { fakeRenderer, GPU, live, readout } from './search'
import { BASE } from './site'

/** Errors on the console and uncaught ones. */
function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

async function expectFits(page: Page): Promise<void> {
  const { page: wider, rows } = await page.evaluate(measureOverflow)
  expect(wider, 'pixels wider than the screen').toBe(0)
  expect(rows.filter((r) => r.kind !== 'scroll')).toEqual([])
}

// Its engine is the project's to choose.
const { defaultBrowserType: _, ...iPhone } = devices['iPhone 15']

for (const [screen, device] of [
  ['desktop', {}],
  ['iPhone', iPhone],
] as const)
  test.describe(screen, () => {
    test.use(device)
    test.skip(
      ({ browserName }) => browserName === 'firefox' && screen === 'iPhone',
      'Every browser on an iPhone runs WebKit',
    )

    test('the search answers, and another query gives other numbers', async ({
      page,
      browserName,
      hasTouch,
    }) => {
      const errors = watchErrors(page)
      // Without a GPU these two name a renderer on the CPU, which waits for
      // the button. WebKit names none.
      if (browserName !== 'webkit') await page.addInitScript(fakeRenderer, GPU)
      await page.goto(BASE)
      if (hasTouch) await readout(page).getByRole('button').tap()
      await live(page)

      /** Searches at a place on the screen and returns the two lines once they stand still. */
      const search = async (x: number, y: number) => {
        if (hasTouch) await page.touchscreen.tap(x, y)
        else await page.mouse.move(x, y)
        let text = ''
        await expect(async () => {
          const before = text
          text = (await page.locator('.line').allInnerTexts()).join(' ')
          expect(text).toBe(before)
        }).toPass({ intervals: [700] })
        return text
      }
      const { width, height } = page.viewportSize()!
      const numbers =
        /looked at \d+ of 20,000 made-up points, the ones that light up, in [\d.]+ [nµm]s.*All 20,000 take [\d.]+ [nµm]s/s
      const first = await search(width * 0.6, height * 0.5)
      expect(first).toMatch(numbers)
      const second = await search(width * 0.9, height * 0.6)
      expect(second).toMatch(numbers)
      expect(second).not.toBe(first)
      await expectFits(page)
      expect(errors).toEqual([])
    })

    test('the order book takes an order, comes back from its log and trades a million', async ({
      page,
      hasTouch,
    }) => {
      test.slow()
      const errors = watchErrors(page)
      const press = (selector: string) => {
        const button = page.locator(selector)
        return hasTouch ? button.tap() : button.click()
      }
      await page.goto(`${BASE}projects/matching-engine/`)
      // On a phone the order itself starts the core.
      if (!hasTouch) await expect(page.locator('.live')).toHaveClass(/ready/)
      await press('.rows.buy .row:nth-child(6)')
      const order = page.locator('.mine li')
      await expect(order.locator('b')).toHaveText(/^Buy 20 at [\d,]+$/)
      await expect(order.locator('.pick span')).toHaveText(
        /^accepted, \d+(st|nd|rd|th) in the queue$/,
      )
      await page.locator('.tape').scrollIntoViewIfNeeded()
      await expect(
        page.locator('.tape b').first(),
        "the last trade's price",
      ).toBeInViewport({ ratio: 0.9 })

      await press('.plug button')
      await expect(page.locator('.verdict')).toHaveText(
        /^The same book: [\d,]+ commands replayed in [\d.]+ ms\.$/,
        { timeout: 15_000 },
      )
      const [before, after] = await page
        .locator('.proof code')
        .allTextContents()
      expect(before).toMatch(/^[\da-f]{4}( [\da-f]{4}){3}$/)
      expect(after).toBe(before)
      await expect(order).toHaveCount(1)

      await press('.million button')
      await expect(page.locator('.result')).toHaveText(
        /[\d.]+ s\s+for 1,000,000 made-up orders and [\d,]+ trades/,
        { timeout: 60_000 },
      )
      await expectFits(page)
      expect(errors).toEqual([])
    })
  })

test('without WebGL2 the home page keeps its gradients alone', async ({
  page,
}) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype
    canvas.getContext = new Proxy(canvas.getContext, {
      apply: (get, self, args) =>
        args[0] === 'webgl2' ? null : Reflect.apply(get, self, args),
    })
  })
  await page.goto(BASE)
  await expect(page.locator('.backdrop canvas')).toHaveCount(0)
  await expect(readout(page).getByRole('button')).toBeHidden()
  await expect(page.locator('.line').first()).toBeHidden()
  await expectFits(page)
  expect(errors).toEqual([])
})
