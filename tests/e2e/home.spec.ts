// The home pages: every project in the order its content file gives, the
// earlier ones apart, and the card pictures' sizes, loading and theme.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { BASE } from './site'

const CONTENT = 'src/content/projects'
const projects = readdirSync(CONTENT)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(CONTENT, f), 'utf8')))
  .sort((a, b) => a.order - b.order)
const titles = (early: boolean) =>
  projects.filter((p) => !!p.early === early).map((p) => p.title as string)

for (const path of [BASE, `${BASE}zh/`])
  test(`${path}: project cards follow their order`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('#projects h3')).toHaveText(titles(false))
  })

// Earlier projects have no card: each is a title, a summary and tags under
// the cards, and its page is one link away.
for (const path of [BASE, `${BASE}zh/`])
  test(`${path}: earlier projects follow the cards`, async ({ page }) => {
    await page.goto(path)
    expect(titles(true).length).toBeGreaterThan(0)
    const links = page.locator('#projects ~ .earlier h3 a')
    await expect(links).toHaveText(titles(true))
    await expect(page.locator('.earlier img')).toHaveCount(0)
    for (const [i, title] of titles(true).entries())
      await expect(links.nth(i)).toHaveAttribute(
        'href',
        `${path}projects/${title}/`,
      )
  })

// A card picture offers its source width when that is under the largest
// size, so a wide card never enlarges a smaller candidate (the img's width
// attribute is the source width).
for (const path of [BASE, `${BASE}zh/`])
  test(`${path}: card pictures offer up to their source width`, async ({
    page,
  }) => {
    await page.goto(path)
    const rows = await page
      .locator('#projects .thumb img')
      .evaluateAll((imgs) =>
        imgs.map((img) => {
          const widths = img
            .getAttribute('srcset')!
            .split(',')
            .map((c) => parseInt(c.trim().split(/\s+/)[1]!))
          return [
            img.getAttribute('src'),
            Math.max(...widths),
            Number(img.getAttribute('width')),
          ]
        }),
      )
    expect(rows.length).toBeGreaterThan(0)
    for (const [src, largest, source] of rows)
      expect(largest, String(src)).toBe(Math.min(source as number, 1080))
  })

// Every card shows its whole picture, drawn no wider than the file it loaded
// has pixels. A frame takes its shape from the card, not from the picture: a
// picture that filled the first card's frame lost its right side.
for (const path of [BASE, `${BASE}zh/`])
  for (const width of [390, 768, 1024, 1440, 1920])
    test(`${path} at ${width} px: every card shows its whole picture`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      const imgs = page.locator('#projects .thumb img:visible')
      await expect(imgs).toHaveCount(titles(false).length)
      for (const img of await imgs.all()) {
        await img.scrollIntoViewIfNeeded()
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete))
          .toBe(true)
        const m = await img.evaluate((el: HTMLImageElement) => {
          // `cover` crops the picture to the img's box, and the frame clips
          // the box.
          const fit = getComputedStyle(el).objectFit
          const fitted = el.clientHeight * (el.naturalWidth / el.naturalHeight)
          const drawn =
            fit === 'cover'
              ? Math.max(el.clientWidth, fitted)
              : fit === 'contain'
                ? Math.min(el.clientWidth, fitted)
                : el.clientWidth
          const inBox =
            fit === 'cover' ? Math.min(el.clientWidth, fitted) / drawn : 1
          const box = el.getBoundingClientRect()
          const frame = el.closest('.thumb')!.getBoundingClientRect()
          const inFrame =
            ((Math.min(box.right, frame.right) -
              Math.max(box.left, frame.left)) *
              (Math.min(box.bottom, frame.bottom) -
                Math.max(box.top, frame.top))) /
            (box.width * box.height)
          const loaded = el.srcset
            .split(',')
            .map((c) => c.trim().split(/\s+/))
            .find(
              ([url]) => new URL(url!, location.href).href === el.currentSrc,
            )
          return {
            card: el.closest('.card')!.querySelector('h3')!.textContent!.trim(),
            shown: inBox * inFrame,
            drawn: Math.round(drawn),
            pixels: parseInt(loaded![1]!),
          }
        })
        expect(
          m.shown,
          `${m.card}: the share of its picture the frame shows`,
        ).toBeGreaterThan(0.99)
        expect(m.drawn, `${m.card}: the picture's width`).toBeLessThanOrEqual(
          m.pixels,
        )
      }
    })

