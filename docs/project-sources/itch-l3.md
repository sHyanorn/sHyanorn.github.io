# Sources: itch-l3

Content: `src/content/projects/itch-l3.json`, the figures in `scripts/figures.ts` (`itch-l3/*`) and the itch-l3 items of `src/content/site/about.json`.

Paths are in github.com/sHyanorn/itch-l3 at commit d7506ce9d1963fde8597e37784acd10e9a316382, the commit of the tag `v1.0.0`, except in rows marked "at 49ffb20:", which are at commit 49ffb20, those marked "at e0f11a5:", at commit e0f11a5414b8a67a743a657242aca37513240143, and those marked "at c327361:", at commit c3273614a5c5ce8cc993adcd344c5b66f4eb2b24. A JSON path names the field that holds the number. `held-out summary` is `bench-results/held-out/main-slot-1/summary.json`; `compare summary` is `bench-results/compare/pod/12302019.NASDAQ/summary.json`.

The Chinese text writes some rates in 万 (7.30M = 730 万, 18.8M = 1880 万, 4.57M = 457 万); each is one of the numbers below, rounded as the English value is.

## Summary, problem and architecture

| Number or claim | Source |
|---|---|
| C++20 library and program; rebuilds the order-by-order book of every symbol from a day of TotalView-ITCH 5.0; checks it against the exchange's own executions and two open-source implementations | README.md:3 |
| Nasdaq's binary feed of every displayed order: add, execution, cancel, delete, replace, for every symbol | docs/DECISIONS.md:14 (D002); docs/SPEC.md:25 |
| Read from Nasdaq's public sample files as a gzip stream | docs/SPEC.md:22; docs/DATA.md:7 |
| All 23 message types of the specification's revision of April 28, 2023; release 1.0.0 decodes 22 of them | at 49ffb20: docs/SPEC.md:23, 71; README.md:97; CHANGELOG.md:5, 9 (type `O`, added after 1.0.0) |
| Every displayed order kept in its place in the queue of its price level | docs/SPEC.md:24, 97; docs/DECISIONS.md:67 (D010) |
| Decoding and the books run on one thread; `bench` unpacks on it too, and the Python package, `check` and `dump` unpack on a second one; by default the library allocates nothing after start | at 0562b81: docs/DECISIONS.md:74-79 (D011), 352-354 (D053); at c327361: docs/SPEC.md:87; docs/API.md:53; include/itchl3/book.hpp:51 (`prefault` is true by default); docs/DECISIONS.md:73 (D011), 79, 85 (D012) |
| Release 3.0.0 installs as a CMake package; `find_package(itchl3 3.0 CONFIG REQUIRED)`; `itchl3::book` the decoder and the book, `itchl3::study` adds the checks | at c327361: README.md:79-80; docs/API.md:8, 12-13; CHANGELOG.md:5, 22; CMakeLists.txt:2 |
| R-a: every execution, cancel, delete and replace names a live order of its symbol; every Order Executed message at the best price of its side | README.md:16; docs/DECISIONS.md:19 (D003) |
| R-b: top five levels after every order message of ten symbols, compared with martinobdl/ITCH (C++) and MeatPy (Python) run unchanged on the same file | README.md:17; docs/DECISIONS.md:128 (D020); docs/DATA.md:55-56 |
| R-c: top five levels after every order message of every symbol, by hash, with groovg/itch-book and bbalouki/itchcpp, on 2019-12-30 and 2025-11-28 | at e0f11a5: README.md:43, 45, 48, 52 |
| Developed on the two files of 2019-12-30 | docs/PROTOCOL.md:308 (version 2 terms); docs/DATA.md:14 |
| Version 2 holds out both files of 2020-01-30; tag `protocol-v2` pushed before either was decoded | README.md:3, 49; docs/BENCHMARKS.md:335; docs/PROTOCOL.md:332 |
| Until the study closed `itchl3` refused them unless built from a clean tree that contains the tag; any other build now reads them off the record | README.md:49; docs/PROTOCOL.md:339; at e0f11a5: docs/DECISIONS.md:294-298 (D045); README.md:177 |
| Every run of record logged and committed | at e0f11a5: docs/DECISIONS.md:296 (D045); README.md:49; docs/PROTOCOL.md:346-347; docs/BENCHMARKS.md:335 |
| Deviation: before the tag, a test of the guard decoded a 2,000,000-byte copy of the main file's start; outputs deleted unread | README.md:3, 49; docs/BENCHMARKS.md:337; docs/PROTOCOL.md:335 |
| Held-out main file: 423,285,709 messages; every criterion met | README.md:3, 11; docs/BENCHMARKS.md:341-351 |
| Comparison method tagged before the container started | README.md:51; docs/BENCHMARKS.md:421 (tag 02:58:37Z, pod created 02:59:08Z) |
| itch-l3 ran in its own `book` mode and driven by the common harness | README.md:34-35; docs/BENCHMARKS.md:445 |
| Four other published implementations, each built as published, the same file decompressed into memory, a run counts only if it reports the message count | README.md:30, 51; docs/BENCHMARKS.md:421 |
| charles-cooper keeps a price and a total per level, no queue of orders | README.md:3, 39; docs/BENCHMARKS.md:460 |
| charles-cooper fastest on all three files (`20191230.BX`, `20200130.BX`, `12302019.NASDAQ`); 2.9 times itch-l3 on the 2019-12-30 main file | README.md:3, 43; docs/BENCHMARKS.md:445 (1.46, 1.76 and 2.90) |
| On that file no difference shown between itch-l3 and groovg, ranges overlapping; both faster than itchcpp and CppTrader's market manager | README.md:43; docs/BENCHMARKS.md:443, 445; compare summary `differences` |
| Architecture: zlib's streaming API linked against zlib-ng, 1 MiB blocks, a cut frame carried into the next block | docs/SPEC.md:79; docs/DECISIONS.md:39 (D006) |
| Each message's length checked against a table; decoder reads fields at fixed offsets | at c327361: docs/SPEC.md:13, 69; docs/DECISIONS.md:32 (D005), 316 (D048: a frame of an unknown type is skipped by its length) |
| `Book` routes by stock locate code to that symbol's book | docs/DECISIONS.md:52 (D008); docs/API.md:33 (`Book` holds the books of every stock locate) |
| Two sides of sorted arrays of price levels | docs/DECISIONS.md:58, 63 (D009); docs/PROTOCOL.md:405 |
| Orders found through an open-addressing index into a pool | docs/DECISIONS.md:46 (D007) |
| `itchl3::book` holds the decoder and the book; `itchl3::study` adds the checks | docs/API.md:12-13 |
| Checks count what the protocol defines; state digests check timed runs against the correctness run; dumps write top levels for R-b | docs/API.md:43-45; docs/PROTOCOL.md:411 |
| `tools/compare.py` compares the rows | docs/PROTOCOL.md:355 |
| Diagram paths | `scripts/fetch.sh`, `src/gzip_reader.cpp`, `src/messages.cpp`, `include/itchl3/book.hpp`, `include/itchl3/levels.hpp`, `include/itchl3/orders.hpp`, `src/check.cpp`, `tools/compare.py`, `scripts/references.sh`, each present at the commit |

