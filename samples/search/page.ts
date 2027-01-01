// The sample's own part: the switch between the two versions, the two
// languages, and the pack that stands in for the network.
import { mountSearch, type Mode } from '../../src/search/live'

declare const PACK: {
  pages: Record<string, string>
  images: Record<string, string>
  files: Record<string, string>
  worker: string
}

function bytes(name: string): Uint8Array<ArrayBuffer> {
  const text = atob(PACK.files[name]!)
  const out = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i)
  return out
}

const network = self.fetch
self.fetch = (input, init) =>
  typeof input === 'string' && input.startsWith('pack:')
    ? Promise.resolve(new Response(bytes(input.slice(5))))
    : network(input, init)

const code = URL.createObjectURL(
  new Blob([PACK.worker], { type: 'text/javascript' }),
)
const page = document.querySelector<HTMLElement>('#page')!
const form = document.querySelector<HTMLFormElement>('#switch')!
let running: Worker | null = null
let lang =
  location.hash === '#zh' ||
  (!location.hash && navigator.language.startsWith('zh'))
    ? 'zh'
    : 'en'

function show(): void {
  running?.terminate()
  const mode = new FormData(form).get('mode') as Mode
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  page.innerHTML = PACK.pages[`${mode}-${lang}`]!
  for (const img of page.querySelectorAll<HTMLImageElement>('[data-picture]'))
    img.src = PACK.images[img.dataset.picture!]!
  for (const link of page.querySelectorAll<HTMLElement>('[data-lang]'))
    link.addEventListener('click', (event) => {
      event.preventDefault()
      lang = link.dataset.lang!
      show()
    })
  scrollTo(0, 0)
  void mountSearch(
    page.querySelector('.intro')!,
    page.querySelector('.backdrop')!,
    mode,
    {
      loader: null,
      program: new Blob([bytes('search.wasm.gz')]),
      worker: () => (running = new Worker(code)),
    },
  )
}

form.addEventListener('change', show)
new MutationObserver(show).observe(document.documentElement, {
  attributeFilter: ['data-theme'],
})
requestAnimationFrame(() => setTimeout(show))
