// Measures the JavaScript each built page loads before any interaction:
// its scripts, island code, workers and everything they import, and the
// loader of a WebAssembly program (`data-loader`), gzipped file by file.
// Dynamic imports count too: the home page loads the WebGL module that way
// at startup (D015), so a page's total is an upper bound. The programs
// themselves have a limit of their own, a file.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'
import { init, parse } from 'es-module-lexer'

export const LIMIT = 150_000
export const WASM_LIMIT = 850_000

export interface PageReport {
  page: string
  files: string[]
  bytes: number
}

const JS_TYPES = new Set(['', 'module', 'text/javascript'])

function attr(tag: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.html'))
    .map((f) => join(dir, f))
}

/** Maps a script URL to its path in dist, relative to dist. */
function toDistPath(url: string, base: string): string {
  const root = base.endsWith('/') ? base : `${base}/`
  if (!url.startsWith(root)) throw new Error(`script outside the site: ${url}`)
  return url.slice(root.length)
}

export async function measure(dist: string, base = '/'): Promise<PageReport[]> {
  await init
  const gzipped = (text: string) => gzipSync(text, { level: 9 }).length

  return htmlFiles(dist).map((file) => {
    const html = readFileSync(file, 'utf8')
    const entries: string[] = []
    let bytes = 0

    for (const [, tag, body] of html.matchAll(
      /(<script\b[^>]*>)([\s\S]*?)<\/script>/g,
    )) {
      if (!JS_TYPES.has(attr(tag, 'type') ?? '')) continue
      const src = attr(tag, 'src')
      if (src) entries.push(src)
      else if (body.trim()) bytes += gzipped(body)
    }
    for (const [tag] of html.matchAll(/<(?:link|astro-island)\b[^>]*>/g)) {
      if (tag.startsWith('<link') && attr(tag, 'rel') !== 'modulepreload')
        continue
      for (const name of ['href', 'component-url', 'renderer-url']) {
        const url = attr(tag, name)
        if (url) entries.push(url)
      }
    }

    for (const [, url] of html.matchAll(/\sdata-loader="([^"]+)"/g))
      entries.push(url)

    // Follow static imports, dynamic ones whose specifier is a literal, and
    // workers, which Vite writes as `new Worker(new URL("/…"`.
    const seen = new Set<string>()
    const queue = entries.map((url) => toDistPath(url, base))
    while (queue.length) {
      const path = queue.pop()!
      if (seen.has(path)) continue
      seen.add(path)
      const code = readFileSync(join(dist, path), 'utf8')
      bytes += gzipped(code)
      for (const imp of parse(code)[0]) {
        const followed =
          imp.type === 'static' ||
          imp.type === 'reexport-star' ||
          imp.type === 'dynamic'
        if (followed && imp.specifier?.startsWith('.'))
          queue.push(posix.join(posix.dirname(path), imp.specifier))
      }
      for (const [, url] of code.matchAll(
        /new Worker\(\s*new URL\(\s*[`"'](\/[^`"']+)[`"']/g,
      ))
        queue.push(toDistPath(url, base))
    }

    return {
      page: relative(dist, file).split(sep).join('/'),
      files: [...seen].sort(),
      bytes,
    }
  })
}

/** The packed WebAssembly programs in dist, by name, with their sizes. */
export function programs(dist: string): { file: string; bytes: number }[] {
  const dir = join(dist, 'wasm')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((file) => file.endsWith('.wasm.gz'))
    .map((file) => ({ file, bytes: statSync(join(dir, file)).size }))
}

if (import.meta.main) {
  const reports = await measure('dist', process.env.BASE_PATH || '/')
  for (const r of reports.sort((a, b) => a.page.localeCompare(b.page)))
    console.log(`${(r.bytes / 1000).toFixed(1).padStart(7)} kB  ${r.page}`)
  const over = reports
    .filter((r) => r.bytes > LIMIT)
    .map((r) => `${r.page} is over ${LIMIT / 1000} kB`)
  for (const { file, bytes } of programs('dist')) {
    console.log(`${(bytes / 1000).toFixed(1).padStart(7)} kB  wasm/${file}`)
    if (bytes > WASM_LIMIT)
      over.push(`wasm/${file} is over ${WASM_LIMIT / 1000} kB`)
  }
  if (over.length) {
    console.error(over.join('\n'))
    process.exit(1)
  }
}
