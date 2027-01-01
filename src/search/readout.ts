// The line of text beside the field and its one button (D025). Every number
// in it was counted or timed for the trail on the screen.
import type { Answer } from './engine'

/** A time as at most three figures and its unit: `5.3 µs`, `237 µs`, `1.9 ms`. */
export function duration(ns: number): [string, string] {
  const [value, unit] =
    ns < 999.5 ? [ns, 'ns'] : ns < 999.5e3 ? [ns / 1e3, 'µs'] : [ns / 1e6, 'ms']
  const whole = value >= 9.95 || unit === 'ns'
  return [value.toFixed(whole ? 0 : 1), unit]
}

export class Readout {
  #root: HTMLElement
  #button: HTMLButtonElement

  constructor(root: HTMLElement) {
    this.#root = root
    this.#button = root.querySelector('button')!
  }

  onPress(press: () => void): void {
    this.#button.addEventListener('click', press)
  }

  #set(name: string, text: string): void {
    const element = this.#root.querySelector(`[data-${name}]`)
    if (element) element.textContent = text
  }

  /** One button for every state, so it keeps the keyboard's focus. */
  #state(state: 'offer' | 'loading' | 'building' | 'live'): void {
    this.#root.dataset.state = state
    this.#button.textContent = this.#button.dataset[state]!
    const waiting = state === 'loading' || state === 'building'
    this.#button.setAttribute('aria-disabled', String(waiting))
  }

  offer(): void {
    this.#state('offer')
  }

  loading(): void {
    this.#state('loading')
  }

  building(): void {
    this.#state('building')
  }

  live(version: string): void {
    this.#set('version', version)
    this.#state('live')
  }

  /** Reads the lines out once, after the button: not on every move of the pointer. */
  say(): void {
    this.#root.querySelector('.heard')!.textContent = [
      ...this.#root.querySelectorAll('.line'),
    ]
      .map((line) => line.textContent)
      .join('. ')
  }

  hide(): void {
    delete this.#root.dataset.state
  }

  show({ trail, search, all, missed }: Answer): void {
    this.#set('looked', String(trail.length))
    for (const [name, ns] of [
      ['search', search],
      ['all', all],
    ] as const) {
      const [value, unit] = duration(ns)
      this.#set(name, value)
      this.#set(`${name}-unit`, unit)
    }
    const same = this.#root.querySelector<HTMLElement>('[data-same]')
    if (same)
      same.textContent = missed
        ? same.dataset.missed!.replace('#', String(missed))
        : same.dataset.same!
  }
}
