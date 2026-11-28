import type { Element, Root, RootContent } from 'hast'

/** Whether a node shows nothing: white space or a comment. */
function blank(node: RootContent): boolean {
  return node.type === 'text' ? !node.value.trim() : node.type === 'comment'
}

function walk(node: Root | Element) {
  for (const child of node.children) {
    if (child.type !== 'element') continue
    if (child.tagName === 'th' && child.children.every(blank))
      child.tagName = 'td'
    walk(child)
  }
}

/**
 * Rehype plugin that makes an empty header cell a data cell: a Markdown
 * table whose first column names the rows has a corner cell that heads
 * nothing, and a header with no text is an accessibility error.
 */
export function rehypeCornerCell() {
  return (tree: Root) => walk(tree)
}

function wrapTables(node: Root | Element, count: { n: number }) {
  for (const [i, child] of node.children.entries()) {
    if (child.type !== 'element') continue
    if (child.tagName === 'table')
      node.children[i] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['table-scroll'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: `Table ${++count.n}`,
        },
        children: [child],
      }
    else wrapTables(child, count)
  }
}

/**
 * Rehype plugin that puts each table in a region that scrolls sideways: a
 * table wider than the column keeps its numbers whole and scrolls in its own
 * box instead of widening the page, and tabindex lets the keyboard reach and
 * scroll it. Each region is named by its place on the page, since landmarks
 * of one page need distinct names.
 */
export function rehypeTableScroll() {
  return (tree: Root) => wrapTables(tree, { n: 0 })
}
