// The figures of project pages whose repositories publish tables and no
// charts: drawn here from the numbers those tables hold, in the style of the
// ope-checks figures, a light and a dark copy each. Every number is traced in
// docs/project-sources. Run after changing a figure: node scripts/figures.ts,
// with the figure files to draw, such as `retrieval-lab/bge`, or none for all
import sharp from 'sharp'

export const THEMES = {
  light: {
    surface: '#fcfcfb',
    ink: '#0b0b0b',
    secondary: '#52514e',
    muted: '#898781',
    grid: '#e1e0d9',
    blue: '#2a78d6',
    orange: '#eb6834',
    aqua: '#1baf7a',
  },
  dark: {
    surface: '#1a1a19',
    ink: '#f0efec',
    secondary: '#c3c2b7',
    muted: '#898781',
    grid: '#2c2c2a',
    blue: '#3987e5',
    orange: '#d95926',
    aqua: '#199e70',
  },
}
type Theme = (typeof THEMES)['light']
type Color = 'blue' | 'orange' | 'aqua' | 'ink'

/** What a row draws on its line; values are in the units of the scale. */
type Mark =
  | { bar: number; color: Color }
  | { from: number; to: number; color: Color; shift?: number; width?: number }
  | { dot: number; color: Color; ring?: boolean; shift?: number }

interface Row {
  label: string
  /** A header names the rows under it and draws nothing. */
  header?: boolean
  marks?: Mark[]
  /** Words after the rightmost mark. */
  note?: string
}

interface Scale {
  min: number
  max: number
  ticks: number[]
  /** Positions follow log10(1 − value): for cosines close to 1. */
  logOneMinus?: boolean
  format: (tick: number) => string
  label: string
  /** A reference line, and a shaded span, across the rows. */
  line?: number
  band?: [number, number]
}

interface Panel {
  title?: string
  rows: Row[]
  /** A panel's own scale, drawn under it, in place of the figure's. */
  scale?: Scale
  /** Where notes start at the least, on the scale, to keep them off a band. */
  noteAt?: number
}

export interface Figure {
  file: string
  title: string
  legend?: { label: string; color: Color; ring?: boolean }[]
  /** Width of the label column. */
  gutter: number
  scale?: Scale
  panels: Panel[]
  /** Size of the text under the title, and height of a row, in px. */
  font?: number
  row?: number
}

const fixed = (digits: number) => (tick: number) =>
  tick.toFixed(digits).replace('-', '−')

const ms: Scale = {
  min: 0,
  max: 8,
  ticks: [0, 2, 4, 6, 8],
  format: fixed(0),
  label: 'ms, range of three runs',
}

/** Before and after one row of recserve's table: two ranges, set apart. */
const pair = (
  label: string,
  before: [number, number],
  after: [number, number],
  note?: string,
): Row => ({
  label,
  marks: [
    { from: before[0], to: before[1], color: 'orange', shift: -9 },
    { from: after[0], to: after[1], color: 'blue', shift: 9 },
  ],
  note,
})

const BEIR = [
  // nDCG@10: Pyserini BM25 flat and this project, Bleve's own BM25; BGE
  // minus Pyserini's flat condition.
  ['TREC-COVID', 0.5947, 0.3513, -0.0006],
  ['NFCorpus', 0.3218, 0.3122, -0.0003],
  ['FiQA', 0.2361, 0.1906, -0.0003],
  ['ArguAna', 0.397, 0.5448, 0],
  ['SCIDOCS', 0.149, 0.1524, 0],
  ['SciFact', 0.6789, 0.6745, -0.0004],
] as const

const cosine: Scale = {
  min: 0.9,
  max: 0.999995,
  ticks: [0.9, 0.99, 0.999, 0.9999, 0.99999],
  logOneMinus: true,
  format: String,
  label: 'lowest cosine, on a log scale of 1 − cosine',
}

/** One arm's mean test NDCG@10 on leave-one-out, from seqrec-lab's tables. */
const arm = (label: string, value: number, baseline = false): Row => ({
  label,
  marks: [{ bar: value, color: baseline ? 'orange' : 'blue' }],
  note: value.toFixed(4),
})

/** A relative difference from SASRec-CE in %, with its 95% interval. */
const versus = (
  label: string,
  value: number,
  low: number,
  high: number,
): Row => ({
  label,
  marks: [
    { from: low, to: high, color: 'orange' },
    { dot: value, color: 'orange' },
  ],
})

/** The seconds each run took to reach the target, and how many did. */
const times = (label: string, seconds: number[], note: string): Row => ({
  label,
  ...(seconds.length > 0 && {
    marks: seconds.map((s) => ({
      dot: s,
      color: label === 'SASRec-CE' ? ('blue' as const) : ('orange' as const),
    })),
  }),
  note,
})

const percent: Scale = {
  min: -10,
  max: 4,
  ticks: [-10, -8, -6, -4, -2, 0, 2, 4],
  format: (tick) => `${tick > 0 ? '+' : ''}${fixed(0)(tick)}%`,
  label: '',
  line: 0,
  band: [-2, 2],
}

const seconds: Scale = {
  min: 0,
  max: 80,
  ticks: [0, 20, 40, 60, 80],
  format: fixed(0),
  label: '',
}

