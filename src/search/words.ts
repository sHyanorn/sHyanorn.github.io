// The words of version B (D026): their places on the plane, their names and
// their vectors. words/README.md says where they come from.
import graphUrl from './words/graph.bin.gz?url'
import tallUrl from './words/tall.bin?url'
import wideUrl from './words/wide.bin?url'
import wordsUrl from './words/words.bin.gz?url'
import { unpack } from './unpack'

export const DIMENSIONS = 128

/** x and y of each word in turn, as shares of the field's width and height. */
export async function wordPlaces(tall: boolean): Promise<Float32Array> {
  const file = await fetch(tall ? tallUrl : wideUrl)
  const shares = new Uint16Array(await file.arrayBuffer())
  return Float32Array.from(shares, (share) => share / 65535)
}

/** The names, the vectors row by row, and the graph over them. */
export async function wordVectors(): Promise<{
  names: string[]
  rows: Float32Array<ArrayBuffer>
  graph: Uint8Array<ArrayBuffer>
}> {
  const [bytes, graph] = await Promise.all(
    [wordsUrl, graphUrl].map(async (url) => unpack(await fetch(url))),
  )
  const end = bytes.indexOf(0)
  const names = new TextDecoder().decode(bytes.subarray(0, end)).split('\n')
  // The file holds one dimension after another, which packs smaller.
  const columns = new Int8Array(bytes.buffer, end + 1)
  const rows = new Float32Array(columns.length)
  for (let d = 0, from = 0; d < DIMENSIONS; d++)
    for (let row = 0; row < names.length; row++)
      rows[row * DIMENSIONS + d] = columns[from++]
  return { names, rows, graph }
}
