// Helpers for the live search's tests (D025).
import { expect, type Page } from '@playwright/test'
import { fakeRenderer, GPU, instrument } from './gl'

declare global {
  interface Window {
    /** The points, x and y in turn, as the page sent them to the worker. */
    points?: Float32Array
    /** Each query sent: x and y on the plane, whether it was measured, and when. */
    asked: { x: number; y: number; measured: boolean; at: number }[]
    /** The last measured answer: three numbers, the ten nearest, then the trail. */
    answer?: number[]
    /** What a test puts in the place of the count of points missed. */
    missed?: number
    /** x, y, radius, opacity and colour of each point lit in the last frame. */
    lit: number[][]
  }
}

/** Records what the page and its worker tell each other and which points the last frame lit; runs in the page before its scripts. */
export function record() {
  window.asked = []
  window.lit = []
  const Real = window.Worker
  window.Worker = class extends Real {
    constructor(url: string | URL, options?: WorkerOptions) {
      super(url, options)
      const { postMessage } = this
      this.postMessage = (message, transfer) => {
        if (message instanceof Float32Array) {
          const [x, y, measured] = message
          const at = performance.now()
          window.asked.push({ x, y, measured: !!measured, at })
        } else window.points = message.points.slice()
        postMessage.call(this, message, transfer as never)
      }
      // Before the page's own handler, which reads the same array.
      this.addEventListener('message', ({ data }) => {
        if (!(data instanceof Int32Array) || data.length <= 13) return
        if (window.missed !== undefined) data[2] = window.missed
        window.answer = [...data]
      })
    }
  }
  const gl = WebGL2RenderingContext.prototype
  const { bufferData, drawArrays } = gl
  let upload = new Float32Array()
  gl.bufferData = function (this: WebGL2RenderingContext, ...args: unknown[]) {
    if (args[2] === this.STREAM_DRAW) upload = (args[1] as Float32Array).slice()
    return bufferData.apply(this, args as never)
  } as typeof bufferData
  gl.drawArrays = function (mode, first, count) {
    // A frame draws every resting point first, then the lit ones.
    window.lit =
      count * 5 === upload.length
        ? Array.from({ length: count }, (_, i) => [
            ...upload.subarray(5 * i, 5 * i + 5),
          ])
        : []
    return drawArrays.call(this, mode, first, count)
  }
}

/** Opens a page as on a hardware renderer, recording what the search does. */
export async function openSearch(page: Page, path: string) {
  await page.addInitScript(instrument)
  await page.addInitScript(fakeRenderer, GPU)
  await page.addInitScript(record)
  await page.goto(path)
}

export const readout = (page: Page) => page.locator('.readout')

/** Waits until the search runs. */
export const live = (page: Page) =>
  expect(readout(page)).toHaveAttribute('data-state', 'live', {
    timeout: 15_000,
  })

/** Waits until nothing has been drawn for half a second. */
export async function atRest(page: Page) {
  await expect
    .poll(
      async () => {
        const before = await page.evaluate(() => window.draws)
        await page.waitForTimeout(500)
        return (await page.evaluate(() => window.draws)) - before
      },
      { timeout: 15_000 },
    )
    .toBe(0)
}

/** The files of the program that the page has asked for. */
export function watchProgram(page: Page): string[] {
  const files: string[] = []
  page.on('request', (r) => {
    const name = new URL(r.url()).pathname.split('/').pop()!
    if (/^(worker|search\.)/.test(name)) files.push(name)
  })
  return files
}

/** Reports the page as hidden or visible, as a tab switch does. */
export const hide = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, 'visibilityState', {
      value: h ? 'hidden' : 'visible',
      configurable: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