## Metrics

| Number or claim | Source |
|---|---|
| 423,285,709 messages of the held-out day of 2020-01-30 | README.md:11; docs/BENCHMARKS.md:341; `bench-results/held-out/main/check.json` `messages` |
| Completeness met (C1, C2, C3 and C5; C4, the end frame, is reported only and was absent) | README.md:11; docs/BENCHMARKS.md:342-343; docs/PROTOCOL.md:368 |
| All 8,415,610 Order Executed messages named a live order at the best price of its side | README.md:11, 16; docs/BENCHMARKS.md:345-347 |
| 10 of 10 symbols; 18,908,365 rows; top five levels agreed with both after every order message; ranks 1, 2, 3, 5, 10, 30, 100, 300, 1000 and 3000 | README.md:11, 17; docs/BENCHMARKS.md:349-353; docs/PROTOCOL.md:391 |
| 7.30M messages/s (7,302,258), held-out main file, framing, decoding and the book, `native`, median of 10 rounds, one vCPU of a laptop | README.md:19, 25; docs/BENCHMARKS.md:355, 364; held-out summary `configs.handler-native.messages_per_second.median` |
| Decompression about 18.8M per second (18,841,228), timed apart | README.md:23; docs/BENCHMARKS.md:360 |
| 564 ns p99 over all messages of the held-out main file, `latency` mode, `native`, every message timed | README.md:28; docs/BENCHMARKS.md:373; held-out summary `configs.latency-native.latency_ns.all.p99_ns.median` |
| `latency` mode runs at 4.57M messages per second (4,566,083) | README.md:26; docs/BENCHMARKS.md:366 |
| The cost of the timing, 15 ns at p99, not subtracted | docs/BENCHMARKS.md:377; held-out summary `configs.latency-native.empty_region_p99_ns.median` |
| Note: Intel Core Ultra 7 256V, WSL2, GCC 13.3.0; one vCPU whose core Windows chose | README.md:19, 99; docs/PROTOCOL.md:401 |
| Note: work on the Windows side not stopped during the slots | README.md:99; docs/BENCHMARKS.md:379, 470 |
| Note: the held-out BX file, 53,268,643 messages, met every criterion | README.md:12; docs/BENCHMARKS.md:341-351 |
| Note: the comparison's figures come from a rented container and are not compared with the laptop's | docs/BENCHMARKS.md:423, 472 |
| Note: results measured at the tag `protocol-v2`, commit 99fd1f9, the comparison at 71f3b23; 1.0.0 adds packaging after them and leaves every compile and link command of the measured code unchanged | README.md:52; docs/BENCHMARKS.md:335, 381, 421; docs/DECISIONS.md:152 (D024) |

