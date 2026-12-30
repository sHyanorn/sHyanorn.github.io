# Sources: home and About

Content: `src/content/site/home.json` and `src/content/site/about.json`. Each row covers one fact from the English text. The Chinese text states the same facts.

Repositories at: matching-engine 1d50110, vault-share d5f69e6, backtest-lab 024e743, local-ledger ae08641, push-lab 937ad77, ope-checks 7a097af, recserve c3c564a, retrieval-lab 1c82956, itch-l3 d7506ce, uplift-checks 3c19af2, vecindex acea6eb; the rows of the home's three areas name their own commits. `site:` is this repository.

## Home

The intro, then the three areas.

| Number or claim | Source |
|---|---|
| Each project below has tests in its repository | matching-engine cmd/engine/kill_test.go:197, README.md:75; vault-share docs/security/TEST_REPORT.md:377-381; backtest-lab README.md:59-66; local-ledger README.md:66-67; push-lab README.md:81; ope-checks README.md:112, .github/workflows/ci.yml:20; recserve README.md:77, docs/SPEC.md:115, .github/workflows/ci.yml:26; retrieval-lab internal/bm25/lucene_test.go:37, .github/workflows/ci.yml:16; itch-l3 README.md:59, docs/SPEC.md:152 |
| Each project below has a decision log or a pre-registration in its repository | docs/DECISIONS.md:1 in matching-engine, vault-share, backtest-lab, local-ledger, push-lab, recserve and retrieval-lab; ope-checks obd/PREREGISTRATION.md:1, README.md:9; itch-l3 docs/DECISIONS.md:1 |
| Recommendation and search: on Duolingo's randomized notification logs a template bandit beats uniform choice by 0.00174 (0.00126 to 0.00221) in two-hour completion per notification | push-lab at 70ba1e9: README.md:8 |
| Recommendation and search: with equal tuning, SASRec with full cross-entropy beats BCE with one negative by 26.5% to 39.7% in mean log NDCG@10 (over MovieLens-1M, Video_Games and Steam) | seqrec-lab at edcc08c: README.md:5 (equal tuning budgets; MovieLens-1M, Video_Games, Steam), 7 |
| Recommendation and search: BM25 in Go equals Pyserini's published BEIR nDCG@10 and Recall@100 to four decimals on six datasets | retrieval-lab at 35f1473: README.md:5, 7, 33 |
| Recommendation and search: a Go HNSW index, v0.4.0, at 0.76 to 1.11 times the queries per second of hnswlib called from Python, at Recall@10 of 0.90 and 0.95, on one thread of an x86 laptop | vecindex at 9d8008e: README.md:5, 10, 84, 86, 93-101; at d0906cf: docs/BENCHMARKS.md:5, 468, 903, 1449 |
| Evaluation checks: a pre-registered re-scoring on the Open Bandit Dataset | ope-checks at 31f81a3: README.md:5, 9, 17 |
| Evaluation checks: a published MIPS result reverses once its code's target probabilities, put on other (item, position) pairs (238 of 240), are moved back ("flips" on all 3 campaigns, with rows or blocks, against both references) | ope-checks at 31f81a3: README.md:9 |
| Evaluation checks: so does a later CHIPS result (C4, AISTATS 2025) from such code, at 100,000 rows | ope-checks at 31f81a3: README.md:9, 21; obd_rescore2/README.md:3, 6, 8, 35 |
| Evaluation checks: with its authors' code, EFIN's uplift gain over a neural T-learner on held-out Criteo rows, 0.0125 (0.00495 to 0.0201), reproduces the published 0.0202 ("published gain reproduced": within both test sets' sampling error) | uplift-checks at cee5436: README.md:7, 38, 42, 47; efin/RESULTS.md:26, 32, 35 |
| Evaluation checks: on Criteo Attribution, ESMM shows no difference in CTCVR AUC from two DeepFM networks trained apart (PROD): −0.0006 ("undecided"), where 0.0018, the MDD, was the smallest detectable | bidding-lab at 16b43e2: README.md:4, 9, 30; docs/PREREGISTRATION.md:68-69 (trained apart, as site:docs/project-sources/bidding-lab.md cites PRE) |
| Backend: a Go recommendation serving system on one 4 vCPU VM: 550 requests/s with a 14-day stream window and an event after each request, p99 at most 50 ms and at most 1% of responses degraded, cache off | recserve at 0344676: README.md:93; docs/BENCHMARKS.md:40, 42 (14 days, cache off, one VM), 66; docs/DECISIONS.md:2441 (D212) |
| Backend: a Go order book; 6.25M to 8.88M commands/s in the core on a noisy VM (runs of one benchmark differ by up to 1.96 times) | matching-engine at c5b2395: README.md:5, 7, 78 |
| Backend: on a laptop, CppTrader and Kautenja beat it in every round of the flash1-dev benchmark, 10.56M and 9.58M messages/s against 7.87M | matching-engine at c5b2395: README.md:29; the page's limit, site:src/content/projects/matching-engine.json `challenges[3]` |
| Backend: a C++20 order-by-order book from Nasdaq ITCH met every check on a held-out day's 423,285,709 messages | itch-l3 at 49ffb20: README.md:3, 11, 16, 17 |

## About

| Number or claim | Source |
|---|---|
| Based in Melbourne, Australia | Aaron, 2026-11-09. No repository source. site:docs/DECISIONS.md:126 (the D017 amendment) records only that About shows the city |

### Algorithms

Items 1 to 4. All paths are in push-lab.

| Number or claim | Source |
|---|---|
| Push notification pipeline built on public data | README.md:3; docs/SPEC.md:5 |
| Two-tower recall with a faiss (HNSW) index | docs/SPEC.md:38, 148; docs/DECISIONS.md:102-104 (D007) |
| Coarse ranking by the two-tower score | docs/SPEC.md:41; docs/DECISIONS.md:106-108 (D008) |
| LightGBM fine ranking | docs/SPEC.md:42; docs/DECISIONS.md:106-108 (D008) |
| Uplift models | docs/SPEC.md:45-46, 55 |
| The delivery policy decides whether to send, the slot and the copy | docs/SPEC.md:35, 53-62, 159-160 |
| Off-policy estimators include IPS and DR | docs/SPEC.md:64; docs/DECISIONS.md:400 (D042: IPS and DR are primary) |
| Checked against a known answer on the Open Bandit Dataset | docs/SPEC.md:65; docs/DECISIONS.md:391 (D041), 400 (D042) |
| On the full campaign no estimator passed with the registered intervals over impressions (IPS 0.891, DR 0.897 of the on-policy value) | docs/DECISIONS.md:458, 460 (D046); README.md:55 |
| No Tier B result; 0 Tier B claims | README.md:15, 18; docs/SPEC.md:95; docs/DECISIONS.md:460 (D046) |
| Post hoc, over ten-minute blocks, the intervals of IPS (0.789 to 1.004) and DR (0.796 to 1.006) contain the known value | README.md:55; docs/DECISIONS.md:620-621 (D063) |
| The registered verdict stands | README.md:55; docs/DECISIONS.md:617, 625 (D063) |
| Simulator response model fitted on KuaiRand random exposures | docs/SPEC.md:50, 182 |
| Tiers: A randomized real data, B validated off-policy estimate, C simulator with a sweep | README.md:12-16; docs/SPEC.md:89-93; docs/DECISIONS.md:77 (D002) |
| On Duolingo's randomized notification logs the template bandit beats uniform choice by 0.00174 (0.00126 to 0.00221), Tier A, resting on uniform logged template choice | push-lab at bc55dc0: README.md:6, 18, 29, 63; docs/DECISIONS.md:779 (D080); docs/METHODS.md:790 |
| Comparisons are pre-registered before the simulations run and reported as they come out | docs/SPEC.md:18; docs/DECISIONS.md:199 (D020), 408 (D043) |
| A pre-registered ranking result went the other way: fine ranker click GAUC 0.545 against the two-tower score's 0.598 (C2) | docs/DECISIONS.md:201 (D020); README.md:55 |

Items 5 to 7. All paths are in ope-checks.

| Number or claim | Source |
|---|---|
| A pre-registered recheck of the Open Bandit benchmark | README.md:3, 7 |
| Propositions, statistics and decision rules committed before any outcome of the confirmatory campaigns was computed | README.md:9; obd/PREREGISTRATION.md:58 |
| One campaign to develop on (Men's) and two for the verdicts (All, Women's) | README.md:13; obd/PREREGISTRATION.md:62-63 |
| On the two confirmatory campaigns the published prior is not the distribution the BTS log shows: H1 is `inconsistent` | README.md:24, 68; obd/PREREGISTRATION.md:85; obd/results/all.json and women.json (`h1.label`) |
| Distance 0.53 (0.526 on All, 0.527 on Women's) against a noise floor of 0.11 to 0.14 (0.136, 0.115) | README.md:23; obd/results/all.json and women.json (`h1.d`, `h1.d0`) |
| The IPS estimate pooled over them is 0.974 of the on-policy click rate (0.915 to 1.036 over ten-minute blocks) | README.md:17, 28; obd/results/pooled.json (`quantities["h3.ips"]`) |
| No shortfall is shown | README.md:29, 70; obd/results/pooled.json (`h3.ips.label`) |
| One of up to 8.5% is not excluded: 1 minus the lower end of the interval, 0.915 | README.md:28; obd/results/pooled.json (`quantities["h3.ips"].interval`, lower end 0.9146) |
| Post hoc, on all three campaigns: the standard deviation of the ratio with ten-minute blocks is 1.31 to 1.47 times the one with rows or impressions | README.md:83; obd/posthoc/README.md:34-41; obd/posthoc/results/units.json (`all`, `men`, `women`: `h3.sd_of_blocks_over`) |

Items 8 and 9. All paths are in uplift-checks; RES and PRE are `ranking/RESULTS.md` and `ranking/PREREGISTRATION.md`.

| Number or claim | Source |
|---|---|
| A pre-registered study of how uplift models are compared, on the randomised test sets of Criteo, Lazada and Hillstrom | README.md:3; PRE:1, 5 |
| Nine models tuned by validation R-loss | README.md:39; PRE:8 |
| Fourteen versions of the Qini, uplift and RATE statistics | README.md:40 |
| For eight of those versions, simultaneous intervals over half-samples | README.md:41; PRE:141-143, 171 |
| On Criteo's 4,195,534 test rows the intervals separate 10 of 36 model pairs, on Lazada and Hillstrom none | README.md:25, 28; RES:10, 64 |
| Each deep model, as implemented here, undecided against the best non-deep one on all three | README.md:29; RES:125 |
| 78 of 78 gaps in Table 4 of Liu et al. (2024) on Lazada are smaller than the difference a test set of that size detects with 80% power, the detectable difference taken from our nine models' pairs | README.md:31; RES:159, 162; PRE:217-228 |

Items 10 and 11. All paths are in retrieval-lab.

| Number or claim | Source |
|---|---|
| BM25 retrieval in Go | README.md:3, 5 |
| Lucene's scoring computed from a Bleve index | README.md:5; docs/DECISIONS.md:31-33 (D005); docs/BENCHMARKS.md:33 |
| Six BEIR test sets | README.md:3; docs/BENCHMARKS.md:11-16 |
| nDCG@10 and Recall@100 equal Pyserini's published BM25 numbers to all four decimals | README.md:5; docs/BENCHMARKS.md:7-16, 46-51 |
| The run files reproduce byte for byte from committed checksums | README.md:5, 15; results/bm25-flat.sha256:1-6 |
| Dense retrieval with BGE-base-en-v1.5 on ONNX Runtime | README.md:5; docs/DECISIONS.md:65 (D009); docs/BENCHMARKS.md:86 |
| Exact search | README.md:5; docs/DECISIONS.md:78 (D011); docs/BENCHMARKS.md:86 |
| On six BEIR test sets its nDCG@10 is within 0.0006 of Pyserini's | README.md:5; docs/BENCHMARKS.md:95-100 |
| Within 0.0004 on all but TREC-COVID | README.md:5; docs/BENCHMARKS.md:95-100 (TREC-COVID −0.0006, the others 0.0000 to −0.0004) |
| Comparing every document vector of SciFact and ArguAna with Pyserini's found 28 documents below a cosine of 0.9999 | docs/DECISIONS.md:73 (D010); docs/BENCHMARKS.md:105 |
| Each held Unicode format characters that Pyserini's tokenizer removes and the Go library kept | docs/DECISIONS.md:73 (D010) |

Item 12. All paths are in vecindex.

| Number or claim | Source |
|---|---|
| An HNSW library in Go | README.md:5 |
| Split out of recserve into a module that retrieval-lab imports; recserve has its own packages | docs/DECISIONS.md:7-8 (D001); retrieval-lab at 164ac3a: go.mod:9; recserve at 0344676: go.mod (no vecindex), internal/hnsw, internal/vec |
| The float32 search and the `WriteTo` format kept bit for bit since the first version, over rows that all differ | README.md:7; equal rows get another graph since v0.10.0, at d0906cf: docs/DECISIONS.md:313 (D036) |
| Checked in CI on one configuration by eight SHA-256 values | README.md:7, 68; docs/DECISIONS.md:51 (D006) |
| Recall@10 of 0.9921 at ef 200 on FiQA's 57,638 documents, also with int8 codes steering the search and every candidate rescored exactly | README.md:9 |

### Server-side systems

All paths are in recserve.

| Number or claim | Source |
|---|---|
| A recommendation serving system in Go: retrieval, features and ranking behind one HTTP API | at 0344676: README.md:5; docs/SPEC.md:5, 61 |
| The user encoder run through ONNX Runtime, the ranker's trees in Go | docs/DECISIONS.md:173 (D026); at 0344676: docs/DECISIONS.md:2414 (D210) |
| Item vectors split into shards on replicas over gRPC | README.md:5, 61; docs/DECISIONS.md:372 (D040) |
| A search goes to the next replica when one fails and to a second when the first is slow, at most one hedge per search | README.md:62; docs/DECISIONS.md:390-391 (D041) |
| With one replica of every shard lost, every response equals the one with all replicas healthy | docs/SPEC.md:128; docs/DECISIONS.md:396 (D041) |
| For a replica that goes silent, this holds within the hedge budget | docs/SPEC.md:128; docs/DECISIONS.md:400 (D041) |
| Once five of its calls in a row have ended at the shard deadline it is left out, and tried again with one search a second, while the other replica of its shard answers in time | docs/SPEC.md:96; README.md:115; docs/DECISIONS.md:410, 413, 415 (D041) |
| Model bundles swapped while serving | README.md:21, 73; docs/DECISIONS.md:234 (D031) |
| Every replica prepares the new version | README.md:63; docs/DECISIONS.md:423 (D042) |
| Activation is atomic | README.md:73; docs/DECISIONS.md:234 (D031), 422 (D042) |
| A version is the digest of its files, checked by the gateway and by every replica | README.md:66; docs/DECISIONS.md:469 (D046) |
| Events through Kafka to an ingest consumer that applies them idempotently | README.md:74; docs/DECISIONS.md:289 (D035); docs/SPEC.md:124 |
| User histories and the result cache on Valkey | README.md:5, 75 |
| While Valkey is down the gateway answers from the request's own items | docs/SPEC.md:126, 92; docs/DECISIONS.md:322 (D037) |
| A circuit breaker stops it waiting on Valkey | README.md:76; docs/DECISIONS.md:321, 331 (D037); docs/SPEC.md:92 |
| Once at least half of 100 or more calls in a second fail | docs/SPEC.md:92; docs/DECISIONS.md:336 (D037, revised in M7); README.md:110 |
| Deployed in kind | README.md:49-56, 82; docs/DECISIONS.md:476, 488 (D047) |
| Replicas as a StatefulSet | README.md:82; docs/DECISIONS.md:481 (D047) |
| Gateways with an HPA | README.md:82; docs/DECISIONS.md:482 (D047) |
| Pod Security `restricted` | README.md:82; docs/DECISIONS.md:480 (D047) |
| A NetworkPolicy whose enforcement CI checks | README.md:82; docs/DECISIONS.md:487 (D047); .github/workflows/ci.yml:98-102 |
| At 100 requests/s | docs/DECISIONS.md:486, 491 (D047) |
| Through rolling restarts of the gateways and of the replicas and a bundle swap, no response failed or was degraded | README.md:53; docs/DECISIONS.md:486 (D047); docs/SPEC.md:173; docs/TASKS.md:64 |
| Stage budgets of 100 ms | docs/DECISIONS.md:484 (D047); README.md:112 |
| On one node | docs/DECISIONS.md:488, 495 (D047); README.md:112 |
| Users split between A/B arms by a hash of the experiment's name and the user ID | README.md:29, 68; docs/DECISIONS.md:514 (D049) |
| With an exposure log | README.md:29, 68; docs/DECISIONS.md:517 (D049) |
| Rate and in-flight limits that answer 503 at once | README.md:29, 69; docs/DECISIONS.md:526 (D050) |
| OpenTelemetry traces from the gateway's API through each stage to the replicas' searches | README.md:70; docs/DECISIONS.md:540 (D051) |
| The first ranker, a logistic regression over six features | README.md:67; docs/DECISIONS.md:185, 191 (D027); at 0344676: docs/DECISIONS.md:1728 (D160, trees since) |
| Its bundle carries golden features that the gateway recomputes at load | README.md:67; docs/DECISIONS.md:192 (D027) |
| On 680 held-out users its recall@10 is 0.091 against 0.026 for retrieval order, measured before the rerank (MMR) of that time | README.md:120; docs/DECISIONS.md:191 (D027); at 0344676: docs/DECISIONS.md:1480 (D140, no rerank) |
| Its weight on the vector score is negative | docs/DECISIONS.md:191 (D027) |
| A CPU profile at 400 requests/s put 54% of a replica's CPU in the inner product of exact search | docs/BENCHMARKS.md:501 (54.2%); docs/DECISIONS.md:566-567 (D053) |
| Rewritten in AVX2 with a fixed order of additions | docs/DECISIONS.md:566 (D053); docs/BENCHMARKS.md:503 |
| It takes 4.2 to 5.4 times less time | docs/BENCHMARKS.md:509-510, 518; bench-results/m6/report.md:25 |
| p99 at 400 requests/s fell from 6.90–7.79 ms to 4.27–4.64 ms | docs/BENCHMARKS.md:505, 514 |
| At that rate the gateway's CPU per request is not resolved on this machine | docs/BENCHMARKS.md:516 |

### Backend systems

Paths are in matching-engine, except in the itch-l3 rows at the end, which are in itch-l3.

| Number or claim | Source |
|---|---|
| Limit order book matching engine in Go | README.md:3; docs/DECISIONS.md:5-8 (D001) |
| Price-time priority | README.md:3; docs/SPEC.md:5 |
| REST and WebSocket APIs | README.md:3, 24 |
| One bounded queue per symbol | README.md:25-26, 40 |
| When the queue is full, new orders and cancels get 503; queries and subscriptions wait for room | README.md:40; docs/DECISIONS.md:121 (D020), 145 (D024) |
| Each batch goes to the command log before it is applied | docs/DECISIONS.md:103 (D017); README.md:42 |
| fsync every 10 ms | docs/DECISIONS.md:103 (D017); README.md:42 |
| A helper goroutine runs the fsync beside the matching goroutine | docs/DECISIONS.md:187 (D031); docs/BENCHMARKS.md:103 |
| A crash test kills the engine under load and checks each acknowledged command after restart. There is one such test, `TestKillUnderLoad` | docs/DECISIONS.md:104 (D017); README.md:42; cmd/engine/kill_test.go:190-197 |
| Price levels kept in a red-black tree | docs/DECISIONS.md:25 (D004); README.md:41 |
| Chosen by benchmark over a skip list and a sorted slice | docs/DECISIONS.md:26-27 (D004); bench-results/d004/README.md:30-34 |
| 250 ns against 405 ns at 10,000 levels: red-black tree against skip list, removing one level and adding one near the top | docs/DECISIONS.md:26 (D004); bench-results/d004/README.md:33 (249.5 / 404.7 ns) |
| Open loop: request i is due at t0 + i/rate whatever the replies | docs/DECISIONS.md:181 (D030); docs/BENCHMARKS.md:28 |
| Latency counts from the due time, so a stall is charged to every request it delayed | docs/BENCHMARKS.md:28; docs/DECISIONS.md:182 (D030) |
| A run is valid only if every trade is pushed once and in order | docs/BENCHMARKS.md:30; docs/DECISIONS.md:181 (D030) |
| Checked by gap-free `seq` and by summing a 64-bit hash of each trade | docs/DECISIONS.md:217 (D036) |
| CPU profile: HTTP and decoding take most of the time; the matching goroutine, book included, takes about 10% | docs/BENCHMARKS.md:76, 80 |
| JSON key check: 5.79 µs and 79 allocations before, 0.51 µs and 0 after | docs/BENCHMARKS.md:97, 99 |
| itch-l3: C++20 library and program for Nasdaq TotalView-ITCH 5.0; a full trading day decoded as a gzip stream; the order-by-order book of every symbol rebuilt | README.md:3; docs/SPEC.md:22 |
| itch-l3: decoding and the books on one thread; by default the library allocates nothing after start | itch-l3 at 0562b81: docs/DECISIONS.md:74-79 (D011), 352-354 (D053); at c327361: docs/SPEC.md:87; docs/API.md:53; docs/DECISIONS.md:73 (D011), 79, 85 (D012) |
| itch-l3: criteria tagged before the held-out day's files were decoded, apart from one recorded test on a 2,000,000-byte copy of the main file's start | README.md:3, 49; docs/BENCHMARKS.md:335, 337 |
| itch-l3: 423,285,709 messages of the main market; every execution, cancel, delete and replace named a live order; all 8,415,610 Order Executed messages at the best price of their side | README.md:11, 16; docs/BENCHMARKS.md:341, 345-347 |
| itch-l3: for ten symbols, the top five levels agreed with martinobdl/ITCH and MeatPy after every order message | README.md:11, 17; docs/BENCHMARKS.md:349-353 |
| itch-l3: 7,302,258 messages per second through decoding and the book on the held-out main file, one vCPU of a laptop, `native`, decompression not counted | README.md:3, 19, 25; docs/BENCHMARKS.md:364 |
| itch-l3: p99 of 564 ns per message with every message timed | README.md:3, 28; docs/BENCHMARKS.md:373 |
| itch-l3: on one rented container, charles-cooper/itch-order-book, which keeps no queue of orders, 2.9 times as fast on the 2019-12-30 main file; no difference shown between itch-l3 and groovg/itch-book | README.md:3, 39, 43; docs/BENCHMARKS.md:443, 445 |

### Earlier projects

| Number or claim | Source |
|---|---|
| Each entry is the project's own summary, with its tags on the home page | site:src/content/projects/vault-share.json, backtest-lab.json and local-ledger.json (`summary`, `tags`), traced in site:docs/project-sources/vault-share.md, backtest-lab.md and local-ledger.md |

### Tools

Where each tool appears: site project tags first, then the repositories.

| Number or claim | Source |
|---|---|
| Go | site:src/content/projects/matching-engine.json:9, vault-share.json:10; matching-engine docs/DECISIONS.md:5-8 (D001); vault-share README.md:7 |
| Python | site:src/content/projects/backtest-lab.json:11, push-lab.json:9; backtest-lab docs/DECISIONS.md:3 (D001); push-lab docs/DECISIONS.md:71 (D001) |
| TypeScript | site:src/content/projects/local-ledger.json:11; local-ledger docs/DECISIONS.md:3 (D001); vault-share README.md:7 |
| C++20 | site:src/content/projects/itch-l3.json:10; itch-l3 README.md:3; docs/DECISIONS.md:5-9 (D001) |
| gRPC | recserve README.md:5, 61; go.mod:24 |
| Kafka | recserve README.md:5, 74; go.mod:10 |
| Valkey | recserve README.md:5, 75; go.mod:13 |
| ONNX Runtime | recserve README.md:21, 67; go.mod:14 |
| Kubernetes | recserve README.md:49, 82; docs/DECISIONS.md:476, 488 (D047) |
| Prometheus | recserve README.md:49, 78; go.mod:6 |
| OpenTelemetry | recserve README.md:70; docs/DECISIONS.md:539 (D051); go.mod:17 |
| React | site:src/content/projects/vault-share.json:11, local-ledger.json:12, backtest-lab.json:27; vault-share README.md:7; backtest-lab docs/DECISIONS.md:3 (D001) |
| FastAPI | site:src/content/projects/backtest-lab.json:23; backtest-lab docs/SPEC.md:14; pyproject.toml:11 |
| Electron | site:src/content/projects/local-ledger.json:10; local-ledger docs/DECISIONS.md:3 (D001); package.json:46 |
| SQLite | site:src/content/projects/vault-share.json:103; vault-share README.md:7; backtest-lab docs/DECISIONS.md:97-100 (D018) |
| SQLCipher 4 format | site:src/content/projects/local-ledger.json:13; local-ledger README.md:18; docs/SPEC.md:59, 66 (SQLCipher-compatible, SQLCipher v4 scheme, through better-sqlite3-multiple-ciphers) |
| DuckDB | site:src/content/projects/backtest-lab.json:156; backtest-lab docs/SPEC.md:33; pyproject.toml:10 |
| Parquet | site:src/content/projects/backtest-lab.json:156, push-lab.json:109; backtest-lab docs/SPEC.md:33; push-lab docs/SPEC.md:32, 143 |
| Web Crypto | site:src/content/projects/vault-share.json:13; vault-share docs/DECISIONS.md:7-9 (D002) |
| Argon2id | vault-share README.md:31, 41; local-ledger README.md:18; docs/DECISIONS.md:85-87 (D015) |
| LightGBM | push-lab docs/SPEC.md:42; docs/DECISIONS.md:106 (D008); pyproject.toml:12 |
| faiss | site:src/content/projects/push-lab.json:111; push-lab docs/SPEC.md:38; docs/DECISIONS.md:102-104 (D007); pyproject.toml:11 |
| NumPy | ope-checks README.md:11, 17; pyproject.toml:13 |
| Bleve | retrieval-lab README.md:5; docs/DECISIONS.md:33 (D005); go.mod:6 |
| CMake | itch-l3 README.md:56-65; docs/DECISIONS.md:113-117 (D018), 150-152 (D024) |
| GitHub Actions | site:src/content/projects/backtest-lab.json:144; backtest-lab docs/SPEC.md:35; .github/workflows/data.yml:3-4 |
| This site: Astro | site:docs/SPEC.md:41; site:docs/DECISIONS.md:11-16 (D003); site:README.md:3 |
| This site: hand-written WebGL2 and GLSL | site:docs/SPEC.md:43; site:docs/DECISIONS.md:3-5 (D001), 108-110 (D015); site:src/gl/shaders/background.frag.glsl; site:README.md:3 |

### Where the work sits

| Number or claim | Source |
|---|---|
| Algorithm engineering and server-side systems, with backend development next to them | site:docs/SPEC.md:10; site:docs/DECISIONS.md:166 (D022); the three area sections above |
| Recommendation models and off-policy evaluation | push-lab docs/SPEC.md:11-13; ope-checks README.md:3 |
| Comparisons are registered before the results and reported as they came out | push-lab docs/SPEC.md:18; docs/DECISIONS.md:199 (D020); ope-checks README.md:9; obd/PREREGISTRATION.md:163 |
| A ranking result that went the other way | push-lab docs/DECISIONS.md:201 (D020) |
| A benchmark shortfall that the confirmatory campaigns did not show | ope-checks README.md:7, 28-29, 70 |
| Retrieval, where BM25, exact dense search and fusion are each accepted against a published number | retrieval-lab at 323634b: README.md:3; docs/SPEC.md:5 |
| A recommendation serving system checked under load through rolling restarts and a bundle swap | recserve README.md:53, 82; docs/DECISIONS.md:486 (D047) |
| Every number on this site traces back to a project repository | site:docs/project-sources/, one file per project |
