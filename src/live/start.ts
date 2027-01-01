// When the core loads: after the first paint, once the book is in view. On a
// phone, and where data is to be saved, at the first press of a button, which
// then does what it was pressed for.
export function start(
  root: HTMLElement,
  load: (pressed?: HTMLElement) => void,
): void {
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  if (
    connection?.saveData ||
    matchMedia('(hover: none) and (pointer: coarse)').matches
  ) {
    const begin = (event: Event) => {
      const button = (event.target as Element).closest('button')
      if (!button) return
      root.removeEventListener('click', begin)
      event.stopImmediatePropagation()
      load(button)
    }
    root.addEventListener('click', begin)
    return
  }
  requestAnimationFrame(() =>
    setTimeout(() =>
      new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        load()
      }).observe(root.querySelector('.panel')!),
    ),
  )
}