// Every card picture loads lazily; an eager first one measured no better in
// Lighthouse.
for (const path of [BASE, `${BASE}zh/`])
  test(`${path}: card pictures load lazily`, async ({ page }) => {
    await page.goto(path)
    const loading = await page
      .locator('#projects .thumb img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('loading')))
    expect(loading.length).toBeGreaterThan(0)
    for (const value of loading) expect(value).toBe('lazy')
  })

// A card whose picture has a dark copy shows that copy under the dark theme,
// and the light one otherwise; only the copy shown loads.
for (const colorScheme of ['light', 'dark'] as const)
  test(`${colorScheme}: card pictures follow the theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto(BASE)
    const thumbs = page.locator('#projects .thumb:has(img.dark)')
    expect(await thumbs.count(), 'cards with a dark copy').toBeGreaterThan(0)
    const other = colorScheme === 'dark' ? 'light' : 'dark'
    for (const thumb of await thumbs.all()) {
      await thumb.scrollIntoViewIfNeeded()
      const shown = thumb.locator(`img.${colorScheme}`)
      await expect(shown).toBeVisible()
      await expect(thumb.locator(`img.${other}`)).toBeHidden()
      await expect
        .poll(() => shown.evaluate((img: HTMLImageElement) => img.complete))
        .toBe(true)
      expect(
        await thumb
          .locator(`img.${other}`)
          .evaluate((img: HTMLImageElement) => img.currentSrc),
        `the ${other} copy does not load`,
      ).toBe('')
    }
  })

// Each area is one number, one sentence of at most 20 English words that says
// what it is, and a link to the project it comes from (D027).
for (const [path, lang] of [
  [BASE, 'en'],
  [`${BASE}zh/`, 'zh'],
] as const)
  test(`${path}: three areas, each a number, a sentence and its project`, async ({
    page,
  }) => {
    const { areas } = JSON.parse(
      readFileSync('src/content/site/home.json', 'utf8'),
    )
    await page.goto(path)
    const shown = page.locator('.areas > div')
    await expect(shown).toHaveCount(3)
    for (const [i, area] of areas.entries()) {
      const one = shown.nth(i)
      await expect(one.locator('dt')).toHaveText(area.title[lang])
      await expect(one.locator('strong')).toHaveText(area.value[lang])
      await expect(one.locator('dd span')).toHaveText(area.label[lang])
      await expect(one.getByRole('link')).toHaveAttribute(
        'href',
        `${path}projects/${area.project}/`,
      )
      expect(area.label.en.split(/\s+/).length).toBeLessThanOrEqual(20)
    }
  })

// On a phone the headline breaks between words, not at the hyphen of
// server-side.
test('the headline keeps server-side on one line', async ({ page }) => {
  await page.goto(BASE)
  for (const width of [320, 360, 375, 390, 412, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const lines = await page.locator('h1').evaluate((h1) => {
      const text = h1.firstChild!
      const at = text.textContent!.indexOf('server-side')
      const range = document.createRange()
      range.setStart(text, at)
      range.setEnd(text, at + 'server-side'.length)
      return new Set([...range.getClientRects()].map((r) => r.top)).size
    })
    expect(lines, `at ${width} px`).toBe(1)
  }
})

// Two cards a row under the first, so ten projects fill six rows, the last
// card alone.
test('ten cards: the first takes a row, the others pair up', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE)
  const cards = page.locator('#projects .card')
  await expect(cards).toHaveCount(10)
  await expect(cards.first()).toHaveClass(/featured/)
  const tops = await cards.evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top)),
  )
  expect(tops[1]).toBe(tops[2])
  expect(tops[3]).toBe(tops[4])
  expect(tops[5]).toBe(tops[6])
  expect(tops[7]).toBe(tops[8])
  expect(new Set(tops).size).toBe(6)
})
