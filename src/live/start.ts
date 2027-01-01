// When the core loads: after the first paint, once the book is in view. On a
// phone, and where data is to be saved, at the first press of a button. What
// is pressed before the page's script is there waits for it.

/** A button pressed, with what the ticket said at that moment. */
export interface Press {
  button: HTMLElement
  side: number
  qty: number
}

export function start(
  root: HTMLElement,
  load: () => Promise<(press: Press) => void>,
  failed: (reason: unknown) => void,
): void {
  const early: Press[] = []
  let act: ((press: Press) => void) | undefined
  let loading = false

  function begin(): void {
    if (loading) return
    loading = true
    root.querySelector('.run span')!.textContent = root.dataset.loading!
    load().then((made) => {
      act = made
      early.forEach(act)
    }, failed)
  }

  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button')
    if (!button) return
    const ticket = new FormData(root.querySelector('form')!)
    const press = {
      button,
      side: Number(ticket.get('side')),
      qty: Number(ticket.get('qty')),
    }
    if (act) return act(press)
    early.push(press)
    // The run button says itself that the page is loading.
    if (!button.matches('.run')) button.ariaBusy = 'true'
    begin()
  })

  const { connection } = navigator as { connection?: { saveData?: boolean } }
  if (
    connection?.saveData ||
    matchMedia('(hover: none) and (pointer: coarse)').matches
  )
    return
  requestAnimationFrame(() =>
    setTimeout(() =>
      new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        begin()
      }).observe(root.querySelector('.panel')!),
    ),
  )
}
