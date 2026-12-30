# Sources: matching-engine

Content: `src/content/projects/matching-engine.json`.

Paths are in github.com/sHyanorn/matching-engine at commit d13e727, except in the rows marked 7de38f0, which are at commit 7de38f01f92154e861bc62858c6a6eac1e6bf7b6, those marked 3ab6a5c, at commit 3ab6a5cd9356d1f9798b7974697e623dab79b18d, those marked 171d3ab, at commit 171d3abeb22c2378ae5bf4e18183f87cd92e4645, those marked fdfc009, at commit fdfc0095174608d0d0705246b3bcac30c78f4e14, those marked a158fd3, at commit a158fd3fd93886c50724d3e7ad8c847d32259b24, and those marked f0b6a6c, at commit f0b6a6c77e019ae548f7f445e4e12f15eaa844cc.

The Chinese text writes rates and counts in 万 (10k = 1 万, 1M = 100 万); every such figure is one of the numbers below.

| Number | Source |
|---|---|
| Demo at 2,000 requests per second | README.md:5 |
| 6.25M to 8.88M commands/s in the matching core on one symbol, measured on a noisy VM where runs of one benchmark differ by up to 1.96 times | 7de38f0: docs/BENCHMARKS.md:15-20, 22; README.md:15; bench-results/core-reuse/benchstat.txt:29-34; 3ab6a5c: README.md:67 |
| p99 4.2 ms at 10k/s, order to trade push | a158fd3: docs/BENCHMARKS.md:200, 205; README.md:121 |
| 124 MiB with 1M resting orders | 7de38f0: README.md:18; docs/BENCHMARKS.md:24 (123.7 MiB); bench-results/core-reuse/benchstat.txt:79 |
| 94% of statements | `go test -coverprofile` over `./...` at a158fd3 with Go 1.27.5 printed a total of 94.5% |
| Note: the latency figure from a 4 vCPU cloud VM with Go 1.27.5, with segments and a snapshot after each, and 3.64 ms at the last commit without them; 1.76 ms on the first 4 vCPU cloud VM with Go 1.24.7; the throughput and memory figures from a second 4 vCPU cloud VM with Go 1.27.4; the load generator and the engine share a machine | a158fd3: docs/BENCHMARKS.md:3, 11, 12, 14, 183, 200, 204, 205 |
| Note: the end-to-end runs on the first VM predate later changes to the engine, its API code and matching core included | 7de38f0: docs/BENCHMARKS.md:5, 149; bench-results/e2e-review/default/env.txt:1 (98ad32a); `git log 98ad32a..7de38f0 -- internal`; 171d3ab: docs/BENCHMARKS.md:3, 198 |
| Note: after those changes and before the segments (a158fd3: docs/BENCHMARKS.md:238), the same sweep on a laptop in WSL2: p99 0.97 ms at 10k requests/s, under 5 ms up to 25k, 105 ms at 71,429 requests/s, the target rate; the laptop and the first VM differ in hardware, Go version and engine code, and nothing measured says which accounts for the difference | 171d3ab: README.md:27, 82; docs/BENCHMARKS.md:3, 139, 143, 146, 151, 153, 200; the sweep ran at dea1c10, and `git diff dea1c10 171d3ab -- internal cmd go.mod go.sum` is empty |
| Targets: more than 1 million operations per second; p99 under 5 ms at 50,000 orders per second; memory with 1 million resting orders | docs/SPEC.md:139-141 |
| Core target held with 6 to 9 times to spare | 7de38f0: docs/BENCHMARKS.md:22 |
| 50,000 orders/s is about 71k requests/s; p99 under 5 ms up to 15k requests/s | docs/BENCHMARKS.md:49; the first 4 vCPU VM: 7de38f0: docs/BENCHMARKS.md:3, 5, 79 |
| At 50k requests/s, near saturation, p99 41 ms, a figure that depends on the machine | README.md:14; docs/BENCHMARKS.md:44, 56, 58 |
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
| Key check 5.79 µs and 79 allocations to 0.51 µs and 0 | docs/BENCHMARKS.md:105 |
| CPU per request fell 5% to 8% | docs/BENCHMARKS.md:106 |
| `Book.Apply` 1.4% to 2% of the engine's CPU in the profiles before and after the optimizations; the book's own order index and node reuse came later; the first VM's end-to-end figures were not measured again on it | 171d3ab: docs/BENCHMARKS.md:198; 7de38f0: docs/BENCHMARKS.md:112, 145, 149; docs/DECISIONS.md:238 (D038), 244 (D039); bench-results/m5-opt/cpu-before.pprof and cpu-after.pprof (1.97% and 1.41%) |
| fsync every 10 ms, 0.8 ms on average, tens of milliseconds at times | docs/BENCHMARKS.md:109 |
| The fsync runs beside the matching goroutine, in rounds since D110 | f0b6a6c: docs/DECISIONS.md:208 (D031), 726 (D110) |
| Redis, Kafka and PostgreSQL flush on a background thread | docs/DECISIONS.md:195 (D031) |
| At 10k/s p99 5.32 to 3.82 ms, the run with the median p99 | docs/BENCHMARKS.md:111, 30 |
| At 25k/s p99 of the runs 20.0, 36.4 and 215 ms to 19.6, 19.8 and 28.7 ms | docs/BENCHMARKS.md:112 |
| At 10k/s the runs' ranges overlap (3.95 to 6.03 ms before, 3.81 to 7.68 ms after); at 30k/s the median p99 rose from 37.7 to 42.3 ms | 171d3ab: docs/BENCHMARKS.md:171, 178 |
| Optimization sweeps at earlier commits on a slower VM of the first VM's type | 7de38f0: docs/BENCHMARKS.md:3, 82, 120 |
| seq without gaps; pushes, replies and `matching_engine_trades_total` agree in number; pushes and replies agree by a sum of 64-bit hashes | docs/DECISIONS.md:224 (D036) |
| Valid run: 99% of the target rate, no failed request, every trade pushed once and in order | docs/BENCHMARKS.md:30 |
| Compared with CppTrader and Kautenja on a laptop in WSL2 in two sessions of ten rounds, each engine once per scenario in every round and the core once in each of its two modes; every run had the published hash and was VALID | fdfc009: docs/BENCHMARKS.md:92, 96, 113, 118, 144; docs/DECISIONS.md:363 (D055), 384 (D058) |
| Ranked by the median of the worst scenario; second session, after two speed changes (D056 in the book, D057 in its benchmark adapter): CppTrader 10.59M messages/s, one message per call; Kautenja 9.94M, many per call; the core 10.57M with many, 5.16M with one | fdfc009: README.md:29; docs/BENCHMARKS.md:3, 92, 129, 143; bench-results/harness-laptop-2/summary.txt |
| Faster only with at least 8 of 10 rounds in every scenario; against the core with many per call, CppTrader won at least 8 in three of five scenarios and Kautenja in four, the core all 10 against Kautenja in one; no engine called faster | fdfc009: README.md:29; docs/BENCHMARKS.md:3, 142; docs/DECISIONS.md:363 (D055) |
| First session, before the two changes: both faster than the core in all 10 rounds of every scenario, 10.56M and 9.58M against 7.87M with many | fdfc009: README.md:29; docs/BENCHMARKS.md:3, 107, 111 |
| With the changes, reports matched by hash on all 10,000 published seeds of each of five scenarios; state matched Liquibook's on 100; CI checks 20 fresh seeds on every push | fdfc009: README.md:10; docs/BENCHMARKS.md:82, 84, 86; docs/DECISIONS.md:390 (D058) |
| These results hold on this laptop only: one seed per scenario; Windows choosing a performance or a low-power core for each pinned vCPU; light work ran on the Windows side during the first session, which the protocol rules out; no record of what ran there during the second | fdfc009: README.md:79; docs/BENCHMARKS.md:114, 145, 278; docs/DECISIONS.md:363 (D055) |
