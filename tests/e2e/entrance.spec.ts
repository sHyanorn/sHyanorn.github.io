// Entrances on load (D014), sampled every frame: whatever the viewport, the
// blocks on the first screen fade in from the top down, the first one without
// waiting for blocks out of view, and blocks below the fold wait for the
// scroll. Before any scroll, no block on the screen rests partly faded. A link to a place in a page lands where following it does.
import { expect, test, type Page } from '@playwright/test'
import { BASE, pages } from './site'

const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]

/** Opened at the top, and not scrolled: Lighthouse's two screens, then a small phone, a tablet and a large desktop. */
const atRest = [
  { width: 412, height: 823 },
  { width: 1350, height: 940 },
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 1920, height: 1080 },
]

interface Block {
  top: number
  bottom: number
  /** Opacity on each sampled frame. */
  opacity: number[]
}

/** Opens a page and samples the opacity of every entering block on each frame. */
async function sample(page: Page, path: string) {
  await page.addInitScript(() => {
    const frames: { t: number; opacity: number[] }[] = []
    Object.assign(window, { frames })
    const tick = (t: number) => {
      const blocks = document.querySelectorAll('.rise, .reveal')
      frames.push({
        t,
        opacity: [...blocks].map((b) => Number(getComputedStyle(b).opacity)),
      })
      if (t < 1500) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.goto(path)
  await page.waitForFunction(() => performance.now() > 1600)
  return page.evaluate(() => {
    const { frames } = window as unknown as {
      frames: { t: number; opacity: number[] }[]
    }
    const blocks = [...document.querySelectorAll('.rise, .reveal')]
    // Frames from before the last block was parsed do not line up.
    const full = frames.filter((f) => f.opacity.length === blocks.length)
    const paint = performance.getEntriesByName('first-contentful-paint')[0]
    return {
      height: innerHeight,
      scrolled: scrollY,
      // The first frame after the first paint, counted from the first full one.
      painted:
        frames.findIndex((f) => f.t >= paint.startTime) -
        frames.indexOf(full[0]),
      blocks: blocks.map((b, i) => {
        // Its place without the 8 px that it still has to rise: a block whose
        // place is on the screen enters, though it may be painted below it.
        const rise = parseFloat(getComputedStyle(b).translate.split(' ')[1])
        const { top, bottom } = b.getBoundingClientRect()
        return {
          top: top - (rise || 0),
          bottom: bottom - (rise || 0),
          opacity: full.map((f) => f.opacity[i]),
        }
      }),
    }
  })
}

/** Judges by frames and not by the clock: a machine that pauses for a moment draws none meanwhile. */
function check(result: Awaited<ReturnType<typeof sample>>) {
  const { height, scrolled, painted, blocks } = result
  const at = (b: Block, test: (o: number) => boolean) => {
    const i = b.opacity.findIndex(test)
    return i < 0 ? Infinity : i
  }
  const visible = blocks
    .filter((b) => b.top < height && b.bottom > 0)
    .sort((a, b) => a.top - b.top)
  expect(visible.length, 'blocks on the first screen').toBeGreaterThan(0)
  for (const b of visible)
    expect(Math.min(...b.opacity), `block at ${b.top}`).toBeLessThan(1)
  const start = visible.map((b) => at(b, (o) => o > 0.02))
  const done = visible.map((b) => at(b, (o) => o > 0.98))
  // Every block finishes its entrance, save in the bottom strip of a page
  // opened further down, where a block may rest partly faded.
  visible.forEach((b, i) => {
    if (!scrolled || b.top < height - 96)
      expect(done[i], `block at ${b.top} ends`).toBeLessThan(Infinity)
  })
  // The header paints first; the first block follows within a few frames. By
  // design it waits for 55 ms at most, which is four of them.
  expect(
    start[0] - painted,
    'frames before the first block',
  ).toBeLessThanOrEqual(6)
  for (let i = 1; i < visible.length; i++) {
    if (visible[i].top - visible[i - 1].top < 1) continue
    const where = `blocks at ${visible[i - 1].top} and ${visible[i].top}`
    expect(start[i - 1], `${where} start in order`).toBeLessThanOrEqual(
      start[i] + 1,
    )
    expect(done[i - 1], `${where} end in order`).toBeLessThanOrEqual(
      done[i] + 1,
    )
  }
  for (const b of blocks.filter((b) => b.top >= height))
    expect(Math.max(...b.opacity), `block below at ${b.top}`).toBe(0)
}

for (const viewport of viewports) {
  test.describe(`${viewport.width}`, () => {
    test.use({ viewport, reducedMotion: 'no-preference' })

    for (const p of pages.filter((p) => p.name !== '404')) {
      test(p.name, async ({ page }) => {
        check(await sample(page, p.path))
      })
    }

    for (const path of [`${BASE}#projects`, `${BASE}zh/#projects`]) {
      test(`${path} lands on the projects`, async ({ page }) => {
        check(await sample(page, path))
      })
    }
  })
}

test.describe('before any scroll', () => {
  test.use({ viewport: atRest[0], reducedMotion: 'no-preference' })

  for (const p of pages.filter((p) => p.name !== '404')) {
    test(`${p.name} shows its first screen in full`, async ({ page }) => {
      await page.goto(p.path)
      await page.waitForFunction(() => performance.now() > 1600)
      for (const size of atRest) {
        await page.setViewportSize(size)
        const faded = () =>
          page.evaluate(() =>
            [...document.querySelectorAll('.rise, .reveal')]
              .map((b) => {
                const { opacity, translate } = getComputedStyle(b)
                const rise = parseFloat(translate.split(' ')[1]) || 0
                return { top: b.getBoundingClientRect().top - rise, opacity }
              })
              .filter((b) => b.top < innerHeight && b.opacity !== '1'),
          )
        await expect
          .poll(faded, { message: `partly faded at ${size.width}` })
          .toEqual([])
      }
    })
  }
})

test.describe('1440', () => {
  test.use({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })

  test('a link to a section lands where following it does', async ({
    page,
  }) => {
    const path = `${BASE}articles/order-book-cpu/`
    const heading = page.locator('#limits')
    const below = () =>
      heading.evaluate(
        (h) =>
          h.getBoundingClientRect().top -
          document.querySelector('header')!.getBoundingClientRect().bottom,
      )
    await page.goto(`${path}#limits`)
    await page.waitForTimeout(1500)
    const opened = await below()

    await page.goto(path)
    await page.waitForTimeout(1500)
    await page.locator('.toc a[href="#limits"]').click()
    await expect.poll(below).toBeLessThan(100)
    await page.waitForTimeout(1500)
    expect(opened).toBe(await below())
  })
})
