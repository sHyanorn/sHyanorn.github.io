// Writes index.html: the built project page in both languages with everything
// inline. Run after scripts/build-wasm.sh and npm run build.
import { readFileSync, writeFileSync } from 'node:fs'
import { rolldown } from 'rolldown'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url))
const bundle = async (input) => {
  const build = await rolldown({ input })
  const { output } = await build.generate({ format: 'iife', minify: true })
  return output[0].code
}
const script = (code) => code.replaceAll('</script', '<\\/script')

const pages = ['', 'zh/'].map((lang) =>
  String(read(`dist/${lang}projects/matching-engine/index.html`)),
)
const css = [
  ...pages[0].matchAll(
    /<link rel="stylesheet" href="\/([^"]+)">|<style[^>]*>([\s\S]*?)<\/style>/g,
  ),
]
  .map(([, path, inline]) => (path ? read(`dist/${path}`) : inline))
  .join('\n')
const body = (html) =>
  html
    .match(/<body[^>]*>([\s\S]*)<\/body>/)[1]
    .replace(/<script[\s\S]*?<\/script>/g, '')
    // The film needs the site; the sample says what went wrong instead.
    .replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
    .replace(
      /href="\/(?!\/)([^"]*)"/g,
      'href="https://shyanorn.github.io/$1" target="_blank" rel="noopener"',
    )
const worker =
  read('public/wasm/book.exec.js') + '\n' + (await bundle('src/live/worker.ts'))

writeFileSync(
  new URL('index.html', import.meta.url),
  `<!doctype html>
${pages[0].match(/<html[^>]*>/)[0]}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>matching-engine · sample</title>
<style>${css}</style>
</head>
${pages[0].match(/<body[^>]*>/)[0]}
<div id="page" style="display:contents">${body(pages[0])}</div>
<script type="text/plain" id="zh">${script(body(pages[1]))}</script>
<script type="text/plain" id="worker">${script(worker)}</script>
<script type="text/plain" id="core">${read('public/wasm/book.wasm.gz').toString('base64')}</script>
<script>${script(await bundle('samples/book/page.ts'))}</script>
</body>
</html>
`,
)
