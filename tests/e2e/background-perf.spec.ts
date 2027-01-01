// What the home page's live search costs a slow device (D025). Runs only with
// PERF=1: a laptop's and a phone's screen with a fine pointer, the CPU slowed
// 4 and 6 times through the Chrome DevTools Protocol. The pointer moves for
// 5 s. The page reports a hardware renderer, so the search runs on whatever
// renderer the browser has, usually a software one in tests, which is the
// worst case. The frame pace and the blocking time are printed for the record.
import { expect, test } from '@playwright/test'
import { live, openSearch } from './search'
import { BASE } from './site'

declare global {
  interface Window {
    /** Durations of the long tasks so far, in milliseconds. */
    longTasks: number[]
  }
}

test.skip(!process.env.PERF, 'set PERF=1 to run')

const SECONDS = 5
const screens = [
  { width: 1440, height: 900, deviceScaleFactor: 1 },
  { width: 412, height: 823, deviceScaleFactor: 1.75 },
]

for (const { width, height, deviceScaleFactor } of screens)
  for (const rate of [1, 4, 6])
    test(`${width}×${height} at ${deviceScaleFactor}x, CPU slowed ${rate} times`, async ({
      browser,
    }) => {
      test.setTimeout(60_000)
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor,
      })
      const page = await context.newPage()
      await page.addInitScript(() => {
        window.longTasks = []
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            window.longTasks.push(entry.duration)
        }).observe({ type: 'longtask', buffered: true })
      })
      const cdp = await context.newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate', { rate })
      await openSearch(page, BASE)
      await live(page)
      const loading = await page.evaluate(() => window.longTasks.splice(0))
      const gaps = await page.evaluate(async (seconds) => {
        const out: number[] = []
        let last = await new Promise(requestAnimationFrame)
        for (const from = last; last - from < 1000 * seconds;) {
          const now = await new Promise(requestAnimationFrame)
          out.push(now - last)
          last = now
          const t = (now - from) / 1000
          dispatchEvent(
            new PointerEvent('pointermove', {
              clientX: innerWidth * (0.6 + 0.3 * Math.sin(1.9 * t)),
              clientY: innerHeight * (0.45 + 0.2 * Math.sin(2.7 * t)),
            }),
          )
        }
        return out
      }, SECONDS)
      const moving = await page.evaluate(() => window.longTasks)
      const blocking = (tasks: number[]) =>
        Math.round(tasks.reduce((sum, d) => sum + Math.max(0, d - 50), 0))
      const pace = gaps.length / SECONDS
      console.log(
        `${width}×${height}@${deviceScaleFactor}x ÷${rate}: ` +
          `${pace.toFixed(1)} frames a second, longest gap ` +
          `${Math.round(Math.max(...gaps))} ms, blocking ${blocking(loading)} ms ` +
          `while loading and ${blocking(moving)} ms while moving`,
      )
      expect(pace).toBeGreaterThan(20)
      await context.close()
    })
