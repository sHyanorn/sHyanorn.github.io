# Sources: itch-book

Content: `src/content/projects/itch-book.json`, the figures in `scripts/figures.ts` (`itch-book/*`) and the itch-book items of `src/content/site/about.json`.

Paths are in github.com/sHyanorn/itch-book at commit 957c7d68eeaddea34277a0e9e890b297457769bc. `summary.json` is `bench-results/final-slot-1/summary.json`; a JSON path names the field that holds the number.

The Chinese text writes some rates in 万 (6.75M = 675 万, 19.3M = 1930 万, 4.35M = 435 万); each is one of the numbers below, rounded as the English value is.

## Summary, problem and architecture

| Number or claim | Source |
|---|---|
| C++20 handler for Nasdaq TotalView-ITCH 5.0; decodes a full trading day, rebuilds the order-level book of every symbol, checks it against the exchange's own executions and two open-source implementations | README.md:3; docs/SPEC.md:7; docs/DECISIONS.md:7 (D001) |
| Nasdaq's binary feed of every displayed order: add, execution, cancel, delete, replace, for every symbol | docs/DECISIONS.md:14 (D002); docs/SPEC.md:25 |
| Read from Nasdaq's public sample files as a gzip stream | docs/DECISIONS.md:13-14 (D002); docs/SPEC.md:22 |
| All 22 message types | docs/SPEC.md:23 |
| Every displayed order kept in its place in the queue of its price level | docs/SPEC.md:24, 96; docs/DECISIONS.md:66 (D010) |
| One thread; nothing allocated after start | docs/SPEC.md:83; docs/DECISIONS.md:72 (D011), 78 (D012) |
| R-a: every execution, cancel, delete and replace names a live order of its symbol; every Order Executed message hits the best price of its side | README.md:14, 32; docs/DECISIONS.md:19 (D003) |
| R-b: top five levels after every book message of ten symbols, compared with martinobdl/ITCH (C++) and MeatPy (Python) run unchanged on the same file | README.md:15, 32; docs/DECISIONS.md:19 (D003), 126 (D020) |
| Developed on Nasdaq BX of 2019-12-30, about a ninth of the size | README.md:30; docs/DECISIONS.md:14 (D002) |
| Annotated tag `protocol-freeze` fixed the criteria and the code | README.md:30; docs/BENCHMARKS.md:24, 30; docs/DECISIONS.md:102 (D016) |
| `itchbook` refuses the final file unless built from a clean tree that contains the tag | README.md:30; docs/DECISIONS.md:102 (D016) |
| The final file is the main Nasdaq market of the same day | README.md:9 |
| Every run on it appended to a committed log; the verdict is the first complete run | README.md:30; docs/BENCHMARKS.md:14; docs/DECISIONS.md:102 (D016) |
| 268,744,780 messages; every criterion met | README.md:3, 9, 13-15; docs/BENCHMARKS.md:7-12, 49 |
| Architecture: zlib's streaming API linked against zlib-ng, 1 MiB blocks, a cut frame carried into the next block | docs/SPEC.md:73, 79; docs/DECISIONS.md:39 (D006) |
| Framer checks each frame's length against a table; decoder reads fields at fixed offsets | docs/SPEC.md:80; docs/DECISIONS.md:32 (D005) |
| Handler routes by stock locate code to that symbol's book | docs/SPEC.md:81; docs/DECISIONS.md:52 (D008) |
| Two sides of sorted arrays of price levels | docs/SPEC.md:75, 97; docs/BENCHMARKS.md:40; docs/DECISIONS.md:62 (D009) |
| Orders found through an open-addressing index into a pool | docs/SPEC.md:76, 81, 88-89; docs/DECISIONS.md:46 (D007) |
| Checks count what the protocol defines; state digests check timed runs against the correctness run; dumps write top levels for R-b | docs/SPEC.md:82 |
| `tools/compare.py` compares the rows | docs/BENCHMARKS.md:34, 325-326 |
| Diagram paths | `scripts/fetch.sh`, `src/gzip_reader.cpp`, `src/messages.cpp`, `src/handler.cpp`, `include/itchbook/levels.hpp`, `include/itchbook/orders.hpp`, `src/check.cpp`, `tools/compare.py`, `scripts/references.sh`, each with its first lines saying what it holds |

