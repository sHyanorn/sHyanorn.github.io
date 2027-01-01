# sHyanorn.github.io

[![CI](https://github.com/sHyanorn/sHyanorn.github.io/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sHyanorn/sHyanorn.github.io/actions/workflows/ci.yml?query=branch%3Amain)

Personal website of Aaron Yang, live at [shyanorn.github.io](https://shyanorn.github.io/). Built with Astro and TypeScript, with a live vector search on its first screen, drawn in hand-written WebGL2 and GLSL, in English and in Chinese. On the live site at `9153753` on 2027-01-01, Lighthouse scored each of its 66 pages 100 in all four categories on the desktop preset. On the mobile preset each page has 100 for accessibility, best practices and SEO, and the lowest median for performance is 83. It needs Chrome and Edge 123, Firefox 120 or Safari 17.5 or later, with no fallback below them.

## Results

### Lighthouse

The live site at `9153753` on 2027-01-01, every page in the site map, with CI's settings ([D019](docs/DECISIONS.md)): the mobile preset three times per page, the median run kept as Lighthouse CI picks it, and the desktop preset once. Each cell is performance / accessibility / best practices / SEO. Mobile performance on the Chinese pages is the median of seven runs. The 396 runs took 17:34 to 18:59 UTC, one at a time, with Lighthouse 13.6.0 from Lighthouse CI 0.16.0 in headless Chromium 159, on a Linux cloud machine with 4 cores of an Intel Xeon at 2.80 GHz and nothing else running. The scores are in [docs/lighthouse/2027-01-01-9153753.jsonl](docs/lighthouse/2027-01-01-9153753.jsonl).

| Page | Mobile | Desktop |
| --- | --- | --- |
| `/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/` | 86 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/about/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/about/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/closer-to-the-on-policy-value/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/closer-to-the-on-policy-value/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/cryptography-held/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/cryptography-held/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/esmm-bids-within-3-percent/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/esmm-bids-within-3-percent/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/hnsw-what-is-held-fixed/` | 90 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/hnsw-what-is-held-fixed/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/locking-ends-a-process/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/locking-ends-a-process/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/low-pbo-easy-question/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/low-pbo-easy-question/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/open-bandit-rescoring/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/open-bandit-rescoring/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/open-bandit-shortfall/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/open-bandit-shortfall/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/order-book-cpu/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/order-book-cpu/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/per-query-release-check/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/per-query-release-check/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/push-volume-logging-designs/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/push-volume-logging-designs/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/recency-penalty-not-detected/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/recency-penalty-not-detected/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/same-ranker-trained-twice/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/same-ranker-trained-twice/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/small-group-called-worse/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/small-group-called-worse/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/training-objectives/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/training-objectives/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/uplift-model-differences/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/uplift-model-differences/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/articles/where-the-frozen-bundle-scored-zero/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/articles/where-the-frozen-bundle-scored-zero/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/backtest-lab/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/backtest-lab/` | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/bidding-lab/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/bidding-lab/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/itch-l3/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/itch-l3/` | 97 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/local-ledger/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/local-ledger/` | 84 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/matching-engine/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/matching-engine/` | 83 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/ope-checks/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/ope-checks/` | 95 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/push-lab/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/push-lab/` | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/recserve/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/recserve/` | 97 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/retrieval-lab/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/retrieval-lab/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/seqrec-lab/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/seqrec-lab/` | 97 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/uplift-checks/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/uplift-checks/` | 93 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/vault-share/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/vault-share/` | 93 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/projects/vecindex/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/zh/projects/vecindex/` | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Six pages are below 95 on mobile, five of them Chinese. In every mobile run below 95, total blocking time costs the most points, and in 42 of those 45 runs style and layout are the largest part of the main thread's work. The measuring machine has none of the Chinese fonts the site names, so the browser has to find another one, and laying out Chinese text took more than twice as long there as with the machine's own Chinese font named first ([D019](docs/DECISIONS.md)). The English page, `/articles/hnsw-what-is-held-fixed/`, scored 100 in a round earlier that day; the machine's speed varies from run to run.

### Screenshots

At 1440×900 ([D019](docs/DECISIONS.md)).

| Light | Dark |
| --- | --- |
| ![Home page, light theme](docs/screenshots/home-light.png) | ![Home page, dark theme](docs/screenshots/home-dark.png) |
| ![ope-checks project page, light theme](docs/screenshots/ope-checks-light.png) | ![ope-checks project page, dark theme](docs/screenshots/ope-checks-dark.png) |

## How it works

- Home: a headline and a one-sentence introduction over a field of 20,000 points that [vecindex](https://github.com/sHyanorn/vecindex), compiled to WebAssembly, searches in the visitor's tab and WebGL2 draws ([D025](docs/DECISIONS.md)), one number for each of the three areas of the work ([D027](docs/DECISIONS.md)), then the projects as picture cards and the earlier projects as text entries ([D015](docs/DECISIONS.md), [D017](docs/DECISIONS.md), [D020](docs/DECISIONS.md), [D022](docs/DECISIONS.md)).
- `/projects/<slug>/`: one page per project, from `src/content/projects/<slug>.json` ([D012](docs/DECISIONS.md), [D013](docs/DECISIONS.md)). Each project's numbers are traced to its repository in `docs/project-sources/<slug>.md`.
- On matching-engine's page, its matching core itself, compiled from Go to WebAssembly in `wasm/book/` and run in a worker: a visitor trades with made-up traders, pulls the plug and watches the log rebuild the same book ([D028](docs/DECISIONS.md) to [D030](docs/DECISIONS.md)). Its film stands there where the core cannot run.
- `/articles/` and `/articles/<slug>/`: articles about the projects, in MDX, each labelled a note or a paper, and the full-text feed at `/rss.xml` ([D005](docs/DECISIONS.md), [D016](docs/DECISIONS.md), [D022](docs/DECISIONS.md)).
- `/about/`: the three areas with what each project built and measured, the earlier projects, and the tools, from `src/content/site/about.json` ([D017](docs/DECISIONS.md)). Each statement is traced in `docs/project-sources/about.md`.

Every page but the 404 page also exists in Chinese under `/zh/` ([D011](docs/DECISIONS.md)). The layout widths are in [docs/SPEC.md](docs/SPEC.md#3-technical-approach) and [D020](docs/DECISIONS.md).

## Run it

Requires Node.js 22.23.4 or later, and Go 1.27.5 for the programs in the browser.

```bash
npm install
npm run wasm                           # Go to WebAssembly, in public/wasm/; the build needs it
npm run dev                            # http://localhost:4321
npm run build && npm run preview
npm test                               # unit tests
npm run wasm:check                     # go vet and go test in every module under wasm/
npm run lint && npm run typecheck && npm run format:check
npm run budget                         # JS each page loads, gzipped; limit 150 kB, and 850 kB a program
npm run e2e                            # axe, overflow, links and keyboard, on the built site
npm run screenshots && npm run audit   # screenshots, then the overflow and axe table
node scripts/copy-export.ts <project>…  # a project's text, one file per language, in artifacts/
node scripts/site-image.ts             # after a build: the site's share images, when the home introduction changes
```

`SITE_URL` and `BASE_PATH` set the origin and base path ([D007](docs/DECISIONS.md)); local builds serve from the root. The Deploy workflow runs by hand ([D009](docs/DECISIONS.md)), and `node scripts/check-live.mjs <site URL>` then checks the live site. [docs/SPEC.md](docs/SPEC.md#3-technical-approach) has the screenshot options, the base-path check and what the live check covers.

## Limits

- Browsers: Chrome and Edge 123, Firefox 120 and Safari 17.5, desktop and iOS, or later, set by `light-dark()`, which like `color-mix()`, `svh`, `lh` and AVIF images has no fallback.
- Without scroll-driven animations (Chrome before 115, Firefox before 159, Safari before 26) the first screen fades in on load and blocks further down show at once ([D014](docs/DECISIONS.md)).
- Single Lighthouse runs of one page differ widely in mobile performance: on 2027-01-01 the seven runs of the Chinese home page ranged from 77 to 100, and those of the Chinese matching-engine page from 71 to 94 ([D019](docs/DECISIONS.md)).

## Licence

MIT for code. Written content and images are all rights reserved.
