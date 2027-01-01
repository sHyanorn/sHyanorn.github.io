import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { withBase } from './paths'

/** Where a page finds the program built from wasm/<name> and its loader. A missing one stops the build, so no page goes online that cannot start its program. */
export function program(name: string): { loader: string; wasm: string } {
  const [loader, wasm] = ['exec.js', 'wasm.gz'].map((kind) => {
    const path = `wasm/${name}.${kind}`
    if (!existsSync(join('public', path)))
      throw new Error(`public/${path} is missing: run npm run wasm`)
    return withBase(path)
  })
  return { loader, wasm }
}
