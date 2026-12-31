import type { ShikiTransformer } from 'shiki'

/**
 * Two colours of the GitHub themes miss the 4.5:1 of WCAG AA on the background of
 * their theme: the orange of parameters (3.5) and the dark theme's grey of
 * comments (3.0). GitHub's next darker orange (4.8) and lighter grey (5.3) stand
 * in for them.
 */
const READABLE = [
  ['--shiki-light:#E36209', '--shiki-light:#C24E00'],
  ['--shiki-dark:#6A737D', '--shiki-dark:#959DA5'],
] as const

export const readableColors: ShikiTransformer = {
  span(node) {
    const { style } = node.properties
    if (typeof style !== 'string') return // white space
    node.properties.style = READABLE.reduce(
      (s, [faint, readable]) => s.replace(faint, readable),
      style,
    )
  },
}
