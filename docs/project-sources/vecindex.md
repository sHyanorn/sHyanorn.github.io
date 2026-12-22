# Sources: vecindex

Content: `src/content/projects/vecindex.json`. Figures: `scripts/figures.ts`.

All paths are in github.com/sHyanorn/vecindex at commit acea6eb (acea6eb488b851445a1a6c157f064812417fba4f), except in rows marked "at 30ece5f:", "at 9d8008e:" or "at 103be56:" (the metrics of v0.9.0), which are at those commits. README, DEC and BENCH are `README.md`, `docs/DECISIONS.md` and `docs/BENCHMARKS.md`; `:n` is a line number. `tsv` is `bench-results/ann/ci-recall.tsv`, whose line n holds the row named.

| Number or claim | Source | Value |
| --- | --- | --- |
| Summary: approximate nearest neighbour search in Go; HNSW searched by cosine, inner product or Euclidean distance over float32 vectors, or by a distance the caller gives, such as one over int8 or binary codes | README:5; at 103be56: README:6, 72-78 | |
| Summary, Metric 1, figure 1: Recall@10 against exact search on FiQA's 57,638 documents, Pyserini's BGE-base-en-v1.5 vectors, one graph, v0.3.0, measured by retrieval-lab (its D038 and D040): 0.9265 at ef 40, 0.9921 at ef 200; int8 codes steering with every candidate rescored exactly 0.9259 and 0.9921 | README:9 | 0.9265, 0.9921, 0.9259, 0.9921 |
| Figure 1 caption: loses 0.0006 at ef 40 and nothing at ef 200 | README:9 (0.9265 − 0.9259; 0.9921 − 0.9921) | 0.0006, 0 |
| Figure 1 caption: the README does not name the machine | README:9 (no machine named) | |
| Summary, Metric 2: inner-product search and `WriteTo` format bit for bit since v0.1.0 (at 103be56: DEC:256, the hashes of D006 unchanged); eight SHA-256 values on one configuration (one graph and query set); against recserve's code at 35a47a2; input, `WriteTo` file, hits of 100 queries in six search settings; CI on amd64 with and without AVX2 and on arm64 | README:7, 68, 79; DEC:51, 53; `.github/workflows/ci.yml`:13, 30-32 | 8 |
| Summary, Problem 3: timed on one thread of one laptop (Problem 3: under a protocol committed before the first timed pass); QPS at Recall@10 of 0.90 and 0.95 0.76 to 1.11 times those of hnswlib called from Python, on three datasets; Problem 3: two changes accepted under a rule fixed before they were timed, from 0.63 to 0.87 times, in slots with hnswlib as the only other library | at 9d8008e: README:10, 84, 86, 93, 97, 101; DEC:137 (D016), 146 (D017), 149-151, 163 (D018); BENCH:383 | 0.76, 1.11, 0.63, 0.87 |
| Problem 3: hnswlib called from Python, one query per call, its times including that call's cost, as in ann-benchmarks; coder/hnsw timed on nytimes-256-angular at M 16 only, recall 0.90 not reached | at 30ece5f: README:10, 86, 94 | |
| Metrics note: the timed benchmark against hnswlib, faiss and coder/hnsw ran on one vCPU of one laptop under WSL 2; its figures do not carry to other CPUs | at 30ece5f: README:84, 123 | |
| Limit 2 title: four pilots before any timing | DEC:117-121; at 30ece5f: DEC:125 | 4 |
| Summary: ef is the size of the search's result list; larger is slower and finds more | README:60 | |
| Tags: Go / Nearest neighbour search / HNSW / AVX2 assembly / Quantization | go.mod; README:5, 8; vec/dot_amd64.s; DEC:67 (D009, int8 codes), 75 (D010) | |
| Metric 3: `Dot` and `Dot32` equal their fixed-order definitions to the bit for lengths 0 to 300, in Go and AVX2 and FMA assembly, and under fuzzing on random lengths and values | README:8, 68; DEC:34, 40 | 0 to 300 |
| Metric 4, figure 2: Recall@10 on CI's synthetic set, 10,000 rows and 200 queries of 32 values; 1.0000 from ef 400 at M 16 and from ef 120 at M 32 | tsv:8-10, 15-19; DEC:92 (D012); bench/cmd/annbench/ci.go:16 | 1.0000 |
| Metric 4, figure 2 caption: CI writes the file again and fails if it differs; GitHub's ubuntu-latest runner; SHA-256 of the returned IDs included | `.github/workflows/ci.yml`:39, 53-56; DEC:92 | |
| Figure 2: every value drawn | tsv:2-19 (M 16 ef 10 to 800: 0.6235, 0.7940, 0.9270, 0.9845, 0.9955, 0.9990, 1.0000 ×3; M 32: 0.7625, 0.9085, 0.9830, 0.9990, 1.0000 ×5) | as listed |
| Figure 2 caption: M is the links per node on layers 1 and up, 2M on layer 0; efConstruction is the result list size of the searches that insert a node | hnsw/hnsw.go:25-26 | |
| Figure 2 and Metrics note: efConstruction 500, seed 1, one goroutine | tsv:1-19 (column `ef_construction`); bench/cmd/annbench/ci.go:26; bench/ann/index.go:59 | 500, 1, 1 |
| Figure 2 and Metrics note: a returned row counts when its distance is within 0.001 of the 10th true distance, ann-benchmarks' `knn` rule | BENCH:19 | 0.001 |
| Figure 3: the example of the README at acea6eb, checked by `go test` (README:60; the README at 103be56 has another); four rows; seed 1, one goroutine; `WriteTo`, read back; query (1, 0), k 2, ef 100, node 0 skipped; prints node 1 at 0.8 and node 2 at 0.0 | README:33-58, 60; hnsw/example_test.go:13-38 | |
| Figure 3: the inner products drawn for nodes 0 and 3, 1 and −1 | hnsw/example_test.go:14-19, 33 (rows (1, 0) and (−1, 0) against the query (1, 0)) | 1, −1 |
| Figure 3 caption: `go test` checks the output; CI's amd64 and arm64 runners | README:60; `.github/workflows/ci.yml`:13, 28 | |
| Figure 3 caption: a skipped node stays in the traversal and out of the results | README:60; DEC:22 | |
| Words inside the figures: "FiQA, Recall@10 against exact search" / "float32 search" / "int8 codes steer the search, exact rescoring" / "ef 40" / "ef 200" / "Recall@10, vecindex v0.3.0, one graph" / "Synthetic set of CI, Recall@10 against ef" / "M 16" / "M 32" / "Recall@10, efConstruction 500, seed 1" / "README example: search for (1, 0), k 2, ef 100, node 0 skipped" / "returned" / "skipped" / "not returned" / "first hit, 0.8" / "second hit, 0.0" / "inner product with the query" | as the figure rows above | |
| Metrics, report link: README | README.md | |
| Problem 1: recserve and retrieval-lab use the same two packages; Go does not let another module import `internal/`; retrieval-lab held a copy; one module gives both one version to import, each at a pinned version | DEC:7-8 (D001) | |
| Problem 2: v0.1.0 is recserve's `hnsw` and `vec` at 35a47a2, unchanged but for an import path and a package comment | DEC:7 (D001) | |
| Problem 2: v0.2.0 a second format that `View` searches in place, such as from a mapped file; v0.3.0 int8 and sign-bit codes and `SearchFunc` | README:10, 62, 64; DEC:60-62 (D008), 67-69 (D009), 75-77 (D010), 82-84 (D011) | |
| Problem 2: the AVX2 and FMA kernels equal their fixed-order definitions to the bit, for vector lengths 0 to 300 and under fuzzing | README:8; DEC:34, 40 | 0 to 300 |
| Problem 3: benchmark against hnswlib, faiss's HNSW and coder/hnsw on glove-100-angular, nytimes-256-angular, yandex-200-cosine, one thread of one laptop; protocol committed before the first timed pass; later changes recorded with their reason | BENCH:3, 9-13; DEC:113, 117-121; at 30ece5f: README:84 | |
| Architecture: `Build` with M, efConstruction and a seed; one-goroutine build reproducible | README:40, 84; DEC:24 (D002 point 10) | |
| Architecture: the graph holds int32 neighbour lists and levels, not the vectors | DEC:26 (D002 point 12); README:87 | |
| Architecture: `WriteTo` and `Read`, format pinned since v0.1.0, for inner-product graphs only (at 103be56: hnsw/io.go:71-76; README:166); `WriteAligned` and `View` in place, the arrays being the bytes of the buffer | README:7, 62; DEC:62 (D008); hnsw/io.go:26, 32, 77, 120 | |
| Architecture: `Search` scores by `vec.Dot32`, or by `vec.L2Sq32` for Euclidean distance, both in a fixed order in Go and AVX2 assembly; by cosine, inner product or L2; ties to the lower ID | README:60, 68; hnsw/hnsw.go:168, 412; DEC:38 (D004); at 103be56: hnsw/hnsw.go:36-50, 295-303, 662-665; vec/l2.go:5-13; DEC:256 (D029), 302 (D035) | |
| Architecture: `SearchFunc` with the caller's distance; `DotInt8` over int8 codes, `Hamming` over sign bits in `vec/codes.go` | README:64; hnsw/func.go:27; vec/codes.go:108, 143 | |
| Architecture: `hnsw/hash_test.go` holds eight SHA-256 values; `bench/` a nested module with a Python runner for hnswlib and faiss | DEC:51 (D006), 92 (D012); bench/py/annbench.py | |
| Decision D001 | DEC:5-8 | |
| Decision D006: 5,000 vectors of 50 values, M 16, efConstruction 200, seed 1, one goroutine; eight values; ef 10, 50, 100, 400 and two filtered searches; never updated; one node in a hundred, 4 queries; no other test of the package fails | DEC:51-52 | |
| Decision D004 | DEC:38-39, 41 | |
| Decision D009: one byte per dimension from its range, rounded to nearest; int16 query, where faiss keeps it in float; integer sum, exact, any order; kernel equals Go by construction; orders rows as the decoded inner product up to the query's rounding | DEC:69-70, 72 | |
| Decision D011: copies of two functions taking the distance as a function; float32 path and hashes unchanged; test ties the copies; ef at least the node count returns every node reachable on layer 0 from where the search starts and not skipped, as long as dist returns no NaN; `StronglyConnected` | DEC:84-86, 88; README:64, 68 | |
| Limit 1: pruning can remove every link to a node, as in hnswlib and faiss; 3 of 3,000 unreachable with M 4; identical vectors much worse, most copies may never be found; `StronglyConnected` | README:85; hnsw/hnsw_test.go:173-175; DEC:84 | 3 of 3,000 |
| Limit 2: pilot rule, at least 5 of 6 passes per ef valid, their QPS within 5% of each other (BENCH:59); first pilot failed on single spikes, the rule moved to the mean of a pass's sentinels; second started minutes after other jobs, a slot now waits for a quiet load; third failed from a quiet start, QPS rose pass by pass at ef 40, the first timed pass at ef 40 slowest in all three (DEC:120); 30 s untimed preheat, passes of at least 10 s; with these the fourth pilot passed | BENCH:39-44, 59; DEC:114, 117-121; at 30ece5f: DEC:125 | |
| Limit 3: no insertion or deletion; one-goroutine build only reproducible; an `Index`'s file without vectors, `Index.WriteTo` and `Read` for inner product only, `Read` checking count and dimension, `View` the rows' CRC-32 (at 103be56: README:125, 166; docs/REFERENCE.md:149-160); a query of another dimension makes `Search` panic, NaN not rejected | README:83-88; the query sentence at 28316c6: README:188 | |