/** Steam's times run up to about four times as long as the other datasets'. */
const secondsSteam: Scale = {
  min: 0,
  max: 200,
  ticks: [0, 50, 100, 150, 200],
  format: fixed(0),
  label: '',
}

/** Ticks in millions, as "5M". */
const millions = (tick: number) => (tick === 0 ? '0' : `${tick / 1e6}M`)

/** One entry of itch-l3's comparison: the range of its 10 rounds and their
 * median, blue if its levels keep a queue of orders. */
const speed = (
  label: string,
  [min, median, max]: [number, number, number],
  queue: boolean,
): Row => ({
  label,
  marks: [
    { from: min, to: max, color: queue ? 'blue' : 'orange' },
    { dot: median, color: queue ? 'blue' : 'orange' },
  ],
  note: median.toLocaleString('en-US'),
})

/** p50, p99 and p99.9 of one message type in ns, from itch-l3. */
const tail = (label: string, p50: number, p99: number, p999: number): Row => ({
  label,
  marks: [
    { dot: p50, color: 'blue' },
    { dot: p99, color: 'orange' },
    { dot: p999, color: 'aqua' },
  ],
})

/** One symbol's rows in R-b, every one of which agreed with both references. */
const rows = (label: string, count: number): Row => ({
  label,
  marks: [{ bar: count, color: 'blue' }],
  note: count.toLocaleString('en-US'),
})

/** A contrast of bidding-lab with its 95% interval, as its tables print it,
 * and its value and label after the marks. */
const contrast = (
  label: string,
  value: number,
  [low, high]: [number, number],
  note: string,
  color: Color = 'blue',
): Row => ({
  label,
  marks: [
    { from: low, to: high, color },
    { dot: value, color },
  ],
  note,
})

/** Signed percent ticks, as "+5%". */
const signedPercent = (tick: number) =>
  `${tick > 0 ? '+' : ''}${fixed(0)(tick)}%`

/** One model's three pacer contrasts at one `r`: value and 95% interval
 * each, set apart in the row. */
const pacers = (
  label: string,
  contrasts: [value: number, low: number, high: number][],
): Row => ({
  label,
  marks: contrasts.flatMap(([value, low, high], i) => {
    const color = (['orange', 'blue', 'aqua'] as const)[i]!
    const shift = (i - 1) * 32
    return [
      { from: low, to: high, color, shift, width: 8 },
      { dot: value, color, shift },
    ]
  }),
})

/** vecindex's Recall@10 on FiQA: ef, float32 search, int8 codes steering
 * the search with exact rescoring (README.md:9). */
const VECINDEX_FIQA = [
  [40, 0.9265, 0.9259],
  [200, 0.9921, 0.9921],
] as const

/** vecindex's Recall@10 on CI's synthetic set: ef, M 16, M 32
 * (bench-results/ann/ci-recall.tsv). */
const VECINDEX_CI = [
  [10, 0.6235, 0.7625],
  [20, 0.794, 0.9085],
  [40, 0.927, 0.983],
  [80, 0.9845, 0.999],
  [120, 0.9955, 1],
  [200, 0.999, 1],
  [400, 1, 1],
  [600, 1, 1],
  [800, 1, 1],
] as const

/** A symmetric scale of uplift-checks' differences, ticks every `step`. */
const upliftScale = (limit: number, step: number, digits: number): Scale => {
  const ticks: number[] = []
  for (let t = -limit; t <= limit + 1e-12; t += step) ticks.push(+t.toFixed(6))
  return {
    min: -limit,
    max: limit,
    ticks,
    format: fixed(digits),
    label: 'difference in Qini, scikit-uplift',
    line: 0,
  }
}

/** A deep model minus R*, its value at seed 0 and simultaneous interval. */
const deep = (
  label: string,
  value: number,
  low: number,
  high: number,
): Row => ({
  label,
  marks: [
    { from: low, to: high, color: 'blue' },
    { dot: value, color: 'blue' },
  ],
})

/** A published gain over a T-learner, then ours with its interval. */
const published = (
  label: string,
  gain: number,
  ours: number,
  low: number,
  high: number,
  note: string,
): Row[] => [
  {
    label: `${label}, published`,
    marks: [{ dot: gain, color: 'ink', ring: true }],
  },
  {
    label: `${label}, ours`,
    marks: [
      { from: low, to: high, color: 'blue' },
      { dot: ours, color: 'blue' },
    ],
    note,
  },
]

/** One group of published gaps: the share below MDD_L, in %. */
const gaps = (label: string, share: number, note: string): Row => ({
  label,
  marks: [{ bar: share, color: 'blue' }],
  note,
})