## Metrics

| Number or claim | Source |
|---|---|
| 268,744,780 messages of the sample day of 2019-12-30 | README.md:3, 9; docs/BENCHMARKS.md:49; bench-results/final/check.json `messages` |
| Every completeness check met | README.md:13; docs/BENCHMARKS.md:9, 51-58 |
| All 5,722,824 Order Executed messages named a live order at the best price of its side | README.md:3, 14; docs/BENCHMARKS.md:72-73 |
| 10 of 10 symbols; top five levels agreed with both after every book message; ranks 1 to 3000 by number of book messages | README.md:3, 15; docs/BENCHMARKS.md:11, 83, 87-98 |
| 6.75M messages/s (6,752,563), framing, decoding and the book, `native`, median of 10 rounds, one vCPU | README.md:3, 17, 23; docs/BENCHMARKS.md:20, 110; summary.json `configs.handler-native.messages_per_second.median` |
| Decompression about 19.3M per second (19,298,518), timed apart | README.md:21; docs/BENCHMARKS.md:41, 108 |
| 595 ns p99 over all messages, `latency` mode, every message timed | README.md:3, 26; docs/BENCHMARKS.md:115, 121; summary.json `configs.latency-native.latency_ns.all.p99_ns.median` |
| `latency` mode runs at 4.35M messages per second (4,346,342) | README.md:3, 24; docs/BENCHMARKS.md:111 |
| The cost of the timing, 15 ns at p99, not subtracted | docs/BENCHMARKS.md:43, 113; summary.json `configs.latency-native.empty_region_p99_ns.median` |
| Note: one laptop, Intel Core Ultra 7 256V, WSL2, GCC 13.3.0 | README.md:7; docs/BENCHMARKS.md:18, 20 |
| Note: one vCPU whose physical core, performance or low-power, Windows chose | README.md:67; docs/BENCHMARKS.md:20, 303 |
| Note: other WSL jobs held off; work on the Windows side not stopped and not measured | README.md:67; docs/BENCHMARKS.md:304 |
| Note: one sample day of one market | README.md:70 |

## Demo figures

Every number a figure draws is in its alt text in both languages (`scripts/figures.test.ts`).

