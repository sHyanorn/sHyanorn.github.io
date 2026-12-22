# Sources: Stream state raised recall@10 where the frozen bundle scored zero

Article: `src/content/articles/where-the-frozen-bundle-scored-zero.mdx`.

All paths are in github.com/sHyanorn/recserve at commit 2286f5a, except in the rows marked 78325c8, which are at commit 78325c8b5ed8ec8f472facfdbea61915fe59fdd1. The rows that start with "Code" cite code at that commit; the row that starts with "arXiv" was read on the paper's abstract page.

| Number | Source |
|---|---|
| M8's question: a bundle trained once and served unchanged, with state from the event stream on top of it: popularity over a sliding window, co-occurrence counted as events arrive, two recency features for the ranker | docs/registration/m8-freshness.md:7 |
| Confirmatory: H1 on Musical_Instruments, its one test read, registered before it: S3 0.0317 against F0 0.0200, +0.0117, 95% interval over users +0.0096 to +0.0137, confirming the registered hypothesis | README.md:17; docs/BENCHMARKS.md:84 |
| The split by whether the event's item has a train event: registered as descriptive, as levels without intervals, for every row | docs/registration/m8-freshness.md:72 |
| Split levels: F0 0.0299 and 0.0000 on Musical_Instruments, 0.0499 and 0.0000 on Video_Games; S3 0.0284 and 0.0386, 0.0105 and 0.0551, "on VG S3 is far below F0 where the item has a train event, and above it elsewhere"; R7 0.0317 and 0.0089, 0.0557 and 0.0266 | docs/BENCHMARKS.md:109 |
| Video_Games: every result exploratory | docs/registration/m8-freshness.md:21, 73 |
| Intervals over users: the primary's and the descriptive differences' | docs/BENCHMARKS.md:99-105; docs/registration/m8-freshness.md:72 |
| Video_Games, all events: S3 0.0375, R7 0.0381; S3 − R7 −0.0006 (−0.0035 to +0.0019) | docs/BENCHMARKS.md:94-95, 104 |
| On a workload requesting then writing the Video_Games test events in time order, the highest rate meeting the condition: 150 recommend requests/s with the state and 300 without | README.md:5 |
| Amazon Reviews 2023, 5-core, timestamp split; the same cut points for both categories | docs/registration/m8-freshness.md:11 |
| arXiv 2403.03952: Hou et al., 2024, which the data's source asks to be cited | Abstract page, v1 submitted 6 Mar 2024, first author Yupeng Hou; the request is in docs/registration/m8-freshness.md, line 14 |
| Test period July 2022 to September 2023 | README.md:48 |
| Musical_Instruments 42,595 test events; Video_Games 43,249 | docs/BENCHMARKS.md:84; docs/registration/m8-freshness.md:12 |
| B1: implicit-feedback ALS on the train split only; the co-occurrence table, the popularity list and the logistic-regression ranker over the six features | docs/registration/m8-freshness.md:27 |
| The state read at the request's time from the events before it: an item's count of events in the window; the 100 items with the highest counts; co-occurrence pairing an event with the user's at most 5 latest events before it; `window_count` from the count and `item_age` from the days since the item's first event | docs/registration/m8-freshness.md:34-39 |
| The window chosen on valid: 30 days for Musical_Instruments, 14 for Video_Games | docs/registration/m8-freshness.md:49; docs/BENCHMARKS.md:86, 112 |
| F0 is B1; S1 takes the state's popular list; S2 also its co-occurrence rows; the popularity reference ranks every item by its window count | docs/registration/m8-freshness.md:57-59, 64; docs/DECISIONS.md:646 |
| S3a and S3: B1s6 and B1s8, rankers retrained on the valid split on features from the state, B1s6 with the six features, B1s8 with `window_count` and `item_age` as well; R7 and R30 rebuilt every 7 or 30 days from every event before the rebuild, carrying B1's ranker | docs/registration/m8-freshness.md:29-30, 60-62 |
| One request per test event through the pipeline in process, every stage budget off, MMR included | docs/registration/m8-freshness.md:55 |
| recall@10 of the request's item over the whole catalog, the history's items left out | docs/registration/m8-freshness.md:68 |
| Video_Games' test split used in M7 and for 18 exploratory configurations, with figures per stratum of the test events, before the registration, so exploratory | README.md:51; docs/DECISIONS.md:666; docs/registration/m8-freshness.md:89 |
| Musical_Instruments chosen by a rule fixed before any of its files was read: among the categories from the same source, the closest to Video_Games by items and ratings, with a test file at least half as large; the source's 5-core statistics page seen before the rule was written | docs/registration/m8-freshness.md:90 |
| Before the read, Musical_Instruments' test file read by the bundle builds for its item IDs and user IDs, and by two tests for its earliest event time only; no test event a request, or a label for a ranker or a choice, before its test run | docs/registration/m8-freshness.md:15; docs/BENCHMARKS.md:114 |
| H1 primary: S3's recall@10 higher than F0's on Musical_Instruments; H2 descriptive, the components and S3 against bundles rebuilt every 7 and every 30 days | docs/registration/m8-freshness.md:19-20 |
| The primary measure: the mean over Musical_Instruments' test events of S3's recall@10 minus F0's, with the 95% percentile interval of a paired bootstrap over users, 1,000 resamples; confirmed if the lower bound is above 0 | docs/registration/m8-freshness.md:69-70 |
| Users resampled because a user's test events share their history | docs/DECISIONS.md:668 |
| The registration committed before any run it governs and not changed after its commit; amendments in a separate file | docs/registration/m8-freshness.md:3; one commit, 3529256, touches the file up to 2286f5a (git log) |
| Interval over events +0.0102 to +0.0131, beside the primary and not used for H1 | docs/BENCHMARKS.md:84; docs/registration/m8-freshness.md:71 |
| R7 0.0242, R30 0.0231; S3 − R7 +0.0075 (+0.0056 to +0.0094); S3 − R30 +0.0086 (+0.0067 to +0.0105); comparisons with rebuilding descriptive | docs/BENCHMARKS.md:95-96, 104-105; docs/registration/m8-freshness.md:72 |
| S3+R30: R_30,k with B1s8's ranker and the sources of S2, a registered condition; 0.0327 on Musical_Instruments; S3+R30 − S3 +0.0010 (−0.0003 to +0.0022), descriptive | docs/registration/m8-freshness.md:63, 72; bench-results/m8/Musical_Instruments/read-1.md:57, 72 |
| 28,609 test events with an item with a train event and 13,986 without on Musical_Instruments; 17,091 and 26,158 on Video_Games | docs/BENCHMARKS.md:109 |
| The target item of 33% of Musical_Instruments' test events and of 60% of Video_Games' has no train event; the overall recall@10 is the mean over the events of both groups | README.md:48; docs/registration/m8-freshness.md:68, 72 |
| Musical_Instruments, all events: F0 0.0200, S1 0.0186, S2 0.0197, S3a 0.0237, S3 0.0317, R7 0.0242, R30 0.0231, popularity reference 0.0155 | docs/BENCHMARKS.md:90-97 |
| Musical_Instruments, with and without a train event: F0 0.0299, 0.0000; S1 0.0278, 0.0000; S2 0.0294, 0.0000; S3a 0.0307, 0.0092; S3 0.0284, 0.0386; R7 0.0317, 0.0089; R30 0.0311, 0.0066; popularity reference 0.0077, 0.0315 | bench-results/m8/Musical_Instruments/read-1.md:48-56, 59 |
| Video_Games, all events: F0 0.0197, S1 0.0247, S2 0.0298, S3a 0.0431, S3 0.0375, R7 0.0381, R30 0.0355, popularity reference 0.0320 | docs/BENCHMARKS.md:90-97 |
| Video_Games, with and without a train event: F0 0.0499, 0.0000; S1 0.0439, 0.0122; S2 0.0500, 0.0166; S3a 0.0150, 0.0615; S3 0.0105, 0.0551; R7 0.0557, 0.0266; R30 0.0563, 0.0219; popularity reference 0.0148, 0.0433 | bench-results/m8/Video_Games/read-2.md:15-23, 26 |
| Code: ALS sees only train users and items; items without train events get zero vectors; B1's vectors come from this function | tools/bundle/build.py:84-87, 99-100, 430-431 |
| Code: the co-occurrence table counted from the train sequences; the popularity list counted from train events | tools/bundle/build.py:433-450 |
| Code: a request's candidates are the union of the hits of vector search, co-occurrence and popularity; the ranker reorders the best of them and MMR picks the response from them | internal/recommend/recommend.go:484, 490, 498, 511, 608-620, 661, 697, 781-790, 715-722 |
| Code: the split by whether an event's item has a train event | internal/recommend/freshness_test.go:597 |
| Code: no logic change in build.py, recommend.go, features.go and set.go from the Musical_Instruments read's commit 6bfdbab to 2286f5a (`git diff 6bfdbab 2286f5a`: recommend.go adds Close and Release, set.go changes a comment) | git diff |
| Code: without a stream state, co-occurrence and popularity come from the bundle's table and list; F0 runs without one | internal/recommend/recommend.go:748-768 (752-753, 764-765); internal/bundle/features.go:17-52; internal/recommend/freshness_test.go:65-77, 171 |
| Code: the shards leave out items whose vector is zero, the in-process shards of the evaluation as well | internal/shard/set.go:36-40, 70-78, 148-155; internal/recommend/recommend_test.go:431-437 |
| Quoted: "Fresh sources change what `popular_score` and `cooc_score` mean to a ranker trained on frozen tables" (D060, the stream state's ranker features) | docs/DECISIONS.md:659 |
| D060 dated 2026-11-14, the registration committed before any run it governs | docs/DECISIONS.md:653; docs/registration/m8-freshness.md:3 |
| Musical_Instruments steps: S1 − F0 −0.0014 (−0.0020 to −0.0008); S2 − S1 +0.0011 (+0.0006 to +0.0016); S3a − S2 +0.0039 (+0.0031 to +0.0048); S3 − S3a +0.0081 (+0.0062 to +0.0099) | bench-results/m8/Musical_Instruments/read-1.md:64-67 |
| Video_Games: S3 − F0 +0.0178 (+0.0152 to +0.0202) | docs/BENCHMARKS.md:101 |
| The parts differ: S1 − F0 −0.0014 on Musical_Instruments and +0.0050 on Video_Games; S3 − S3a +0.0081 and −0.0057; each interval excluding 0 | docs/BENCHMARKS.md:107 |
| The serving protocol committed before its runs, with no pass line | docs/BENCHMARK_PROTOCOL.md:362 |
| One boot of one VM with 4 vCPU | docs/BENCHMARKS.md:51 |
| The load generator on one CPU and every service on the other three | README.md:9 |
| The groups: Video_Games' B1, no window, no state; B1s8, the bundle of S3, window 14 days, its gateway reading the events topic | docs/BENCHMARK_PROTOCOL.md:366; docs/registration/m8-freshness.md:61 |
| The workload: each Video_Games test event in time order, its recommend request, then a write of it; the cache off | docs/BENCHMARK_PROTOCOL.md:368, 370; README.md:19 |
| Three runs of each group at each rate | docs/BENCHMARK_PROTOCOL.md:374, 376 |
| The headline: the highest rate at which each of the three runs is valid and unflagged, with p99 ≤ 50 ms and at most 1% of the recommendations degraded; a run flagged by the noise baseline | docs/BENCHMARK_PROTOCOL.md:372, 376; README.md:5 |
| Each headline found by grid and bisection, the two rates 50 apart at the end | docs/BENCHMARK_PROTOCOL.md:169, 376 |
| 150 recommend requests/s with the stream state, 300 without; with it, at 100, 200, 400 and 800 recommend requests/s, the gateway's median CPU per recommendation 1.79 to 1.91 times as high and median resident memory before load 215 to 246 MB higher | README.md:19 |
| The gate, on the group with the state, before any run: in compose, on the preload, after 2,000 writes and after a swap away and back, test events 0 to 999, 2,000 to 2,999 and 3,000 to 3,999 answered with the items, in order, of the pipeline in process, none degraded | docs/BENCHMARKS.md:72; docs/BENCHMARK_PROTOCOL.md:378 |
| Each result on a bundle trained once; no figure predicts the capacity of a multi-machine deployment | README.md:5; docs/BENCHMARKS.md:316 |
| Video_Games' read 2 stopped by the kernel for memory before any metric; run once more under the amendment | docs/BENCHMARKS.md:114; docs/registration/m8-freshness-amendments.md:11, 15 |
| Quality figures from the pipeline in process; serving figures, three runs per rate on one boot, not compared with M6's or M7's; at 100 recommend requests/s the replicas' CPU per call higher with the state in every run, on both shards, a measurement anomaly of unknown cause | README.md:49 |
| A gateway whose first bundle names a stream window keeps every event in its process unless `-history-retention` is set, and at start reads the events of the bundle's window back from Kafka; without Kafka its state misses the events produced before it started that its preload files do not hold, and the events other gateways receive; a gateway whose first bundle names no window keeps no events | 78325c8: docs/RUNNING.md:135, 201; README.md:50 at 2286f5a; docs/DECISIONS.md:680 at 2286f5a |
| Without `-history-retention` user histories keep every event, with no expiry | 78325c8: docs/RUNNING.md:129, 181 |
| The reads record no environment; per-event ranks not committed; each read's file gives the SHA-256 of each row's rank file | docs/BENCHMARKS.md:82 |