export const FIGURES: Figure[] = [
  {
    file: 'bidding-lab/esmm-prod',
    title: 'ESMM against PROD on the test days',
    legend: [{ label: '±3%', color: 'aqua' }],
    gutter: 440,
    font: 40,
    panels: [
      {
        title: 'CTCVR AUC, ESMM − PROD',
        scale: {
          min: -0.003,
          max: 0.003,
          ticks: [-0.002, -0.001, 0, 0.001, 0.002],
          format: fixed(3),
          label: '',
          line: 0,
        },
        rows: [
          contrast(
            'all test rows',
            -0.0006,
            [-0.002, 0.0006],
            '−0.0006, undecided',
          ),
        ],
      },
      {
        title: 'Utility, ESMM over PROD',
        scale: {
          min: -4,
          max: 8,
          ticks: [-4, -2, 0, 2, 4],
          format: signedPercent,
          label: '',
          line: 0,
          band: [-3, 3],
        },
        noteAt: 3,
        rows: [
          contrast(
            'no budget, β = 1000',
            -1.1,
            [-2.2, -0.035],
            '−1.1%, within 3%',
          ),
          contrast('no budget, β = ∞', 0.6, [0.01, 1.24], '+0.60%, within 3%'),
          contrast('r = 0.25, dual', -1.3, [-2.5, -0.1], '−1.3%, within 3%'),
          contrast('r = 0.5, dual', 0.4, [-0.3, 1.1], '+0.4%, within 3%'),
        ],
      },
    ],
  },
  {
    file: 'bidding-lab/over-lr',
    title: 'ESMM and PROD against LR on the test days',
    legend: [
      { label: 'ESMM', color: 'blue' },
      { label: 'PROD', color: 'orange' },
      { label: '±3%', color: 'aqua' },
    ],
    gutter: 460,
    font: 40,
    panels: [
      {
        title: 'CTCVR AUC, network − LR',
        scale: {
          min: 0,
          max: 0.02,
          ticks: [0, 0.005, 0.01, 0.015, 0.02],
          format: fixed(3),
          label: '',
        },
        rows: [
          contrast('ESMM − LR', 0.0096, [0.0068, 0.013], '+0.0096, higher'),
          contrast(
            'PROD − LR',
            0.0102,
            [0.0077, 0.0133],
            '+0.0102, higher',
            'orange',
          ),
        ],
      },
      {
        title: 'Utility, network over LR',
        scale: {
          min: -5,
          max: 33,
          ticks: [-5, 0, 5, 10, 15, 20, 25, 30],
          format: signedPercent,
          label: '',
          line: 0,
          band: [-3, 3],
        },
        noteAt: 3,
        rows: [
          contrast('ESMM, β = 1000', 13.8, [10.2, 18.4], '+13.8%, higher'),
          contrast(
            'PROD, β = 1000',
            15.0,
            [11.5, 19.9],
            '+15.0%, higher',
            'orange',
          ),
          contrast('ESMM, β = ∞', 1.6, [0.7, 2.6], '+1.6%, higher'),
          contrast(
            'PROD, β = ∞',
            1.0,
            [0.2, 1.9],
            '+1.0%, within 3%',
            'orange',
          ),
          contrast('ESMM, r = 0.25, dual', 4.5, [2.8, 6.3], '+4.5%, higher'),
          contrast(
            'PROD, r = 0.25, dual',
            5.9,
            [4.2, 7.8],
            '+5.9%, higher',
            'orange',
          ),
          contrast('ESMM, r = 0.5, dual', 2.1, [1.2, 3.3], '+2.1%, higher'),
          contrast(
            'PROD, r = 0.5, dual',
            1.8,
            [0.8, 2.9],
            '+1.8%, higher',
            'orange',
          ),
        ],
      },
    ],
  },
  {
    file: 'bidding-lab/pacers',
    title: 'Pacers under a daily budget, relative difference in utility',
    legend: [
      { label: 'pid over none', color: 'orange' },
      { label: 'dual over none', color: 'blue' },
      { label: 'dual over pid', color: 'aqua' },
    ],
    gutter: 200,
    font: 40,
    row: 120,
    scale: {
      min: 0,
      max: 70,
      ticks: [0, 10, 20, 30, 40, 50, 60, 70],
      format: signedPercent,
      label: 'value and 95% interval',
    },
    panels: [
      {
        title: 'budget r = 0.25 of logged spend',
        rows: [
          pacers('LR', [
            [38.6, 32.4, 44.6],
            [48.7, 41.2, 55.6],
            [7.3, 5.3, 9.4],
          ]),
          pacers('PROD', [
            [39.8, 33.9, 45.7],
            [51.4, 44.7, 58.0],
            [8.3, 6.4, 10.5],
          ]),
          pacers('ESMM', [
            [42.2, 36.0, 48.1],
            [55.5, 48.7, 61.9],
            [9.4, 7.2, 11.8],
          ]),
        ],
      },
      {
        title: 'budget r = 0.5 of logged spend',
        rows: [
          pacers('LR', [
            [10.4, 7.6, 13.2],
            [13.4, 9.5, 17.0],
            [2.7, 1.2, 4.2],
          ]),
          pacers('PROD', [
            [10.1, 7.5, 12.6],
            [13.2, 10.0, 16.1],
            [2.8, 1.7, 4.1],
          ]),
          pacers('ESMM', [
            [12.0, 9.3, 14.3],
            [17.0, 13.7, 19.9],
            [4.5, 3.2, 6.0],
          ]),
        ],
      },
    ],
  },
  {
    file: 'itch-l3/comparison',
    title: 'Messages per second, 2019-12-30 main file, one container',
    legend: [
      { label: 'a queue of orders in each level', color: 'blue' },
      { label: 'totals per level', color: 'orange' },
    ],
    gutter: 560,
    scale: {
      min: 0,
      max: 20e6,
      ticks: [0, 5e6, 10e6, 15e6, 20e6],
      format: millions,
      label: 'median and range of 10 rounds',
    },
    panels: [
      {
        rows: [
          speed('itch-l3, book mode', [4791895, 4999199, 5177678], true),
          speed('itch-l3, common harness', [4844110, 5065245, 5220485], true),
          speed('groovg/itch-book', [4710548, 5066985, 5327868], true),
          speed('bbalouki/itchcpp', [3035975, 3207694, 3357967], true),
          speed('CppTrader, market manager', [2218030, 2358683, 2446706], true),
          speed(
            'charles-cooper/itch-order-book',
            [13224814, 14504606, 15946403],
            false,
          ),
          { label: 'CppTrader, optimized', note: 'not run' },
          { label: 'CppTrader, aggressive', note: 'not run' },
        ],
      },
    ],
  },
  {
    file: 'itch-l3/latency',
    title: 'Time per message, held-out main file, native build',
    legend: [
      { label: 'p50', color: 'blue' },
      { label: 'p99', color: 'orange' },
      { label: 'p99.9', color: 'aqua' },
    ],
    gutter: 420,
    scale: {
      min: 0,
      max: 2500,
      ticks: [0, 500, 1000, 1500, 2000, 2500],
      format: fixed(0),
      label: 'ns, median of 5 rounds',
    },
    panels: [
      {
        rows: [
          tail('all messages', 163, 564, 1225),
          tail('Add Order', 158, 317, 530),
          tail('Add Order with MPID', 163, 528, 1472),
          tail('Order Executed', 162, 525, 658),
          tail('Executed With Price', 97, 520, 663),
          tail('Order Cancel', 89, 465, 625),
          tail('Order Delete', 171, 547, 707),
          tail('Order Replace', 288, 1143, 2315),
        ],
      },
    ],
  },
  {
    file: 'itch-l3/agreement',
    title: 'Rows compared with martinobdl/ITCH and MeatPy, all agreed',
    gutter: 330,
    scale: {
      min: 0,
      max: 6e6,
      ticks: [0, 2e6, 4e6, 6e6],
      format: millions,
      label: 'rows, one after each order message of the symbol',
    },
    panels: [
      {
        rows: [
          rows('QQQ, rank 1', 4750091),
          rows('SPY, rank 2', 4456521),
          rows('TQQQ, rank 3', 3353716),
          rows('AMD, rank 5', 2367456),
          rows('TVIX, rank 10', 1757417),
          rows('XLY, rank 30', 1230550),
          rows('UWT, rank 100', 601672),
          rows('UGLD, rank 300', 284520),
          rows('MTOR, rank 1000', 86432),
          rows('CAJ, rank 3000', 19990),
        ],
      },
    ],
  },

  {
    file: 'recserve/kind-check',
    title: 'The kind check at 100 requests/s',
    gutter: 560,
    panels: [
      {
        title: 'responses failed or degraded',
        scale: {
          min: 0,
          max: 1500,
          ticks: [0, 500, 1000, 1500],
          format: fixed(0),
          label: '',
        },
        rows: [
          {
            label: 'as deployed',
            marks: [{ bar: 0, color: 'blue' }],
            note: '0 of 15,000',
          },
          {
            label: '30 s between DNS resolutions',
            marks: [{ bar: 815, color: 'orange' }],
            note: '815 of 15,000 degraded',
          },
          {
            label: 'no shutdown delay',
            marks: [{ bar: 56, color: 'orange' }],
            note: '56 failed',
          },
        ],
      },
      {
        title: 'duration of each step as deployed, s',
        scale: {
          min: 0,
          max: 60,
          ticks: [0, 20, 40, 60],
          format: fixed(0),
          label: '',
        },
        rows: [
          {
            label: 'gateways roll',
            marks: [{ from: 9, to: 11, color: 'blue', shift: 0 }],
            note: '9 to 11',
          },
          {
            label: 'replicas roll',
            marks: [{ from: 38, to: 40, color: 'blue', shift: 0 }],
            note: '38 to 40',
          },
          {
            label: 'bundle swap',
            marks: [{ from: 15, to: 17, color: 'blue', shift: 0 }],
            note: '15 to 17',
          },
        ],
      },
    ],
  },
  {
    file: 'recserve/inner-product',
    title: 'Before and after the inner product in AVX2',
    legend: [
      { label: 'before', color: 'orange' },
      { label: 'after', color: 'blue' },
    ],
    gutter: 330,
    scale: ms,
    panels: [
      {
        title: 'p99',
        rows: [
          pair('200 requests/s', [5.14, 5.32], [3.93, 4.39]),
          pair('400 requests/s', [6.9, 7.79], [4.27, 4.64]),
        ],
      },
      {
        title: "replicas' CPU per request",
        rows: [
          pair('200 requests/s', [1.94, 1.98], [1.23, 1.29]),
          pair('400 requests/s', [1.8, 1.87], [1.1, 1.16]),
        ],
      },
      {
        title: "gateway's CPU per request",
        rows: [
          pair('200 requests/s', [1.52, 1.57], [1.46, 1.52]),
          pair('400 requests/s', [1.29, 1.33], [1.26, 1.32], 'not resolved'),
        ],
      },
    ],
  },
  {
    file: 'recserve/ranker',
    title: 'Ranker on 680 held-out users, before MMR',
    gutter: 330,
    panels: [
      {
        title: 'recall@10',
        scale: {
          min: 0,
          max: 0.1,
          ticks: [0, 0.025, 0.05, 0.075, 0.1],
          format: fixed(3),
          label: '',
        },
        rows: [
          {
            label: 'ranker',
            marks: [{ bar: 0.091, color: 'blue' }],
            note: '0.091',
          },
          {
            label: 'retrieval order',
            marks: [{ bar: 0.026, color: 'orange' }],
            note: '0.026',
          },
        ],
      },
      {
        title: 'mean per-user AUC',
        scale: {
          min: 0,
          max: 1,
          ticks: [0, 0.25, 0.5, 0.75, 1],
          format: fixed(2),
          label: '',
          line: 0.5,
        },
        rows: [
          {
            label: 'ranker',
            marks: [{ bar: 0.726, color: 'blue' }],
            note: '0.726',
          },
          {
            label: 'retrieval order',
            marks: [{ bar: 0.388, color: 'orange' }],
            note: '0.388',
          },
        ],
      },
    ],
  },
  {
    file: 'retrieval-lab/bm25',
    title: 'BM25, nDCG@10 on six BEIR test sets',
    legend: [
      { label: 'Pyserini, published', color: 'ink', ring: true },
      { label: 'this project', color: 'blue' },
      { label: "Bleve's own BM25", color: 'orange' },
    ],
    gutter: 300,
    scale: {
      min: 0,
      max: 0.8,
      ticks: [0, 0.2, 0.4, 0.6, 0.8],
      format: fixed(1),
      label: 'nDCG@10',
    },
    panels: [
      {
        rows: BEIR.map(([label, anchor, bleve]) => ({
          label,
          marks: [
            { from: anchor, to: bleve, color: 'orange' },
            { dot: bleve, color: 'orange' },
            { dot: anchor, color: 'ink', ring: true },
            { dot: anchor, color: 'blue' },
          ],
        })),
      },
    ],
  },
  {
    file: 'retrieval-lab/bge',
    title: "BGE-base-en-v1.5, nDCG@10 minus Pyserini's flat condition",
    legend: [{ label: 'tolerance ±0.005', color: 'aqua' }],
    gutter: 300,
    scale: {
      min: -0.006,
      max: 0.006,
      ticks: [-0.005, -0.0025, 0, 0.0025, 0.005],
      format: fixed(4),
      label: 'difference in nDCG@10',
      line: 0,
      band: [-0.005, 0.005],
    },
    panels: [
      {
        rows: BEIR.map(([label, , , delta]) => ({
          label,
          marks: [{ dot: delta, color: 'blue' }],
        })),
      },
    ],
  },
  {
    file: 'retrieval-lab/vectors',
    title: "Lowest cosine to Pyserini's document vector",
    gutter: 760,
    scale: cosine,
    panels: [
      {
        title: 'first 160 SciFact documents',
        rows: [
          {
            label: 'text alone, 512 tokens',
            marks: [{ dot: 0.939, color: 'orange' }],
            note: '0.939',
          },
          {
            label: 'title and text, 256 tokens',
            marks: [{ dot: 0.96, color: 'orange' }],
            note: '0.960',
          },
        ],
      },
      {
        title: 'all of SciFact and ArguAna',
        rows: [
          {
            label: 'title and text, 512 tokens',
            marks: [{ dot: 0.9936, color: 'orange' }],
            note: '0.9936',
          },
          {
            label: 'the same, format characters removed',
            marks: [{ dot: 0.999978, color: 'blue' }],
            note: '0.999978',
          },
        ],
      },
    ],
  },
  {
    file: 'seqrec-lab/arms',
    title: 'Test NDCG@10, leave-one-out, mean over seeds',
    gutter: 300,
    panels: [
      {
        title: 'MovieLens-1M',
        scale: {
          min: 0,
          max: 0.22,
          ticks: [0, 0.05, 0.1, 0.15, 0.2],
          format: fixed(2),
          label: '',
        },
        rows: [
          arm('SASRec-CE', 0.1913),
          arm('SASRec-SS', 0.1834),
          arm('gSASRec', 0.1836),
          arm('BERT4Rec', 0.1611),
          arm('SASRec-BCE', 0.1425),
          arm('Transition', 0.1259, true),
          arm('MostPop', 0.018, true),
        ],
      },
      {
        title: 'Video_Games',
        scale: {
          min: 0,
          max: 0.07,
          ticks: [0, 0.02, 0.04, 0.06],
          format: fixed(2),
          label: '',
        },
        rows: [
          arm('SASRec-CE', 0.0615),
          arm('SASRec-SS', 0.0585),
          arm('gSASRec', 0.0566),
          arm('BERT4Rec', 0.0501),
          arm('SASRec-BCE', 0.044),
          arm('Transition', 0.0405, true),
          arm('MostPop', 0.0126, true),
        ],
      },
      {
        title: 'Steam',
        scale: {
          min: 0,
          max: 0.08,
          ticks: [0, 0.02, 0.04, 0.06, 0.08],
          format: fixed(2),
          label: '',
        },
        rows: [
          arm('SASRec-CE', 0.0739),
          arm('SASRec-SS', 0.0726),
          arm('gSASRec', 0.073),
          arm('BERT4Rec', 0.0718),
          arm('SASRec-BCE', 0.0585),
          arm('Transition', 0.0422, true),
          arm('MostPop', 0.0265, true),
        ],
      },
    ],
  },
  {
    file: 'seqrec-lab/objectives',
    title: 'Against full cross-entropy, relative difference in test NDCG@10',
    legend: [{ label: '±2%', color: 'aqua' }],
    gutter: 330,
    scale: percent,
    panels: [
      {
        title: 'MovieLens-1M',
        rows: [
          versus('sampled softmax', -4.1, -5.2, -3.1),
          versus('gBCE', -4.1, -5.0, -3.1),
        ],
      },
      {
        title: 'Video_Games',
        rows: [
          versus('sampled softmax', -4.8, -5.7, -4.0),
          versus('gBCE', -8.0, -8.4, -7.5),
        ],
      },
      {
        title: 'Steam',
        rows: [
          versus('sampled softmax', -1.8, -2.5, -1.2),
          versus('gBCE', -1.3, -2.0, -0.7),
        ],
      },
    ],
  },
  {
    file: 'seqrec-lab/time',
    title: 'Seconds of training to the target quality, seeds 1 to 5',
    gutter: 300,
    panels: [
      {
        title: 'MovieLens-1M',
        scale: seconds,
        rows: [
          times('SASRec-CE', [30.9, 34.0, 34.5, 36.6, 38.2], '5 of 5'),
          times('SASRec-SS', [], '0 of 5 reach it'),
          times('gSASRec', [63.5], '1 of 5'),
          times('SASRec-BCE', [], '0 of 5 reach it'),
        ],
      },
      {
        title: 'Video_Games',
        scale: seconds,
        rows: [
          times('SASRec-CE', [26.9, 27.7, 29.7, 30.9, 31.8], '5 of 5'),
          times('SASRec-SS', [25.5, 28.0, 33.9, 36.7], '4 of 5'),
          times('gSASRec', [], '0 of 5 reach it'),
          times('SASRec-BCE', [], '0 of 5 reach it'),
        ],
      },
      {
        title: 'Steam',
        scale: secondsSteam,
        rows: [
          times('SASRec-CE', [54.6, 56.6, 56.8, 58.2, 66.2], '5 of 5'),
          times('SASRec-SS', [124.0, 125.2, 127.3, 129.0, 130.7], '5 of 5'),
          times('gSASRec', [164.8, 167.6, 168.1, 173.4, 174.5], '5 of 5'),
          times('SASRec-BCE', [], '0 of 5 reach it'),
        ],
      },
    ],
  },
  {
    file: 'vecindex/fiqa',
    title: 'FiQA, Recall@10 against exact search',
    gutter: 200,
    scale: {
      min: 0.9,
      // Room right of 1 for the values.
      max: 1.06,
      ticks: [0.9, 0.92, 0.94, 0.96, 0.98, 1],
      format: fixed(2),
      label: 'Recall@10, vecindex v0.3.0, one graph',
    },
    panels: (
      [
        ['float32 search', 'blue', 1],
        ['int8 codes steer the search, exact rescoring', 'orange', 2],
      ] as const
    ).map(([title, color, column]) => ({
      title,
      rows: VECINDEX_FIQA.map((row) => ({
        label: `ef ${row[0]}`,
        marks: [{ dot: row[column], color }],
        note: row[column].toFixed(4),
      })),
    })),
  },
  {
    file: 'vecindex/ci-recall',
    title: 'Synthetic set of CI, Recall@10 against ef',
    legend: [
      { label: 'M 16', color: 'blue' },
      { label: 'M 32', color: 'orange' },
    ],
    gutter: 200,
    scale: {
      min: 0.6,
      max: 1,
      ticks: [0.6, 0.7, 0.8, 0.9, 1],
      format: fixed(1),
      label: 'Recall@10, efConstruction 500, seed 1',
    },
    panels: [
      {
        rows: VECINDEX_CI.map(([ef, m16, m32]) => ({
          label: `ef ${ef}`,
          marks: [
            { dot: m16, color: 'blue', shift: -12 },
            { dot: m32, color: 'orange', shift: 12 },
          ],
        })),
      },
    ],
  },
  {
    file: 'vecindex/example',
    title: 'README example: search for (1, 0), k 2, ef 100, node 0 skipped',
    legend: [
      { label: 'returned', color: 'blue' },
      { label: 'skipped', color: 'orange', ring: true },
      { label: 'not returned', color: 'ink', ring: true },
    ],
    gutter: 400,
    font: 40,
    row: 120,
    scale: {
      min: -1,
      max: 1.6,
      ticks: [-1, -0.5, 0, 0.5, 1],
      format: fixed(1),
      label: 'inner product with the query',
      line: 0,
    },
    panels: [
      {
        rows: [
          {
            label: 'node 0, (1, 0)',
            marks: [{ dot: 1, color: 'orange', ring: true }],
            note: 'skipped',
          },
          {
            label: 'node 1, (0.8, 0.6)',
            marks: [{ dot: 0.8, color: 'blue' }],
            note: 'first hit, 0.8',
          },
          {
            label: 'node 2, (0, 1)',
            marks: [{ dot: 0, color: 'blue' }],
            note: 'second hit, 0.0',
          },
          {
            label: 'node 3, (−1, 0)',
            marks: [{ dot: -1, color: 'ink', ring: true }],
            note: 'not returned',
          },
        ],
      },
    ],
  },
  {
    file: 'uplift-checks/deep',
    title: 'Deep model minus the best non-deep one, as implemented here',
    legend: [
      { label: 'value at seed 0, simultaneous 95% interval', color: 'blue' },
    ],
    gutter: 260,
    panels: [
      {
        title: 'Criteo (visit), against the X-learner',
        scale: upliftScale(0.015, 0.005, 3),
        rows: [
          deep('TARNet', -0.00614, -0.0109, -0.00143),
          deep('DESCN', 0.00555, -0.000286, 0.0114),
          deep('EFIN', -0.00404, -0.00831, 0.000227),
        ],
      },
      {
        title: 'Lazada, against the DR-learner',
        scale: upliftScale(0.03, 0.01, 2),
        rows: [
          deep('TARNet', 0.00557, -0.0107, 0.0219),
          deep('DESCN', 0.0033, -0.0139, 0.0205),
          deep('EFIN', 0.000442, -0.0156, 0.0164),
        ],
      },
      {
        title: 'Hillstrom, against the DR-learner',
        scale: upliftScale(0.06, 0.02, 2),
        rows: [
          deep('TARNet', 0.0145, -0.0127, 0.0418),
          deep('DESCN', -0.00117, -0.0296, 0.0273),
          deep('EFIN', 0.0208, -0.00736, 0.0489),
        ],
      },
    ],
  },
  {
    file: 'uplift-checks/published',
    title: 'Gain in Qini over a T-learner: published and ours',
    legend: [
      { label: 'published, Liu et al. 2024', color: 'ink', ring: true },
      { label: 'ours, seed 0 and 95% interval', color: 'blue' },
    ],
    gutter: 460,
    // Rows closer than the default, so that the first screen keeps the figure.
    row: 64,
    scale: {
      min: -0.01,
      max: 0.06,
      ticks: [-0.01, 0, 0.01, 0.02, 0.03],
      format: fixed(2),
      label: 'model minus T-learner, Qini as scikit-uplift computes it',
      line: 0,
    },
    panels: [
      {
        rows: [
          ...published(
            'Criteo, EFIN',
            0.0167,
            0.00284,
            -0.00341,
            0.00909,
            'contradicted',
          ),
          ...published(
            'Criteo, TARNet',
            0.001,
            0.000738,
            -0.00579,
            0.00726,
            'not tested at this size',
          ),
          ...published(
            'Lazada, DESCN',
            0.0021,
            0.0108,
            -0.00868,
            0.0302,
            'not tested at this size',
          ),
        ],
      },
    ],
  },
  {
    file: 'uplift-checks/gaps',
    title: 'Published gaps below the detectable difference',
    gutter: 620,
    font: 40,
    row: 150,
    scale: {
      min: 0,
      max: 115,
      ticks: [0, 25, 50, 75, 100],
      format: fixed(0),
      label: 'share of gaps below the detectable difference, %',
      line: 50,
    },
    panels: [
      {
        // Notes right of the rule's line, so that none crosses it.
        noteAt: 52,
        rows: [
          gaps('Liu et al. 2024, Criteo', 32.1, '25 of 78'),
          gaps('Liu et al. 2023', 0, '0 of 11'),
          gaps('Singh 2026', 66.7, '2 of 3'),
          gaps('Liu et al. 2024, Lazada', 100, '78 of 78'),
          gaps('Zhong et al. 2022', 85.7, '6 of 7'),
        ],
      },
    ],
  },
]

