import { expect, it } from 'vitest'
import { program } from './wasm'

it('stops on a program that was not built', () => {
  expect(() => program('nothing')).toThrow(
    'public/wasm/nothing.exec.js is missing: run npm run wasm',
  )
})
