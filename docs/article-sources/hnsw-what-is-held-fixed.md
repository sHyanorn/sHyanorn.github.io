# Sources: Whether HNSW hurts some models more than others depends on what is held fixed

Article: `src/content/articles/hnsw-what-is-held-fixed.mdx`.

All paths are in github.com/sHyanorn/retrieval-lab at commit b54faa6, except the rows that start with "arXiv", which are in Elliott and Clark's paper, arXiv 2405.17813v1. The models are named as `docs/STUDY.md` names them; `docs/STUDY.md:8` lists all eight.

| Number | Source |
|---|---|
| Benchmarks score embedding models with exact search; systems at scale search an approximate index such as an HNSW graph | docs/PREREGISTRATION.md:7 |
| A pre-registered study; the registration committed before any code or result of the study | docs/PREREGISTRATION.md:3 |
| Eight models, seven BEIR datasets, four HNSW graphs per model and dataset; loss is nDCG@10 under exact search minus that under HNSW; below 0.005 negligible | README.md:22; docs/STUDY.md:8, 20, 23 |
| H1 to H5 confirmatory; every other table exploratory | docs/STUDY.md:372; docs/PREREGISTRATION.md:193 |
| H5: fusing with BM25 by RRF at ef 100 removes at least half of the loss; not supported; removes 0.24, 95% interval 0.16 to 0.33 | README.md:30; docs/STUDY.md:14 |
| H1 at ef 40 over seven datasets: loss 0.0040 to 0.0193; 19 of 28 pairs separated, 8 of them by more than 0.005; apart; supported | README.md:26; docs/STUDY.md:10, 39 |
| H2: each graph at the smallest ef that finds 0.95 of the exact top 10; six datasets; no pair (0 of 28) separated; 90% interval of the spread ends at 0.0047; each model loses 0.0101 to 0.0120; equivalent; supported | README.md:27; docs/STUDY.md:11, 40 |
| H3: exact search orders 21 of 28 pairs; none reversed, one left unordered; τ-b 1.00; supported | README.md:28; docs/STUDY.md:12, 41 |
| What the pattern means, written before the study: a difference in neighbour recall, which an operator removes by tuning ef per model; the exact-search leaderboard still orders the models as deployed; on these datasets and at the resolution δ | docs/PREREGISTRATION.md:37, 274 |
| H4: the build alone moves a model's nDCG@10 on a dataset by 0.005 or more in 15 of 49 cases, by up to 0.0203 across four builds; at ef 40, 12 of 49, up to 0.0119; not supported; four builds understate the spread of all builds | README.md:29; docs/STUDY.md:13, 42, 368 |
| 0.0203 is BAAI_bge-small-en-v1.5 on SciFact; 0.0119 is Snowflake_snowflake-arctic-embed-m-v1.5 on FiQA | docs/STUDY.md:140, 149 |
| H4 question; four builds searched at seed 1's ef; cells where seed 1 is matched | docs/PREREGISTRATION.md:85-86 |
| Seeds 1 to 4: each its own random insertion order and its own draw of levels | docs/PREREGISTRATION.md:164 |
| BM25, exact dense search and fusion accepted against Pyserini's published numbers | README.md:5 |
| The seven confirmatory datasets: the study's BEIR test sets with at least 300 test queries; SciFact, NFCorpus, ArguAna, SCIDOCS, FiQA, Quora, NQ; larger BEIR corpora left out | docs/PREREGISTRATION.md:49, 106 |
| recserve's HNSW; the confirmatory graphs M 16, efConstruction 200 (exploratory M 8 and M 32; the anchor build efConstruction 100 at ef 1000) | docs/PREREGISTRATION.md:160, 162-163 |
| 65 values of ef from 10 to 1000 | docs/PREREGISTRATION.md:165 |
| Loss averaged over the queries and the four builds; H1, H2, H3 and H5 read on the average over the datasets, every dataset weighted alike, as BEIR and MTEB average | docs/STUDY.md:20; docs/PREREGISTRATION.md:45, 47, 51 |
| δ = 0.005 fixed in the first commit, before any result; two public runs of BGE-base-en-v1.5 differ by up to 0.0013 | docs/PREREGISTRATION.md:183-185 |
| Three labels: apart (randomization test, Holm over 28 pairs, and more than δ), equivalent (upper end of the 90% bootstrap interval of the range below δ), unresolved (neither) | docs/PREREGISTRATION.md:57-59, 176-177; docs/STUDY.md:25 |
| A bound on the range is stricter than one on each pair; the plug-in range biased upward; the label errs against equivalence | docs/PREREGISTRATION.md:61 |
| Simulations before registration: equivalent in 332 of 400 at recall 0.95 with no true difference; in none of 400 with one model apart by exactly δ | docs/PREREGISTRATION.md:178, 180 |
| Operating points: ef 40 for every model; per build the smallest ef whose mean neighbour recall@10 reaches 0.95 and exceeds it by at most 0.01; otherwise not matched; the average over the datasets where every model is matched | docs/PREREGISTRATION.md:65-66, 72; docs/STUDY.md:24 |
| Neighbour recall@10: the share of the exact top 10 that the HNSW top 10 holds | docs/BENCHMARKS.md:174; docs/PREREGISTRATION.md:66 |
| No setting chosen after seeing an HNSW result on the judgements; ef from neighbour recall, which uses no labels | docs/PREREGISTRATION.md:195 |
| The design drew on the earlier HNSW runs of BGE-base (M3): ef 40 where losses are neither zero nor large; quoted "makes H1 more likely to be supported than at a setting near exact"; the target 0.95 set by the precision calculation on them | docs/PREREGISTRATION.md:199, 201, 204 |
| Target 0.95 close to BGE-base's neighbour recall at ef 40 in the earlier runs (M3), 0.965; quoted: "compare the same level of recall spent equally and unequally across models" | docs/PREREGISTRATION.md:180 |
| arXiv: HNSW in hnswlib and faiss measured against exact search; efSearch 10 and 40 | §3 ("FAISS and HNSWLib ... are used in this paper"); §5.2.2 and Table 6 (efSearch 40); Tables 4, 5, 7 (efSearch 10); also docs/PREREGISTRATION.md:18 |
| arXiv: at efSearch 40, neighbour recall only (their Table 6) | §5.2.2; Table 6 |
| arXiv: at efSearch 10, ranks by average nDCG@10 moved by up to three places | Abstract; §5.2 ("ranks shift up and down by up to three places"); Table 4 ("Average NDCG@10 with efSearch=10", column "Rank Change (HNSWLib/FAISS)", largest magnitude 3) |
| ICTIR 2024 | docs/PREREGISTRATION.md:18, 290 |
| ef 40 is Elliott and Clark's higher setting; the study tests their observation as differences in loss, with intervals and corrected tests | docs/PREREGISTRATION.md:34-36, 65, 273 |
| Table: each model's loss at ef 40 and at 0.95, and the 90% interval at 0.95; ef 40 over the seven datasets, 0.95 over the six of S_0.95 | docs/STUDY.md:8, 11, 45, 47 |
| BAAI_bge-base-en-v1.5: 0.0091, 0.0120, 0.0105 to 0.0137 | docs/STUDY.md:49 |
| BAAI_bge-large-en-v1.5: 0.0077, 0.0114, 0.0096 to 0.0133 | docs/STUDY.md:50 |
| BAAI_bge-small-en-v1.5: 0.0080, 0.0108, 0.0093 to 0.0124 | docs/STUDY.md:51 |
| Snowflake_snowflake-arctic-embed-m-v1.5: 0.0193, 0.0119, 0.0105 to 0.0133 | docs/STUDY.md:52 |
| intfloat_e5-base-v2: 0.0083, 0.0110, 0.0095 to 0.0128 | docs/STUDY.md:53 |
| mixedbread-ai_mxbai-embed-large-v1: 0.0048, 0.0103, 0.0086 to 0.0122 | docs/STUDY.md:54 |
| sentence-transformers_all-MiniLM-L6-v2: 0.0044, 0.0119, 0.0101 to 0.0138 | docs/STUDY.md:55 |
| thenlper_gte-base: 0.0040, 0.0101, 0.0087 to 0.0117 | docs/STUDY.md:56 |
| 0.0153: Snowflake_snowflake-arctic-embed-m-v1.5 minus thenlper_gte-base at ef 40, the largest difference of a pair in the column | docs/STUDY.md:60, 83 (column of docs/STUDY.md:62-89) |
| ef 10: apart, 21 of 28 pairs; exploratory; Elliott and Clark's lower setting | docs/STUDY.md:186; docs/PREREGISTRATION.md:193 |
| ArguAna at 0.95: seven of the eight models not matched (the row names seven models under "not matched" and counts 1 model) | docs/STUDY.md:212, 218 |
| BGE-base on ArguAna 0.97 at ef 10 in the earlier runs (M3); the target below reach; ef 10 the lowest value of the grid | docs/PREREGISTRATION.md:66, 165 |
| H1's label over the same six datasets apart; every model's loss at 0.95 above δ (0.0101 to 0.0120); the reading quoted | docs/STUDY.md:11, 39, 47-56; docs/PREREGISTRATION.md:75 |
| τ-b reported beside the H3 verdict, not part of it | docs/PREREGISTRATION.md:83 |
| H1 to H3 average over the four builds; intervals and tests over queries; quoted "fixed replicates, not a random factor" | docs/PREREGISTRATION.md:51 |
| Recall 0.99: six datasets without NQ (the row names them); every model's averaged loss below δ; exploratory | docs/STUDY.md:192 |
| Limits and the closing practice: one HNSW implementation, M 16 in the confirmatory part, English corpora of up to 2.7 million documents, eight models; other implementations, other indexes, quantization, insertion orders and the reasons outside; no latency | docs/STUDY.md:370; README.md:58-59; docs/PREREGISTRATION.md:214-218 |
| Equivalent is a bound, not a proof of equivalence; at the resolution δ | docs/STUDY.md:369 |
| Equal ef is equal search parameters, not equal cost; no latency; each build its own ef at a recall point | docs/STUDY.md:370; docs/PREREGISTRATION.md:51 |
| Sparse judgements | README.md:62; docs/STUDY.md:371 |
| Vectors not archived; the per-query files of 28,088 HNSW runs in the release | README.md:61, 38 |
| Recall 0.90: three datasets (the row names NFCorpus, FiQA, NQ); apart, 4 of 28 pairs; exploratory | docs/STUDY.md:190 |
| Closest recall, per build, all seven datasets: apart at 0.80, 0.85 and 0.90, with 21, 14 and 8 of 28 pairs; exploratory | docs/STUDY.md:182, 193-195; docs/PREREGISTRATION-AMENDMENTS.md:23 |
| At 0.99 equal losses near zero say nothing about whether matching removes a dependence | docs/PREREGISTRATION.md:74; docs/STUDY.md:182, 192 |
| Per dataset at recall 0.95: Quora apart, 10 of 28 pairs; exploratory | docs/STUDY.md:212, 221; docs/PREREGISTRATION.md:47 |
| On the small datasets a label per dataset cannot show equivalence | docs/STUDY.md:369 |
