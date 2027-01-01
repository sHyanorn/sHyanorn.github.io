# Sources: vecindex

Content: `src/content/projects/vecindex.json`. Figures: `scripts/figures.ts`.

All paths are in github.com/sHyanorn/vecindex at commit acea6eb (acea6eb488b851445a1a6c157f064812417fba4f), except in rows marked "at 30ece5f:", "at 103be56:" (the metrics of v0.9.0) or "at d0906cf:" (v0.12.0), which are at those commits. README, DEC and BENCH are `README.md`, `docs/DECISIONS.md` and `docs/BENCHMARKS.md`; `:n` is a line number. `tsv` is `bench-results/ann/ci-recall.tsv`, whose line n holds the row named.

| Number or claim | Source | Value |
| --- | --- | --- |
| Summary: what it is, the metrics, a distance you compute; 0.80 to 1.61 times hnswlib's queries per second on one thread of v0.11.0, four datasets, recall 0.90 and 0.95, a server without AVX-512 | at d0906cf: README:6, 8, 106 | 0.80 to 1.61 |
| Metric 3, figure 1: Recall@10 against exact search on FiQA's 57,638 documents, one graph, measured by retrieval-lab with v0.3.0: 0.9265 at ef 40, 0.9921 at ef 200; int8 codes steering with every candidate rescored exactly 0.9259 and 0.9921 | at d0906cf: docs/REFERENCE.md:345 | 0.9265, 0.9921, 0.9259, 0.9921 |
| Figure 1 caption: loses 0.0006 at ef 40 and nothing at ef 200 | README:9 (0.9265 − 0.9259; 0.9921 − 0.9921) | 0.0006, 0 |
| Metric 4, Architecture: one seed on one goroutine gives the same graph, file and hits; eight SHA-256 values (the input, the `WriteTo` file, hits of 100 queries in six search settings); CI on amd64 with and without AVX2 and on arm64 | DEC:51 (D006), 53; at d0906cf: README:17; docs/REFERENCE.md:334; hnsw/hash_test.go:71, 83, 90-107; `.github/workflows/ci.yml`:15, 46, 52-53 | 8 |
| Metric 1, figure 3: the ratios, with their range over the passes; v0.11.0 and hnswlib v0.9.0 on an AMD EPYC 7713; glove at 0.90 void | at d0906cf: README:8, 152-161; BENCH:903, 909-918 | as listed |
| Metrics note: how hnswlib is called; 1.05 to 1.17 on sift and glove on a second server with AVX-512; a third machine that other programs shared, v0.12.0 1.17 to 1.66 and v0.11.0 0.86 to 1.11; the machine of `store`'s figures; no figure carries to other CPUs | at d0906cf: README:161, 168-175; docs/REFERENCE.md:343; bench-results/ann/store/README.md:5 | 1.05 to 1.17; 1.17 to 1.66; 0.86 to 1.11 |
| Metric 2: 1.2 to 1.5 ms a search among 100,000 documents of 384 values in `store`, 0.9955 of the ten nearest | at d0906cf: README:61; bench-results/ann/store/README.md | 1.2 to 1.5 ms, 0.9955 |
| Limit 2 title: four pilots before any timing | DEC:117-121; at 30ece5f: DEC:125 | 4 |
| Figure 1 caption: ef is the number of candidates a search keeps; larger finds more and is slower | at d0906cf: README:101 | |
| Tags: Go / Nearest neighbour search / HNSW / AVX2 assembly / Quantization | go.mod; README:5, 8; vec/dot_amd64.s; DEC:67 (D009, int8 codes), 75 (D010) | |
| Problem 2: the kernels equal their fixed-order definitions to the bit for lengths 0 to 300, and under fuzzing | README:8, 68; DEC:34, 40; at d0906cf: DEC:483 (D045, AVX-512) | 0 to 300 |
| Figure 2: Recall@10 on CI's synthetic set, 10,000 rows and 200 queries of 32 values; the file is the same at d0906cf | tsv:8-10, 15-19; DEC:92 (D012); bench/cmd/annbench/ci.go:16 | as listed |
| Figure 2 caption: CI writes the file again and fails if it differs, the SHA-256 of the returned IDs included | `.github/workflows/ci.yml`:39, 53-56; DEC:92 | |
| Figure 2: every value drawn | tsv:2-19 (M 16 ef 10 to 800: 0.6235, 0.7940, 0.9270, 0.9845, 0.9955, 0.9990, 1.0000 ×3; M 32: 0.7625, 0.9085, 0.9830, 0.9990, 1.0000 ×5) | as listed |
| Figure 2: efConstruction 500, seed 1, one goroutine | tsv:1-19 (column `ef_construction`); bench/cmd/annbench/ci.go:26; bench/ann/index.go:59 | 500, 1, 1 |
| Figure 3 caption: the fastest measured setting that reaches the recall, where the 0.80 and the 1.61 come from; 1.05 to 1.12 at the same settings; 289,761 to 1,183,514 rows | at d0906cf: README:156-159, 167-168; BENCH:932-934; DEC:474 (D044) | 1.05 to 1.12 |
| Words inside the figures: "FiQA, Recall@10 against exact search" / "float32 search" / "int8 codes steer the search, exact rescoring" / "ef 40" / "ef 200" / "Recall@10, vecindex v0.3.0, one graph" / "Synthetic set of CI, Recall@10 against ef" / "M 16" / "M 32" / "Recall@10, efConstruction 500, seed 1" / "Queries per second over hnswlib's, one thread, v0.11.0" / "recall@10 of 0.90" / "recall@10 of 0.95" / "void, passes too far apart" / "times hnswlib v0.9.0, range over the passes" | as the figure rows above | |
| Metrics, report link: README | README.md | |
| Problem 1: what it is for, `store` and `hnsw`, no cgo, and what to take in place of it | at d0906cf: README:6, 8, 10, 16, 19, 59-60 | |
| Decision D001: Go does not let another module import `internal/`; retrieval-lab held a copy | DEC:7-8 (D001) | |
| Problem 1: the install command | at d0906cf: README:26 | |
| Problem 2: a build on one goroutine gives the same graph, file and hits on amd64 and arm64 | at d0906cf: README:17 | |
| Architecture: `Build` with M, efConstruction and a seed; one-goroutine build reproducible | README:40, 84; DEC:24 (D002 point 10) | |
| Architecture: the graph holds int32 neighbour lists and levels, not the vectors | DEC:26 (D002 point 12); README:87 | |
| Architecture: `WriteTo` and `Read`, format pinned since v0.1.0, for inner-product graphs only (at 103be56: hnsw/io.go:71-76; README:166); `WriteAligned` and `View` in place, the arrays being the bytes of the buffer | README:7, 62; DEC:62 (D008); hnsw/io.go:26, 32, 77, 120 | |
| Architecture: `Search` scores by `vec.Dot32`, or by `vec.L2Sq32` for Euclidean distance, both in a fixed order in Go and in AVX2 and AVX-512 assembly; by cosine, inner product or L2; ties to the lower ID | README:60, 68; hnsw/hnsw.go:168, 412; DEC:38 (D004); at 103be56: hnsw/hnsw.go:36-50, 295-303, 662-665; vec/l2.go:5-13; DEC:256 (D029), 302 (D035); AVX-512, and the label "assembly or Go", at d0906cf: DEC:483 (D045); vec/avx512_amd64.s | |
| Architecture: `SearchFunc` with the caller's distance; `DotInt8`, `Hamming`; a `Mutable` takes inserts and deletes while searches run, and `store` holds one | README:64; hnsw/func.go:27; vec/codes.go:108, 143; at d0906cf: README:14, 128; docs/REFERENCE.md:29 | |
| Decision D001 | DEC:5-8 | |
| Decision D006: 5,000 vectors of 50 values, M 16, efConstruction 200, seed 1, one goroutine; eight values; ef 10, 50, 100, 400 and two filtered searches; never updated; one node in a hundred, 4 queries; no other test of the package fails | DEC:51-52 | |
| Decision D004 | DEC:38-39, 41; at d0906cf: DEC:483-489 (D045, AVX-512 without FMA in the same order) | |
| Decision D009: one byte per dimension from its range, rounded to nearest; int16 query, where faiss keeps it in float; integer sum, exact, any order; kernel equals Go by construction; orders rows as the decoded inner product up to the query's rounding | DEC:69-70, 72 | |
| Decision D011: copies of two functions taking the distance as a function; float32 path and hashes unchanged; test ties the copies; ef at least the node count returns every node reachable on layer 0 from where the search starts and not skipped, as long as dist returns no NaN; `StronglyConnected` | DEC:84-86, 88; README:64, 68 | |
| Limit 1: pruning can remove every link to a node, as in hnswlib and faiss; 3 of 3,000 unreachable with M 4; `StronglyConnected`; nearly equal vectors much worse, a quarter to a third of the rows in groups of 300 hidden from every search; copies of one vector all found since v0.10.0 | README:85; hnsw/hnsw_test.go:173-175; DEC:84; at d0906cf: docs/REFERENCE.md:135, 151; README:187-188; DEC:313 (D036) | 3 of 3,000 |
| Limit 2: pilot rule, at least 5 of 6 passes per ef valid, their QPS within 5% of each other (BENCH:59); first pilot failed on single spikes, the rule moved to the mean of a pass's sentinels; second started minutes after other jobs, a slot now waits for a quiet load; third failed from a quiet start, QPS rose pass by pass at ef 40, the first timed pass at ef 40 slowest in all three (DEC:120); 30 s untimed preheat, passes of at least 10 s; with these the fourth pilot passed | BENCH:39-44, 59; DEC:114, 117-121; at 30ece5f: DEC:125 | |
| Limit 3: one machine; arm64 without assembly, 0.74 to 0.76 of hnswlib and 0.35 to 0.39 of FAISS; an inner-product graph can miss most of the best rows; p99 1.3 to 1.8 times hnswlib's; no insertion or deletion in an index from `Build`; a query of another dimension panics, NaN not refused | at d0906cf: README:6, 13, 122, 126-128, 176, 183, 185 | as listed |