## Demo figures

Every number a figure draws is in its alt text in both languages (`scripts/figures.test.ts`).

| Number or claim | Source |
|---|---|
| Comparison on `12302019.NASDAQ_ITCH50.gz`, median (minimum to maximum) of 10 rounds: itch-l3 book mode 4,999,199 (4,791,895 to 5,177,678); itch-l3 common harness 5,065,245 (4,844,110 to 5,220,485); groovg 5,066,985 (4,710,548 to 5,327,868); itchcpp 3,207,694 (3,035,975 to 3,357,967); CppTrader market manager 2,358,683 (2,218,030 to 2,446,706); charles-cooper 14,504,606 (13,224,814 to 15,946,403); CppTrader optimized and aggressive not run | docs/BENCHMARKS.md:431-438; compare summary `entries.<entry>.messages_per_second`, `entries.<entry>.not_run` |
| Which entries keep a queue of orders in each level | README.md:32-41; docs/BENCHMARKS.md:460 |
| One vCPU of a rented container, AMD EPYC 7702P host shared with other tenants | README.md:30; docs/BENCHMARKS.md:423 (pinned to CPU 18), 472 |
| Built as published; itch-l3 at commit 71f3b23; same file decompressed into memory; a run counts only with the file's 268,744,780 messages | docs/BENCHMARKS.md:381, 421, 425; compare summary `check.messages` |
| CppTrader's optimized and aggressive managers index an array of 300,000,000 orders by reference; the file holds larger references | README.md:43; docs/BENCHMARKS.md:425 |
| Time per message on the held-out main file, `native`, median of 5 rounds, p50 / p99 / p99.9 in ns: all 163 / 564 / 1,225; Add Order 158 / 317 / 530; Add Order with MPID 163 / 528 / 1,472; Order Executed 162 / 525 / 658; Order Executed With Price 97 / 520 / 663; Order Cancel 89 / 465 / 625; Order Delete 171 / 547 / 707; Order Replace 288 / 1,143 / 2,315 | docs/BENCHMARKS.md:368, 373; held-out summary `configs.latency-native.latency_ns.all` and `.by_type.{A,F,E,C,X,D,U}`, each `.median` |
| `native` build at commit 99fd1f9 | docs/BENCHMARKS.md:335, 355; `bench-results/held-out/main-slot-1/build.json` |
| A percentile is the lower bound of its histogram bucket | docs/BENCHMARKS.md:45; docs/PROTOCOL.md:230, 419 |
| Order Replace removes one order and adds another; it has the highest p50, p99 and p99.9 of the order messages | docs/SPEC.md:108; held-out summary `.by_type` |
| R-b rows per symbol on the held-out main file, all agreed: QQQ 4,750,091; SPY 4,456,521; TQQQ 3,353,716; AMD 2,367,456; TVIX 1,757,417; XLY 1,230,550; UWT 601,672; UGLD 284,520; MTOR 86,432; CAJ 19,990; ranks 1, 2, 3, 5, 10, 30, 100, 300, 1000, 3000 | docs/BENCHMARKS.md:350, 353; `bench-results/held-out/main/rb/summary.json` `symbols[].rows`, `.agree`; `bench-results/held-out/main/check.json` `ranking.compared` |
| No unpaired row | docs/BENCHMARKS.md:353 |
| martinobdl/ITCH at a pinned commit, MeatPy 0.5.0, both unchanged | README.md:17; docs/DECISIONS.md:128 (D020) |
| Rows from `itchl3 dump` at commit 99fd1f9 on the laptop | docs/BENCHMARKS.md:335; `bench-results/held-out/runs.jsonl` (the `dump` lines) |