const WIDTH = 1800
const MARGIN = 20
const ROW = 80
const FONT = 34

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A figure as SVG, 1800 px wide and as tall as its rows need. */
export function svg(figure: Figure, theme: Theme): string {
  const left = figure.gutter + 60
  const right = WIDTH - 60
  const font = figure.font ?? FONT
  const rowHeight = figure.row ?? ROW
  // Puts a label's middle on its row's line.
  const baseline = Math.round(font * 0.35)
  const out: string[] = []
  const text = (
    x: number,
    y: number,
    value: string,
    fill: string,
    extra = '',
    size = font,
  ) =>
    out.push(
      `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" ${extra}>${escape(value)}</text>`,
    )

  let y = 62
  text(MARGIN, y, figure.title, theme.ink, '', 38)
  if (figure.legend) {
    y += 62
    let x = left
    for (const { label, color, ring } of figure.legend) {
      out.push(
        ring
          ? `<circle cx="${x + 12}" cy="${y - 12}" r="15" fill="none" stroke="${theme[color]}" stroke-width="3"/>`
          : `<circle cx="${x + 12}" cy="${y - 12}" r="11" fill="${theme[color]}"/>`,
      )
      text(x + 38, y, label, theme.secondary)
      x += 38 + label.length * Math.round(font * 0.56) + 70
    }
  }
  y += 34

  for (const panel of figure.panels) {
    const scale = panel.scale ?? figure.scale!
    const at = (value: number) => {
      const t = (v: number) => (scale.logOneMinus ? -Math.log10(1 - v) : v)
      const share = (t(value) - t(scale.min)) / (t(scale.max) - t(scale.min))
      return left + share * (right - left)
    }
    if (panel.title) {
      y += 46
      text(left, y, panel.title, theme.secondary)
      y += 18
    }
    const top = y
    const bottom = top + panel.rows.length * rowHeight
    if (scale.band)
      out.push(
        `<rect x="${at(scale.band[0])}" y="${top}" width="${at(scale.band[1]) - at(scale.band[0])}" height="${bottom - top}" fill="${theme.aqua}" opacity="0.14"/>`,
      )
    for (const tick of scale.ticks)
      out.push(
        `<line x1="${at(tick)}" x2="${at(tick)}" y1="${top}" y2="${bottom}" stroke="${theme.grid}" stroke-width="3"/>`,
      )
    if (scale.line !== undefined)
      out.push(
        `<line x1="${at(scale.line)}" x2="${at(scale.line)}" y1="${top}" y2="${bottom}" stroke="${theme.muted}" stroke-width="4"/>`,
      )

    for (const [i, row] of panel.rows.entries()) {
      const mid = top + i * rowHeight + rowHeight / 2
      text(
        figure.gutter,
        mid + baseline,
        row.label,
        row.header ? theme.ink : theme.secondary,
        `text-anchor="end"${row.header ? ' font-weight="bold"' : ''}`,
      )
      // A row with nothing drawn says so from the reference line.
      let end = row.marks ? left : at(scale.line ?? scale.min)
      for (const mark of row.marks ?? []) {
        const color = theme[mark.color]
        if ('bar' in mark) {
          const x = at(mark.bar)
          out.push(
            `<rect x="${left}" y="${mid - 18}" width="${Math.max(x - left, 4)}" height="36" fill="${color}"/>`,
          )
          end = Math.max(end, x, left + 4)
        } else if ('from' in mark) {
          const [a, b] = [at(mark.from), at(mark.to)]
          const line = mid + (mark.shift ?? 0)
          const width = mark.width ?? (mark.shift === undefined ? 6 : 14)
          out.push(
            `<line x1="${a}" x2="${b}" y1="${line}" y2="${line}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`,
          )
          end = Math.max(end, a + width / 2, b + width / 2)
        } else {
          const x = at(mark.dot)
          const cy = mid + (mark.shift ?? 0)
          out.push(
            mark.ring
              ? `<circle cx="${x}" cy="${cy}" r="19" fill="${theme.surface}" stroke="${color}" stroke-width="3"/>`
              : `<circle cx="${x}" cy="${cy}" r="12" fill="${color}" stroke="${theme.surface}" stroke-width="3"/>`,
          )
          end = Math.max(end, x + (mark.ring ? 19 : 12))
        }
      }
      if (panel.noteAt !== undefined) end = Math.max(end, at(panel.noteAt))
      if (row.note) text(end + 20, mid + baseline, row.note, theme.secondary)
    }

    y = bottom
    const last = panel === figure.panels.at(-1)
    if (panel.scale || last) {
      y += 50
      for (const tick of scale.ticks)
        text(
          at(tick),
          y,
          scale.format(tick),
          theme.secondary,
          'text-anchor="middle"',
        )
      if (scale.label) {
        y += 56
        text(
          (left + right) / 2,
          y,
          scale.label,
          theme.secondary,
          'text-anchor="middle"',
        )
      }
    }
    y += 16
  }

  const height = Math.ceil(y + 24)
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" font-family="DejaVu Sans">`,
    `<rect width="${WIDTH}" height="${height}" fill="${theme.surface}"/>`,
    ...out,
    '</svg>',
  ].join('\n')
}

/** Every string a figure shows, for a reader of the page's sources. */
export function words(figure: Figure): string[] {
  const scales = [figure.scale, ...figure.panels.map((p) => p.scale)]
  return [
    figure.title,
    ...(figure.legend ?? []).map((l) => l.label),
    ...figure.panels.flatMap((p) => [
      p.title,
      ...p.rows.flatMap((r) => [r.label, r.note]),
    ]),
    ...scales.map((s) => s?.label),
  ].filter((word): word is string => Boolean(word))
}

// Arguments, if any, keep the figures whose file starts with one of them.
const only = process.argv.slice(2)
if (import.meta.main)
  for (const figure of FIGURES.filter(
    (f) =>
      only.length === 0 || only.some((prefix) => f.file.startsWith(prefix)),
  ))
    for (const [mode, theme] of Object.entries(THEMES)) {
      const file = `src/content/projects/${figure.file}-${mode}.png`
      await sharp(Buffer.from(svg(figure, theme)))
        .png({ compressionLevel: 9, palette: true })
        .toFile(file)
      console.log(file)
    }
