# Sources: matching-engine

Content: `src/content/projects/matching-engine.json`.

Paths are in github.com/sHyanorn/matching-engine at commit d13e727, except in the rows marked 7de38f0, which are at commit 7de38f01f92154e861bc62858c6a6eac1e6bf7b6, those marked 3ab6a5c, at commit 3ab6a5cd9356d1f9798b7974697e623dab79b18d, those marked 171d3ab, at commit 171d3abeb22c2378ae5bf4e18183f87cd92e4645, those marked fdfc009, at commit fdfc0095174608d0d0705246b3bcac30c78f4e14, those marked a158fd3, at commit a158fd3fd93886c50724d3e7ad8c847d32259b24, those marked f0b6a6c, at commit f0b6a6c77e019ae548f7f445e4e12f15eaa844cc, and those marked 305f0d2, at commit 305f0d2d300e231c496c812e30d82871741b998f (0.4.0).

The Chinese text writes rates and counts in 万 (10k = 1 万, 1M = 100 万); every such figure is one of the numbers below.

| Number | Source |
|---|---|
| Demo at 2,000 requests per second | README.md:5 |
| Summary: for a small exchange, a simulator or a course; nothing answered is lost when the engine crashes, a power cut can cost the last 10 ms or more; 25,000 requests a second for one symbol | 305f0d2: README.md:5, 7, 9, 84 |
| 0 answered orders, cancels or trades lost when the engine is killed | 305f0d2: README.md:7, 82; cmd/engine/kill_test.go:155-164 (`TestKillUnderLoad`) |
| 25,000 requests/s, the highest rate at which the median p99 of five runs is under 5 ms | 305f0d2: README.md:9, 99; docs/BENCHMARKS.md:26, 34, 41 |
| 13.2M to 18.4M commands/s in the matching core alone on one symbol, version 0.3.0 | 305f0d2: README.md:102; docs/BENCHMARKS.md:79-84 |
| p99 1.6 ms at 10,000 requests/s, order to trade push, median of ten runs | 305f0d2: README.md:98; docs/BENCHMARKS.md:15, 19 |
| 124 MiB with 1,000,000 resting orders | 305f0d2: README.md:103; docs/BENCHMARKS.md:88 (123.7 MiB) |
| Note: the machines, four vCPUs each for the engine and the load generator, the core the same in 0.4.0, 0.3.0 under 5 ms up to 50,000 requests/s on the EPYC 9655 | 305f0d2: docs/BENCHMARKS.md:3, 7, 13, 41 |
| Targets: more than 1 million operations per second; p99 under 5 ms at 50,000 orders per second; memory with 1 million resting orders | docs/SPEC.md:139-141 |
| Core target held 13 times over | 305f0d2: docs/BENCHMARKS.md:86 |
| 50,000 orders/s is 71,429 requests/s, and three of the five runs there are invalid | 305f0d2: docs/BENCHMARKS.md:5, 39, 42 |
| The image and the Go package of the matching core | 305f0d2: README.md:19, 120 |
| What it does not do: order types, balances, one process without a replica, TLS, many symbols; CppTrader or Liquibook for stop orders | 305f0d2: README.md:11, 94, 164-167 |
| 503 at once when the queue is full | README.md:40; docs/DECISIONS.md:148 (D024) |
| D004: a red-black tree, a skip list and a sorted slice ran the same model tests and benchmarks | bench-results/d004/README.md:12-14; docs/DECISIONS.md:28 (D004) |
| 250 ns vs 405 ns at 10000 levels; lookup steps from 18 to 517 | docs/DECISIONS.md:27 (D004) |
| Skip list writes 26% to 101% slower | docs/DECISIONS.md:28 (D004) |
| Write before apply; fsync every 10 ms; process crash test | docs/DECISIONS.md:105-106 (D017) |
| What a machine crash can lose, with one symbol and with 1,000 (0.32 s, the slowest 1% at full load, on a 4 vCPU cloud VM) | f0b6a6c: README.md:84; docs/REFERENCE.md:186, 195; docs/DECISIONS.md:114 (D017), 207 (D031) |
| Machine crash: one interval plus commands taken while an fsync was in progress | docs/DECISIONS.md:194 (D031) |
| fsync before every reply: p99 up by 1 to 10 ms up to 30k/s | docs/BENCHMARKS.md:62, 76 |
| Request i due at t0 + i/rate; 64 keep-alive connections | docs/DECISIONS.md:187 (D030); docs/BENCHMARKS.md:28 |
| Profile at 25k/s before the optimizations | docs/BENCHMARKS.md:82 |
| About 19% in system calls; 14% decoding, 9% of the profile in the key check; matching goroutine about 10% | docs/BENCHMARKS.md:86, 106 (9.2%) |
| Key check 5.79 µs to 0.51 µs | docs/BENCHMARKS.md:105 |
| CPU per request fell 5% to 8% | docs/BENCHMARKS.md:86 |
| `Book.Apply` 1.4% to 2% of the engine's CPU in the profiles before and after the optimizations | 171d3ab: docs/BENCHMARKS.md:198; bench-results/m5-opt/cpu-before.pprof and cpu-after.pprof (1.97% and 1.41%) |
| fsync every 10 ms, 0.8 ms on average, tens of milliseconds at times | docs/BENCHMARKS.md:109 |
| The fsync runs beside the matching goroutine, in rounds since D110 | f0b6a6c: docs/DECISIONS.md:208 (D031), 726 (D110) |
| Redis, Kafka and PostgreSQL flush on a background thread | docs/DECISIONS.md:195 (D031) |
| At 10k/s p99 5.32 to 3.82 ms, the run with the median p99 | docs/BENCHMARKS.md:111, 30 |
| At 10k/s the runs' ranges overlap (3.95 to 6.03 ms before, 3.81 to 7.68 ms after); at 30k/s the median p99 rose from 37.7 to 42.3 ms | 171d3ab: docs/BENCHMARKS.md:171, 178 |
| seq without gaps; pushes, replies and `matching_engine_trades_total` agree in number; pushes and replies agree by a sum of 64-bit hashes | docs/DECISIONS.md:224 (D036) |
| Valid run: 99% of the target rate, no failed request, every trade pushed once and in order | docs/BENCHMARKS.md:30 |
| Compared on a rented EPYC 9655 under the rules of D055, ten rounds, version 0.3.0; CppTrader takes one message a call, Kautenja many | 305f0d2: docs/BENCHMARKS.md:7, 144, 146-153, 163 |
| Lowest of five scenarios, median: one message a call 5.93M against CppTrader's 13.03M; many a call 13.75M against Kautenja's 9.09M | 305f0d2: docs/BENCHMARKS.md:153 |
| Faster than Kautenja in all 10 pairs of every scenario; slower than CppTrader one message a call in every pair | 305f0d2: docs/BENCHMARKS.md:155, 163; README.md:111 |
| On a laptop, before D056 and D057, Kautenja was faster in every pair | 305f0d2: docs/BENCHMARKS.md:215 |
| An earlier version gave the published reports for all 10,000 seeds of each scenario; CI checks 20 fresh seeds on every push | 305f0d2: README.md:113; docs/BENCHMARKS.md:170, 173 |