## Decisions

| Number or claim | Source |
|---|---|
| D016: each protocol tagged and pushed before its files were decoded; `protocol-freeze` for the 2019-12-30 main file, developed on that day's BX file; `protocol-v2` for both files of 2020-01-30, developed on both files of 2019-12-30 | README.md:49; docs/DECISIONS.md:103 (D016); docs/PROTOCOL.md:308, 332 |
| Exception: one recorded test decoded a 2,000,000-byte copy of the held-out main file's start before the tag | README.md:49; docs/PROTOCOL.md:335 |
| The guard knows a held-out file by name, size or the hash of its first MiB; until the study closed refused it unless built from a clean tree whose commit contains the tag; any other build now reads it off the record | docs/PROTOCOL.md:339; CHANGELOG.md:16; at e0f11a5: docs/DECISIONS.md:294-298 (D045) |
| Every run of record logged and published; the verdict is the first complete run | docs/DECISIONS.md:103-104 (D016); docs/PROTOCOL.md:346, 355 |
| D009: three structures, one interface and one test suite | docs/DECISIONS.md:58 (D009) |
| 82.5% of updates at the best price, 97.5% within 4 levels, on the BX file of 2019-12-30 | docs/DECISIONS.md:62 |
| Measured again in `handler` mode, `native`, on the laptop, after the price-indexed array recentres its window: 24,375,431, 20,699,911 and 16,659,048 messages per second; the sorted array's range overlaps neither; it stays the default by the rule fixed before | docs/DECISIONS.md:63 |
| D007: preallocated pool, slots never move, queues link by slot number; linear probing; 64-bit order reference; timed runs size from the peak; exceeding a capacity stops the run; `std::unordered_map` alternative | docs/DECISIONS.md:46-48 (D007) |
| Peak live orders 1,925,638 on the held-out main file | docs/BENCHMARKS.md:348 |
| D012: allocation at start by default; a test counts global allocations during a synthetic day, zero after start; the tail and the allocator's state; `itchl3 check` starts its order index at 64 KiB and doubles it | at c327361: docs/DECISIONS.md:79-85 (D012), 336-338 (D051); src/app.cpp:263 |

## Limits

| Number or claim | Source |
|---|---|
| R-b cannot see an error all three share | README.md:100; docs/BENCHMARKS.md:308 (Limit 4), 471 |
| R-a checks only what an execution, cancel, delete or replace reveals about the order it names; an error in a level behind the best price is outside it | README.md:100; docs/BENCHMARKS.md:308 (Limit 4), 471 |
| martinobdl/ITCH prints six significant digits; 8,194 held-out rows at 10,000.0000 or more, all agreeing; only MeatPy checks the cents, as integers | README.md:100; docs/BENCHMARKS.md:307 (Limit 3), 353, 471 |
| In `handler` mode, `native`, the held-out BX file ran 3.3 times as fast as the held-out main file: 23,830,360 against 7,302,258 | README.md:102; docs/BENCHMARKS.md:364, 474 |
| In development runs for version 3, `--index paged` took the main file's `handler` rate from 7.51M to 9.84M messages per second (7,509,577 to 9,841,249), the `latency` p50 from 161 to 74 ns and the p99 from 554 to 610 ns, and peak resident memory from 205 to 691 MiB; by the rule of the plan committed before the runs, open addressing stays the default | at 49ffb20: README.md:104; bench-results/v3-dev/RESULTS.md:3, 69, 94, 104, 106, 123 |
| For version 2's code no run isolates the cause (version 1's gap was partly explained; whether that holds for version 2 is not measured) | docs/BENCHMARKS.md:474 |
| charles-cooper and two CppTrader managers keep totals per level; no run isolates how much of a gap that accounts for | docs/BENCHMARKS.md:460 |
| Other programs checked by message count only | README.md:101; docs/BENCHMARKS.md:460, 473 |
| One shared host; load average 17.54 to 21.54 at the slots' starts | README.md:101; docs/BENCHMARKS.md:425 |
