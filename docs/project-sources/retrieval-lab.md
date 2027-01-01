# Sources: retrieval-lab

Content: `src/content/projects/retrieval-lab.json`. Figures: `scripts/figures.ts`.

All paths are in github.com/sHyanorn/retrieval-lab at commit 3322c11, except in the rows marked 9195dc3, which are at commit 9195dc3, the parts marked 62ee224, which are at commit 62ee224 (S2: BM25 multifield and cross-encoder reranking), and the parts marked 5fa0107, at commit 5fa01075afdd7d6146209ae4f47d3132feeee721, and the parts marked 5b62fa5, at commit 5b62fa52eb7e21b06f8b5232c6c15a128ec5d7ce (gate-v0.5.0).

| Number or claim | Source |
|---|---|
| Summary: what the gate decides and its three verdicts; hybrid search beat BGE-base alone on none of seven datasets | 5b62fa5: README.md:5, 11, 87 |
| Tags: Go / Information retrieval / BM25 / Dense retrieval / Reranking / BEIR | README.md:3, 5; 62ee224: README.md:5 (Reranking) |
| Demo, first figure, description: Dot chart of nDCG@10 on six BEIR test sets: Pyserini's published BM25, this project's BM25 and Bleve's own … | docs/BENCHMARKS.md:53-58, 83-88 |
| Demo, first figure, caption: nDCG@10 on six BEIR test sets. This project's BM25, Lucene's scoring computed from a Bleve index, equals … | README.md:5; docs/BENCHMARKS.md:40, 53-58, 78, 83-88 |
| Demo, second figure, description: Dot chart of nDCG@10 of BGE-base-en-v1.5 with exact search minus Pyserini's flat condition, with the … | docs/BENCHMARKS.md:102-107; docs/SPEC.md:41 |
| Demo, second figure, caption: nDCG@10 of BGE-base-en-v1.5 with exact search, minus Pyserini's flat condition: 0.0000 on ArguAna and … The tolerance was committed with the first BGE results | docs/BENCHMARKS.md:102-107; README.md:5; docs/SPEC.md:41; 5b62fa5: docs/SPEC.md:59 |
| Demo, third figure, description: Chart of the lowest cosine between a document vector of this project and Pyserini's, on a scale of one minus … | docs/DECISIONS.md:73 (D010); docs/BENCHMARKS.md:118-119 |
| Demo, third figure, caption: How a document is encoded was read off Pyserini's own vectors, which it publishes without the command that … | docs/DECISIONS.md:72-73 (D010); docs/BENCHMARKS.md:118-119 |
| Words inside the figures: Figure 1: "BM25, nDCG@10 on six BEIR test sets" / "Pyserini, published" / "this project" / "Bleve's own BM25" … | as the three captions above |
| Metric: 6 of 6 / label: BEIR test sets on which BM25's nDCG@10 and Recall@100 equal Pyserini's published values to … | README.md:5; docs/BENCHMARKS.md:53-58; 5b62fa5: README.md:102 |
| Metric: 1 of 180, against 109 by a rule of no large drop | 5b62fa5: README.md:7; docs/GATE.md:70 |
| Metric: 1.0% and 98% with 100 of Wayfair's queries, 0.6% and 85% on Amazon's | 5b62fa5: README.md:9; docs/GATE.md:114, 117, 123-127 |
| Metric: 0 of 7, lower on NQ, FiQA, ArguAna and SCIDOCS, no significant difference on three | 5b62fa5: README.md:87 |
| Metrics, note: nDCG@10; the rule before Wayfair's data, Amazon's looked at; the tolerance before any BM25 result; exact search within 0.0006, fusion within 0.005; one machine each | 5b62fa5: README.md:9, 40, 102; docs/GATE.md:106-107; docs/DECISIONS.md:27 (D004), 85-86 (D012); 62ee224: docs/BENCHMARKS.md:3, 640 |
| Metrics, report link: README | README.md, at 5b62fa5 |
| Problem: A team changes its search engine … the rules of the gate | 5b62fa5: README.md:5, 7, 59-64, 69-75; docs/GATE.md:55-62 |
| Problem: Hybrid search … gte on five of seven, lost on SCIDOCS; MiniLM on NQ only, lost on four; 0.726 s and 6.807 s a query on NQ; parts checked against published numbers | 5b62fa5: README.md:87, 89, 95-96, 102; docs/SPEC.md:10, 23 |
| Summary: the install command of the gate | 5b62fa5: README.md:18 |
| Problem: A pre-registered study … HNSW, eight models | 5b62fa5: README.md:98, 100, 101; docs/STUDY.md:12-16, 22-29, 97-149 |
| Architecture, labels: data: BEIR data / dataSub: six test sets and NQ, by SHA-256 / bm25: BM25 / bm25Sub: Bleve index, Lucene's scoring / … / runsSub: TREC format, top 1000 or top k / rerank: reranking / rerankSub: MiniLM and gte on ONNX Runtime | 62ee224: scripts/data.sha256:8 (NQ); Makefile:91-92 (NQ by `make data`); README.md:20 (the reranking node of the README's diagram); anchorsSub "Pyserini's and BEIR's published values": docs/SPEC.md:92, results/anchors-rerank.tsv; docs/SPEC.md:84 (MiniLM and gte on ONNX Runtime); cmd/rerank/main.go:1-23 (reranked runs of the top k). Earlier labels: README.md:5, 15; docs/BENCHMARKS.md:7, 36, 40, 93, 112; docs/DECISIONS.md:33 (D005), 78 (D011); docs/SPEC.md:17 (TREC run files) |
| Architecture, description: `scripts/data.sh` downloads the BEIR datasets … | 62ee224: scripts/data.sh:1-9; cmd/bm25/main.go:6-7; cmd/rerank/main.go:1-23; cmd/table/main.go:54; docs/SPEC.md:84; README.md:5, 15; docs/BENCHMARKS.md:36, 40, 93, 112, 117-119; docs/DECISIONS.md:13 (D002), 20 (D003), 78 (D011); cmd/table/dense.go:51-63; 5b62fa5: README.md:5, 53-58 (`cmd/gate`) |
| Decision: The anchors and the tolerance come first | docs/DECISIONS.md:27-28 (D004); docs/SPEC.md:28, 30 |
| Decision: Metrics in Go, checked against trec_eval | docs/DECISIONS.md:20-21 (D003) |
| Decision: Bleve holds the index; the scoring is Lucene's | docs/DECISIONS.md:33-39 (D005); at least seven differences, D005's five and two more: 9195dc3: docs/BENCHMARKS.md:93, 95-101 (V1 to V7) |
| Decision: Three verdicts, with cannot tell among them | 5b62fa5: docs/DECISIONS.md:810-816 (D095); README.md:57-65; CHANGELOG.md:13-15 (13% worse, 31 of 100 draws) |
| Decision: CI checks the dense results by tolerance, not by checksum | docs/DECISIONS.md:85-86 (D012) |
| Challenge: Bleve's BM25 is not Lucene's, and varies between builds | docs/BENCHMARKS.md:78, 83, 86; docs/DECISIONS.md:59-60 (D008) |
| Challenge, link: Reported to Bleve: blevesearch/bleve#2415 / url: https://github.com/blevesearch/bleve/issues/2415 | the issue itself, opened by the owner (not in the repository) |
| Challenge: A logarithm one unit in the last place lower | docs/DECISIONS.md:21, 23 (D003) |
| Challenge: Twenty-eight documents with characters nobody sees | docs/DECISIONS.md:72-73 (D010), 68 (D009 limits) |
| Challenge: What the gate and the study leave out | 5b62fa5: README.md:67, 79, 80, 122-124; docs/PREREGISTRATION.md:214-220 (Section 10) |
| Challenge, link: Study results | docs/STUDY.md, at 5b62fa5 |
