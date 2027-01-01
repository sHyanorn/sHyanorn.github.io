import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { unpack } from './unpack'

const plain = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])

describe('unpack', () => {
  it('unpacks a gzipped file', async () => {
    const file = new Response(new Uint8Array(gzipSync(plain)))
    expect(await unpack(file)).toEqual(plain)
  })

  it('leaves a file that the browser has unpacked', async () => {
    expect(await unpack(new Response(plain))).toEqual(plain)
  })
})
