// What starts the sample: the page's own modules, with the worker and the
// core taken from this file.
import { mount } from '../../src/live/book'
import { start } from '../../src/live/start'

const html = document.documentElement
const page = document.getElementById('page')!
const data = (id: string) => document.getElementById(id)!.textContent!

const source = URL.createObjectURL(
  new Blob([data('worker')], { type: 'text/javascript' }),
)
const workers: Worker[] = []

function failed(reason: unknown): void {
  const p = document.createElement('p')
  p.textContent = `This browser did not start the core: ${String(reason)}`
  const film = document.querySelector('.film')!
  film.replaceChildren(p)
  film.classList.add('shown')
}

function run(): void {
  const root = page.querySelector<HTMLElement>('.live')!
  if (typeof WebAssembly !== 'object') return failed('no WebAssembly')
  start(root, (pressed) => {
    const bytes = Uint8Array.from(atob(data('core')), (c) => c.charCodeAt(0))
    const worker = () => {
      const made = new Worker(source)
      workers.push(made)
      return made
    }
    try {
      mount(root, { worker, loader: '', wasm: bytes.buffer, failed }, pressed)
    } catch (error) {
      failed(error)
    }
  })
}

const bodies = { en: page.innerHTML, 'zh-CN': data('zh') }

// The language link of the header turns the page over.
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a[hreflang]')
  if (!link) return
  event.preventDefault()
  for (const worker of workers.splice(0)) worker.terminate()
  html.lang = (link as HTMLAnchorElement).hreflang
  page.innerHTML = bodies[html.lang as keyof typeof bodies]
  scrollTo(0, 0)
  run()
})

run()
