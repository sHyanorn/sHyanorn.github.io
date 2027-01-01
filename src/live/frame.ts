// What the page draws, as wasm/book/market.go writes it: 32-bit integers, a
// header and five lists. The build reads the opening frame with it, and the
// page every frame after.
export const BUY = 1
export const SELL = 2
export const MARKET = 2
/** Prices on each side of the page's book. */
export const SHOWN = 10

export const RESTING = 1
export const TRADED = 2
export const CANCELED = 3
/** book.ReasonSelfTrade */
export const SELF_TRADE = 16

export interface Level {
  side: number
  price: number
  qty: number
  orders: number
}

export interface Resting {
  id: number
  price: number
  qty: number
  own: boolean
}

export interface Trade {
  seq: number
  price: number
  qty: number
  /** The side that came second and took the other's price. */
  taker: number
  own: boolean
}

/** One of the visitor's orders. */
export interface Order {
  id: number
  side: number
  type: number
  price: number
  qty: number
  done: number
  /** Resting, or what was canceled. */
  left: number
  state: number
  reason: number
  lowest: number
  highest: number
  /** In its price's queue, from 1, and the quantity in front; 0 when it does not rest. */
  place: number
  ahead: number
}

export interface Frame {
  /** The highest price of the buyers' rows; the sellers' start one above. */
  centre: number
  orders: number
  qty: number
  /** Commands in the log so far. */
  commands: number
  hash: string
  levels: Level[]
  resting: Resting[]
  /** Oldest first. */
  trades: Trade[]
  /** Oldest first. */
  mine: Order[]
  /** The commands the page had not seen: twice the quantity, plus 1 for the visitor's. */
  log: ArrayLike<number>
}

const HEADER = 12

const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0')

export function readFrame(data: number[] | Int32Array): Frame {
  const [, centre, orders, qty, commands, ...rest] = data.slice(0, HEADER)
  const [levels, resting, trades, mine, log, high, low] = rest
  let at = HEADER
  const list = <T>(n: number, width: number, read: (v: number[]) => T) =>
    Array.from({ length: n }, () => {
      const item = read([...data.slice(at, at + width)])
      at += width
      return item
    })
  return {
    centre,
    orders,
    qty,
    commands,
    hash: hex(high) + hex(low),
    levels: list(levels, 4, ([side, price, qty, orders]) => ({
      side,
      price,
      qty,
      orders,
    })),
    resting: list(resting, 4, ([id, price, qty, own]) => ({
      id,
      price,
      qty,
      own: own === 1,
    })),
    trades: list(trades, 5, ([seq, price, qty, taker, own]) => ({
      seq,
      price,
      qty,
      taker,
      own: own === 1,
    })),
    mine: list(mine, 13, (v) => ({
      id: v[0],
      side: v[1],
      type: v[2],
      price: v[3],
      qty: v[4],
      done: v[5],
      left: v[6],
      state: v[7],
      reason: v[8],
      lowest: v[9],
      highest: v[10],
      place: v[11],
      ahead: v[12],
    })),
    log: data.slice(at, at + log),
  }
}

/** The prices of one side's rows, best first. */
export function rowPrices(side: number, centre: number): number[] {
  return Array.from({ length: SHOWN }, (_, i) =>
    side === BUY ? centre - i : centre + 1 + i,
  )
}
