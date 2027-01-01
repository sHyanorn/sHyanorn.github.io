// Every word of the demo, in both languages, and the sentence that says what
// the book answered to an order.
import type { Lang } from '../lib/i18n'
import {
  BUY,
  CANCELED,
  MARKET,
  RESTING,
  SELF_TRADE,
  TRADED,
  type Order,
} from './frame'

/** 10002 as `10,002`, in both languages. */
export const number = (n: number): string =>
  String(n).replace(/\B(?=(\d{3})+$)/g, ',')

/** Milliseconds with three significant digits; the caller has measured them. */
export const precise = (n: number): string =>
  n >= 100 ? String(Math.round(n)) : n.toPrecision(3)

export function ordinal(n: number): string {
  const tens = n % 100
  const end =
    tens > 10 && tens < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return `${n}${end}`
}

const en = {
  simulated: 'Simulated market',
  start: 'Start',
  loading: 'Loading',
  pause: 'Pause',
  step: 'Step',
  over: 'Log full',
  again: 'Start over',
  side: 'Side',
  buy: 'Buy',
  sell: 'Sell',
  quantity: 'Quantity',
  market: 'At market',
  buyers: 'Buyers',
  sellers: 'Sellers',
  size: 'Size',
  trades: 'Trades',
  bought: 'bought',
  sold: 'sold',
  queue: 'Queue at',
  orders: (n: number) => (n === 1 ? '1 order' : `${number(n)} orders`),
  next: 'Trades next',
  you: 'You',
  mine: 'Your orders',
  hint: 'Pick a price to join its queue.',
  cancel: 'Cancel',
  plug: 'Pull the plug',
  plugLine:
    'Throws the book away and replays the log into a new one. The real engine does this after a crash, from its last snapshot on.',
  log: 'The log: every command so far',
  commands: (n: string) => `${n} commands in the log`,
  replayed: (n: string, of: string) => `${n} of ${of} commands replayed`,
  before: 'Book before',
  after: 'Book after',
  gone: 'The book is gone. The log is not.',
  replaying: 'Replaying the log, slowed down to be seen.',
  same: (commands: string, ms: string) =>
    `The same book: ${commands} commands replayed in ${ms} ms.`,
  different: 'The books differ. This is a bug.',
  million: 'Send a million orders',
  sent: (trades: string) =>
    `for 1,000,000 made-up orders and ${trades} trades, in a second book on this machine`,
  seconds: (s: string) => `${s} s`,
  caption: (version: string) =>
    `The matching core of \`${version}\` runs in this tab, its log in memory; the traders are made up. The network, the disk and the accounts of the real engine are not here.`,
}

const zh: typeof en = {
  simulated: '模拟市场',
  start: '开始',
  loading: '加载中',
  pause: '暂停',
  step: '走一步',
  over: '日志已满',
  again: '重新开始',
  side: '方向',
  buy: '买入',
  sell: '卖出',
  quantity: '数量',
  market: '按市价',
  buyers: '买方',
  sellers: '卖方',
  size: '数量',
  trades: '成交',
  bought: '买方主动',
  sold: '卖方主动',
  queue: '价位',
  orders: (n: number) => `${number(n)} 笔订单在排队`,
  next: '最先成交',
  you: '你',
  mine: '你的订单',
  hint: '点一个价格，排进它的队伍。',
  cancel: '撤单',
  plug: '拔掉电源',
  plugLine:
    '扔掉订单簿，把日志重放一遍，重建出来。真实引擎崩溃后也这样恢复，从最近一份快照开始重放。',
  log: '日志：到现在为止的每一条命令',
  commands: (n: string) => `日志里有 ${n} 条命令`,
  replayed: (n: string, of: string) => `已重放 ${of} 条命令中的 ${n} 条`,
  before: '之前的订单簿',
  after: '之后的订单簿',
  gone: '订单簿没了，日志还在。',
  replaying: '正在重放日志，放慢了给你看。',
  same: (commands: string, ms: string) =>
    `同一本订单簿：重放 ${commands} 条命令，用时 ${ms} ms。`,
  different: '两本订单簿不一样，这是个 bug。',
  million: '发一百万笔订单',
  sent: (trades: string) =>
    `这台机器上的另一本订单簿处理 1,000,000 笔虚构订单，成交 ${trades} 次。`,
  seconds: (s: string) => `${s} 秒`,
  caption: (version: string) =>
    `\`${version}\` 的撮合核心就在这个标签页里运行，日志放在内存里，交易者是虚构的。真实引擎的网络、磁盘和账户不在这里。`,
}

export const text: Record<Lang, typeof en> = { en, zh }

/** `Buy 20 at 9,998`, `买入 20，价格 9,998`. */
export function asked(lang: Lang, o: Order): string {
  const t = text[lang]
  const side = o.side === BUY ? t.buy : t.sell
  const qty = number(o.qty)
  if (o.type === MARKET)
    return lang === 'en' ? `${side} ${qty} at market` : `按市价${side} ${qty}`
  return lang === 'en'
    ? `${side} ${qty} at ${number(o.price)}`
    : `${side} ${qty}，价格 ${number(o.price)}`
}

/** What the book's events have said about the order up to now. */
export function answered(lang: Lang, o: Order): string {
  const en = lang === 'en'
  const parts: string[] = []
  const left = number(o.left)
  if (o.done) {
    const [low, high] = [number(o.lowest), number(o.highest)]
    const at =
      low === high ? low : en ? `${low} to ${high}` : `${low} 到 ${high}`
    parts.push(
      en
        ? `traded ${number(o.done)} at ${at}`
        : `成交 ${number(o.done)}，价格 ${at}`,
    )
  } else if (o.state === RESTING) parts.push(en ? 'accepted' : '已接受')
  if (o.state === RESTING) {
    if (o.done) parts.push(en ? `${left} left` : `剩 ${left}`)
    parts.push(en ? `${ordinal(o.place)} in the queue` : `排在第 ${o.place} 位`)
  } else if (o.state === CANCELED) {
    const why =
      o.reason === SELF_TRADE
        ? en
          ? ', as your own order was next'
          : '，因为下一笔是你自己的订单'
        : o.type === MARKET
          ? en
            ? ', as nobody was left'
            : '，因为对面没有订单了'
          : ''
    parts.push(en ? `${left} canceled${why}` : `撤掉 ${left}${why}`)
  } else if (o.state !== TRADED) parts.push(en ? 'rejected' : '被拒绝')
  return parts.join(en ? ', ' : '，')
}
