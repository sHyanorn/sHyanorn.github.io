// What the page and the worker agree on (D025).

export interface Start {
  /** The loader of Go's toolchain, and the program it runs. */
  loader: string
  program: string
  points: Float32Array<ArrayBuffer>
  m: number
  efConstruction: number
  ef: number
}

/** The worker's word that the program has arrived and it now builds the graph. */
export const BUILDING = 'building'

export const NEAREST = 10
/** The times of the search and of comparing every point, and the count of points missed. */
export const HEAD = 3
