// Links within a page scroll smoothly, from a second after the page opens,
// unless the reader asks for reduced motion, and a reload keeps the place (D014).
import { expect, test } from '@playwright/test'
import { BASE } from './site'

test('scrolling is smooth only when motion is allowed', async ({ page }) => {
  await page.goto(BASE)
  const behavior = () =>
    page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    )
  await expect.poll(behavior).toBe('smooth')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await behavior()).toBe('auto')
})

for (const path of [BASE, `${BASE}projects/vault-share/`]) {
  test(`${path} reopens where it was left`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(path)
    for (const top of [900, 1500, 2600]) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
      // The browser notes the place a moment after the scroll, and restores
      // it while the blocks on the screen still enter.
      await page.waitForTimeout(300)
      await page.reload()
      await page.waitForTimeout(1300)
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(top)
    }
  })
}
