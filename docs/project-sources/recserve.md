# Sources: recserve

Content: `src/content/projects/recserve.json`. Figures: `scripts/figures.ts`.

All paths are in github.com/sHyanorn/recserve at commit 9b17c17, except the parts marked 78325c8, which are at commit 78325c8b5ed8ec8f472facfdbea61915fe59fdd1, and the parts marked 0344676, which are at commit 03446768f5c0e7964b88d77454abe39a4e0489b7 (0.5.0), and the parts marked 267612f, which are at commit 267612f1648564e28177c200ebc37580acd8b56e (0.6.1).

| Number or claim | Source |
|---|---|
| Summary: what it is, for whom, and the new items bought over the best of three simple methods | 267612f: README.md:5 (from a shop's orders, in Go, over HTTP), 7 (8% to 16% at three Amazon categories, reviews counted as orders, as many at a fourth, BM25 0.4% ahead at a supermarket and 20% at a grocery on orders used before), 18, 28 (for teams that log orders and run their own services) |
| Tags: Go / Recommender systems / gRPC / Kafka / Kubernetes | README.md:3 (Go, recommendation serving), 5 (gRPC, Kafka), 49-56 (kind); go.mod |
| Demo, first figure, description: Chart of the kind check at 100 requests/s. Responses that failed or were degraded: as deployed, 0 of 15,000; … | docs/DECISIONS.md:496 (D047 point 8), 503 (D047 measured 4); docs/DECISIONS.md:392 (D041 point 1, the 30 s default) |
| Demo, first figure, caption: The kind check of 11 November 2026, with stage budgets of 100 ms … | docs/DECISIONS.md:494 (D047 point 6), 496 (D047 point 8), 503 (D047 measured 4); docs/DECISIONS.md:392 (D041 point 1); 267612f: docs/DECISIONS.md:507 (D047, the date), 516 |
| Demo, second figure, description: Range chart, before and after the inner product moved to AVX2, three runs each, in ms. p99 at 200 requests/s: … | docs/BENCHMARKS.md:514-527 |
| Demo, second figure, caption: Before and after the inner product of exact search moved to AVX2, in November 2026 … | docs/BENCHMARKS.md:516, 518-527; docs/DECISIONS.md:578 (D053); 267612f: docs/BENCHMARKS.md:953 (M6, 2026-11-11), 1024-1028 |
| Demo, third figure, drawn from README's table: new items bought of those shown, recserve over the best of three simple methods, with 95% intervals | 267612f: README.md:12 (supermarket −0.4%), 13 (health +16%), 14 (groceries +14%), 15 (sports −0.5%), 16 (pets +8%), 18 (grocery −17%) |
| Demo, third figure, caption: reviews counted as orders, the version of each row, what the intervals are for | 267612f: README.md:7 (reviews), 20 (other customers of the same shops and weeks), 22 (the Amazon rows are 0.6.1's, the rule was for 0.6.0, the grocery was not counted again) |
| Words inside the figures: Figure 1: "The kind check at 100 requests/s" / "responses failed or degraded" / "as deployed" / "0 of 15,000" … | as the three captions above |
| Metric: +8% to +16%; level at a fourth category; BM25 0.4% ahead at a supermarket, 20% at a grocery on orders used before | 267612f: README.md:7, 12-18; docs/BENCHMARKS.md:62 (+15.5%, +13.7%, +7.7%, level at Sports_and_Outdoors) |
| Metric: 1,100 requests a second, 550 with a window of 14 days and an event after each request, 25,612 items | 267612f: README.md:105; docs/BENCHMARKS.md:25, 146, 148; docs/RUNNING.md:12 (what the window follows) |
| Metric: 1 of 49,500 answers lacked items with one of a shard's two replicas killed | 267612f: README.md:106; docs/BENCHMARKS.md:893 (F1, three runs) |
| Metric: 1,000,000 made-up items at 1,000 requests a second on 8 vCPUs, p90 at most 6.45 ms, with approximate search | 267612f: README.md:107; docs/BENCHMARKS.md:24 |
| Metrics, note: shared CPUs, VMs not compared, the dates, exact search at 0.2 to 0.5 ms | 267612f: docs/BENCHMARKS.md:3 (every service shares the VM's CPUs, VMs not compared), 881-887 (2026-11-12, 275 requests/s at 27), 24 and 25 (December 2026), 34 and 872-879 (0.196 and 0.481 ms, no need for shards or HNSW) |
| Metrics, report link: Benchmarks | docs/BENCHMARKS.md (the file's title) |
| Problem: A shop has its orders … For a system that trains itself … take Gorse | 267612f: README.md:5, 28, 30; docs/SPEC.md:5 |
| Problem: The goal is behaviour that a test can state … | docs/SPEC.md:116; docs/DECISIONS.md:427 (D042 point 1); docs/SPEC.md:129 (property 12), 127 (property 10), 125 (property 8); README.md:115 |
| Problem: the two images and the first command | 267612f: README.md:43-45 |
| Problem: What it does not do | 267612f: README.md:128 (sales, A/B test), 129 (an item without a purchase), 24 (small shops where few products have seven buyers), 131 (no TLS, no authentication on the admin port or the replicas), 94 (requests fail 4 to 5 seconds); bench-results/outages/weekly.txt (4.1 to 4.7 s with about 700,000 lines) |
| Architecture, labels: bundle: model bundle / bundleSub: version is the digest of its files / gateway: gateway / gatewaySub: HTTP … | README.md:66 (digest), 3 and 71 (HTTP API, per-stage deadlines), 61-62 (replicas, failover, one hedge), 115 (ejection), 74 (ingest), 75-76 (Valkey, breaker); docs/SPEC.md:55 (keyed by user), 97 (ejection) |
| Architecture, description: The gateway (`cmd/gateway`) loads a model bundle, whose version is the digest of its files, and answers `POST … | README.md:5, 49, 60-63, 66-68, 71, 73-76, 115; docs/SPEC.md:49-66, 71, 84, 95, 97, 103; docs/DECISIONS.md:194 (candidates without the seen items), 427-428 (D042); internal/recommend/recommend.go:465-486 (seen items dropped before the ranker); 0344676: docs/SPEC.md:61; docs/DECISIONS.md:1480 (D140, no rerank) |
| Decision: A deadline per stage, and a reason for every fallback | docs/DECISIONS.md:213-215, 217 (D029 points 1 to 3 and 5); docs/SPEC.md:95 |
| Decision: Failover at once, hedges on a budget | docs/DECISIONS.md:393-397 (D041 points 2 to 6, 2.5 ms in point 4), 402 (rationale), 412 (hedge delay, M6), 415-416, 418, 420 (outlier detection, M7); docs/SPEC.md:97 |
| Decision: A response never mixes two versions | docs/DECISIONS.md:427-428, 430 (D042 points 1, 2 and 4); 78325c8: docs/RUNNING.md:193 (the version each gateway serves and one more); docs/DECISIONS.md:447 (D042, amended 2026-11-22), 704, 710 (D063) |
| Decision: A ranker checked when its bundle loads | docs/DECISIONS.md:188-190, 192, 194-196 (D027); 267612f: docs/DECISIONS.md:205 (512 at most), 1730, 1734 (D160, 300 trees, a linear score under 500 requests); docs/SPEC.md:208 |
| Decision: kind checks behaviour, with budgets of 100 ms | docs/DECISIONS.md:494 (D047 point 6), 505 (rationale), 506 (limits); 267612f: docs/DECISIONS.md:506-524 (D047; 524: 0.133%, 9.91 ms); docs/SPEC.md:85-89 (5 to 30 ms) |
| Challenge: Gateways that kept dialing the old address | docs/DECISIONS.md:392 (D041 point 1), 401 (D041 measured), 496 (D047 point 8); 267612f: docs/DECISIONS.md:1985-1989 (D177) |
| Challenge: A hand-written HNSW that failed its latency criterion | docs/DECISIONS.md:46 (D007, pure Go), 102-103 (D016); docs/BENCHMARKS.md:79, 441 (fails as written, no threshold changed), 633, 643, 647-648; docs/DECISIONS.md:200, 205 (D028); README.md:98 |
| Challenge: A list that told one customer what another had bought | 267612f: CHANGELOG.md:9 (64%, 88%, 66% before; 24%, 9%, 0% now, as with the best sellers), 12 (what more than five others bought); README.md:34; docs/BENCHMARKS.md:51-54 (3.4% to 12.0% at Amazon); docs/DECISIONS.md:4345 (D420) |
| Challenge: An idle Kafka that used two thirds of a CPU | docs/BENCHMARKS.md:508; docs/DECISIONS.md:368 (D039); 267612f: deploy/compose.yaml:88-94 (every 2 s until healthy, then every 10 minutes) |