| Number or claim | Source |
|---|---|
| Throughput, median messages per second: inflate 19,341,970 / 19,298,518; decode 158,133,568 / 134,951,774; handler 6,636,590 / 6,752,563; latency 4,335,399 / 4,346,342 (`portable` / `native`) | README.md:19-24; docs/BENCHMARKS.md:104-111; summary.json `configs.<mode>-<build>.messages_per_second.median` |
| Median of 10 rounds, 5 for `latency`, in one slot | README.md:17; docs/BENCHMARKS.md:42, 45, 106-111 |
| Final file `12302019.NASDAQ_ITCH50.gz` | README.md:9; docs/BENCHMARKS.md:3 |
| Both builds from commit 416edac; `portable` `-O2`, `native` `-O3 -march=native` | docs/BENCHMARKS.md:26, 40; bench-results/final-slot-1/build.json:3-12 |
| What each mode times | README.md:19-24; docs/BENCHMARKS.md:41 |
| Time per message, `native`, median of 5 rounds, p50 / p99 / p99.9 in ns: all 171 / 595 / 1,337; Add Order 164 / 331 / 663; Add Order with MPID 167 / 736 / 2,170; Order Executed 176 / 564 / 707; Order Executed With Price 105 / 545 / 697; Order Cancel 102 / 486 / 649; Order Delete 192 / 576 / 746; Order Replace 310 / 1,240 / 2,364 | docs/BENCHMARKS.md:115, 121, 130-136; summary.json `configs.latency-native.latency_ns.all` and `.by_type.{A,F,E,C,X,D,U}` |
| A percentile is the lower bound of its histogram bucket | docs/BENCHMARKS.md:43 |
| Order Replace removes one order and adds another; it has the highest p50, p99 and p99.9 of the book messages | docs/SPEC.md:107; docs/BENCHMARKS.md:130-136 |
| R-b rows per symbol, all agreed: QQQ 2,373,946; SPY 2,132,141; IWM 1,938,573; AAPL 1,512,179; XLK 942,648; VNQ 648,510; EFA 351,458; URBN 179,352; GPRO 58,817; SPTI 15,113; ranks 1, 2, 3, 5, 10, 30, 100, 300, 1000, 3000 | docs/BENCHMARKS.md:85-98; bench-results/final/rb/summary.json `symbols[].rows`, `.agree` |
| No unpaired row | docs/BENCHMARKS.md:98 |
| martinobdl/ITCH at a pinned commit, MeatPy 0.5.0, both unchanged | README.md:32; docs/DECISIONS.md:126 (D020) |
| Rows from `itchbook dump` at commit 416edac | docs/BENCHMARKS.md:174, 180; bench-results/final/runs.jsonl:3-4 |
| Machine for all three: the laptop of the metrics note | docs/BENCHMARKS.md:18-20 |

## Decisions

| Number or claim | Source |
|---|---|
| D016: developed on the BX file; tag before the final file was decompressed or decoded; the guard; every run logged and published; first complete run | docs/DECISIONS.md:100-104 (D016) |
| D009: three structures, one interface and one test suite | docs/DECISIONS.md:58 (D009) |
| 82.5% of updates at the best price, 97.5% within 4 levels | docs/DECISIONS.md:62; docs/BENCHMARKS.md:299 |
| 23,959,585, 18,067,210 and 16,369,453 messages per second; the sorted array's range overlaps neither other range; the rule fixed before the measurement | docs/DECISIONS.md:61-62; docs/BENCHMARKS.md:281-283 |
| D007: preallocated pool, slots never move, queues link by slot number; linear probing; 64-bit order reference; timed runs size from the peak; exceeding a capacity stops the run; `std::unordered_map` alternative | docs/DECISIONS.md:46-48 (D007) |
| Peak live orders 1,924,078 on the final file | docs/BENCHMARKS.md:77 |
| D012: allocation at start; a test counts global allocations during a synthetic day, zero after start; the tail and the allocator's state | docs/DECISIONS.md:78-80 (D012) |

## Limits

| Number or claim | Source |
|---|---|
| R-b cannot see an error all three share | README.md:68; docs/BENCHMARKS.md:306 |
| R-a checks only what an execution, cancel, delete or replace reveals about the order it names; an error in a level behind the best price is outside it | README.md:68; docs/BENCHMARKS.md:306 |
| martinobdl/ITCH prints six significant digits; rows at 10,000.0000 or more: 781 XLK, 9 URBN, 353 SPTI; MeatPy covers them in full, as integers | README.md:69; docs/BENCHMARKS.md:305 |
| Development file: 23,959,585 messages/s in `handler`, p99 188 ns in `latency`; final file 6,752,563 and 595 ns | README.md:70; docs/BENCHMARKS.md:281, 295, 308 |
| C++ code of the two slots differs only in the guard's fingerprint | docs/BENCHMARKS.md:273, 308 |
| 29,156,757 against 268,744,780 messages; 76,126 against 1,924,078 peak live orders; no run isolates the cause, none claimed | docs/BENCHMARKS.md:308 |
| `portable` decoded faster, 158,133,568 against 134,951,774; `native` ran the book faster, 6,752,563 against 6,636,590; ranges do not overlap; no file shows why | README.md:71; docs/BENCHMARKS.md:309 |
