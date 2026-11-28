import type { Element, Root } from 'hast'
import { describe, expect, it } from 'vitest'
import { rehypeCornerCell, rehypeTableScroll } from './table'

const cell = (tagName: string, text?: string): Element => ({
  type: 'element',
  tagName,
  properties: {},
  children: text === undefined ? [] : [{ type: 'text', value: text }],
})

describe('rehypeCornerCell', () => {
  it('makes an empty header cell a data cell and leaves the others', () => {
    const row: Element = {
      type: 'element',
      tagName: 'tr',
      properties: {},
      children: [cell('th'), cell('th', ' '), cell('th', 'All'), cell('td')],
    }
    const tree: Root = { type: 'root', children: [row] }
    rehypeCornerCell()(tree)
    expect(row.children.map((c) => (c as Element).tagName)).toEqual([
      'td',
      'td',
      'th',
      'td',
    ])
  })
})

describe('rehypeTableScroll', () => {
  it('puts each table in a focusable region named by its place', () => {
    const region = (table: Element, n: number): Element => ({
      type: 'element',
      tagName: 'div',
      properties: {
        className: ['table-scroll'],
        tabIndex: 0,
        role: 'region',
        ariaLabel: `Table ${n}`,
      },
      children: [table],
    })
    const first: Element = { ...cell('table'), children: [cell('tr')] }
    const second: Element = { ...cell('table'), children: [cell('tr')] }
    const paragraph = cell('p', 'text')
    const section: Element = { ...cell('section'), children: [second] }
    const tree: Root = { type: 'root', children: [first, paragraph, section] }
    rehypeTableScroll()(tree)
    expect(tree.children).toEqual([
      region(first, 1),
      paragraph,
      { ...cell('section'), children: [region(second, 2)] },
    ])
  })
})
