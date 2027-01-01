// Packs the home page of both versions and both languages into one file that
// loads nothing: node samples/search/build.mjs <points dist> <words dist>
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'
import { build } from 'vite'

const [points, words] = process.argv.slice(2)
const SITE = 'https://shyanorn.github.io'
const here = import.meta.dirname
const root = join(here, '../..')
const base64 = (path) => readFileSync(path).toString('base64')

const styles = new Set()
const images = {}

async function picture(dist, url) {
  if (images[url]) return url
  const file = join(dist, decodeURIComponent(url))
  const small = await sharp(file)
    .resize({ width: 760, withoutEnlargement: true })
    .webp({ quality: 74 })
    .toBuffer()
  images[url] = `data:image/webp;base64,${small.toString('base64')}`
  return url
}

async function body(dist, path) {
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8')
  for (const [, href] of html.matchAll(
    /<link rel="stylesheet" href="([^"]+)"/g,
  ))
    styles.add(readFileSync(join(dist, href), 'utf8'))
  for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g))
    styles.add(css)
  let out = html
    .slice(html.indexOf('<body'), html.indexOf('</body>'))
    .replace(/^<body[^>]*>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
  for (const [tag] of out.matchAll(/<img[^>]*>/g)) {
    const src = tag.match(/\ssrc="([^"]+)"/)[1]
    await picture(dist, src)
    out = out.replace(
      tag,
      tag
        .replace(/\s(src|srcset|sizes|loading)="[^"]*"/g, '')
        .replace('<img', `<img data-picture="${src}"`),
    )
  }
  // Links leave for the live site; those within the page and to the other language stay.
  return out
    .replace(/href="\/(zh\/)?#/g, 'href="#')
    .replace(/href="\/([^"]*)"/g, (all, to) =>
      to === '' || to === 'zh/'
        ? `href="#${to ? 'zh' : 'en'}" data-lang="${to ? 'zh' : 'en'}"`
        : `href="${SITE}/${to}"`,
    )
}

const pages = {}
for (const [mode, dist] of [
  ['points', points],
  ['words', words],
])
  for (const [lang, path] of [
    ['en', ''],
    ['zh', 'zh/'],
  ])
    pages[`${mode}-${lang}`] = await body(dist, path)

// Files that the page would fetch come from the pack instead.
const pack = {
  name: 'pack',
  enforce: 'pre',
  resolveId: (id, from) =>
    id.endsWith('?url') ? `\0pack:${join(from, '..', id.slice(0, -4))}` : null,
  load: (id) =>
    id.startsWith('\0pack:')
      ? `export default ${JSON.stringify(`pack:${id.split('/').pop()}`)}`
      : null,
}
async function bundle(entry, name) {
  const [{ output }] = [
    await build({
      root,
      configFile: false,
      logLevel: 'error',
      publicDir: false,
      plugins: [pack],
      build: {
        write: false,
        minify: true,
        lib: { entry, formats: ['iife'], name, fileName: name },
      },
    }),
  ].flat()
  return output[0].code
}
const page = await bundle(join(here, 'page.ts'), 'sample')
const worker = `${readFileSync(join(points, 'wasm/search.exec.js'), 'utf8')}\n${await bundle(join(root, 'src/search/worker.ts'), 'search')}`

const files = { 'search.wasm.gz': base64(join(points, 'wasm/search.wasm.gz')) }
for (const name of ['words.bin.gz', 'graph.bin.gz', 'wide.bin', 'tall.bin'])
  files[name] = base64(join(root, 'src/search/words', name))

// Inside a script element, `</` would end it.
const json = (value) => JSON.stringify(value).replaceAll('</', '<\\/')
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Home page sample</title>
<meta name="claude:search" content="A sample of a personal home page whose first screen is a live nearest-neighbour search over points or words, run in the browser. The pointer or a finger is the query.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${[...styles].join('\n').replace(/@font-face\{[^}]*\}/g, '')}</style>
<style>${readFileSync(join(here, 'page.css'), 'utf8')}</style>
</head>
<body>
<div id="page"></div>
<form id="switch" aria-label="Sample"><label><input type="radio" name="mode" value="points" checked><span>A 点</span></label><label><input type="radio" name="mode" value="words"><span>B 词</span></label></form>
<script>{const PACK=${json({ pages, images, files, worker })};${page.replaceAll('</script', '<\\/script')}}</script>
</body>
</html>
`
writeFileSync(join(here, 'index.html'), html)
console.log(
  `index.html ${(html.length / 1e6).toFixed(2)} MB, ${(gzipSync(html).length / 1e6).toFixed(2)} MB gzipped, ${Object.keys(images).length} pictures`,
)
