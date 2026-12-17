# Sources: On NQ, a reranker that gains 0.1123 in mean nDCG@10 drops 83 queries by 0.5 or more

Article: `src/content/articles/per-query-release-check.mdx`.

All paths are in github.com/sHyanorn/retrieval-lab at commit e3d83f5. Rows that say "script" are printed by the script at the end of this file, run from the root of that commit. It counts with the gate's rules as `scripts/gate-noise.py` implements them (its `compare` and `printed`), reads the per-query files in `results/rerank/perquery`, NQ's qrels as checked against `scripts/datacheck.sha256:1`, and one asset of release study-files, `step6-perquery.tar.gz.001`, checked against `results/export/manifest.tsv:5` and read as four members. "Lost every relevant document" is a query whose nDCG@10 is above 0 in the baseline and 0 in the candidate: NQ's grades are all 1, so nDCG@10 is 0 exactly when the top 10 holds no relevant document, the condition of `-must` (cmd/gate/main.go:247-262).

| Number | Source |
|---|---|
| gte reranks the top 20 of the hybrid; the hybrid is BM25 fused by RRF with exact BGE-base-en-v1.5 search, `cmd/fuse` with its defaults | docs/BENCHMARKS.md:367, 369, 374 |
| The rerankers' full names, gte-reranker-modernbert-base and ms-marco-MiniLM-L6-v2 | docs/BENCHMARKS.md:331-332 |
| NQ: 3,452 test queries, 4,201 qrels lines | docs/BENCHMARKS.md:25; script ("3452 queries, 4201 judgements, grades ['1']") |
| ArguAna: 1,406 test queries | docs/PREREGISTRATION.md:97; script (column 3 of the ArguAna rows) |
| NQ, gte k 20: mean +0.1123, 95% interval +0.1025 to +0.1222 | docs/BENCHMARKS.md:438; cmd/gate/main_test.go:278 |
| NQ, gte k 20: 549 worse, 83 by 0.5 or more (1,448 better, 1,455 equal) | cmd/gate/main_test.go:278; results/gate-noise.tsv:194; script |
| NQ, gte k 20: 51 lose every relevant document from the top 10 | script (row "nq gte-k20", column 8) |
| 79 of the 83 have one judged relevant passage; so do 2,786 of NQ's 3,452 queries (81%) | script ("79 of 83 with one judged relevant passage"; "2786 with one judged relevant passage") |
| NQ, MiniLM k 10: +0.0637; 503 worse, 64 by 0.5 or more, 0 lost every relevant document | docs/BENCHMARKS.md:422 (0.5466 − 0.4829); script |
| NQ, MiniLM k 50: +0.0999; 650, 113, 130 | docs/BENCHMARKS.md:422 (0.5828 − 0.4829); script |
| NQ, MiniLM k 100: +0.0974; 658, 117, 148 | docs/BENCHMARKS.md:438; script |
| ArguAna, MiniLM k 100: −0.1514; 718 of 1,406 worse, 268 by 0.5 or more, 304 lost every relevant document | docs/BENCHMARKS.md:435; script |
| NQ, MiniLM: +0.0362 from depth 10 to 50, 0.0025 lower at 100; 64 to 117 | the table rows above: 0.0999 − 0.0637, 0.0999 − 0.0974 |
| At depth 10 the reranker only reorders the first stage's top 10, so no query can lose its relevant documents | docs/BENCHMARKS.md:369 (the candidates at depth k are the first k documents); script (0 in the k 10 rows) |
| ArguAna, MiniLM: −0.0726 at depth 10, −0.1514 at 100 | docs/BENCHMARKS.md:419 (0.4896 − 0.5622, 0.4108 − 0.5622); script |
| MiniLM k 100 lowers the mean on ArguAna, NFCorpus, SCIDOCS, SciFact and TREC-COVID, each 95% interval below 0; FiQA +0.0028 (−0.0142 to +0.0196) | docs/BENCHMARKS.md:432-437, column "MiniLM k 100 − hybrid" (FiQA at :434) |
| `cmd/gate`: serving and candidate runs as TREC run files from any engine, TREC qrels, `-must`, `-groups`; exit 0 pass, 2 fail, 1 error | README.md:31; cmd/gate/main.go:1-16 |
| The three rules and their defaults: `-must`; more than `-max-drops` (0) worse by at least `-drop` (0.5); upper end of the paired bootstrap 95% interval below `-min-change` (0) | docs/DECISIONS.md:475; cmd/gate/main.go:47, 331-339 |
| A drop of 0.5 is a query's only relevant document falling from rank 1 to rank 3 | docs/DECISIONS.md:476; internal/eval/metric.go:37-63 |
| Equal when printed the same to four decimals, as trec_eval prints; drops counted at that precision | docs/DECISIONS.md:475; cmd/gate/main.go:275-303 |
| The example command | README.md:34 |
| The two summary lines for NQ's hybrid against gte k 20 | the format of cmd/gate/main.go:364-365, 336 and 378, applied to the comparison of cmd/gate/main_test.go:267-275; counts, change and interval at main_test.go:278; 0.4829 and 0.5952 at docs/BENCHMARKS.md:422 |
| The mean rule passes and the drop rule fails it | interval +0.1025 to +0.1222 above 0 (main.go:338); one failure (main_test.go:281) |
| Seeds 1 to 4 change only the insertion order and the draw of levels | docs/PREREGISTRATION.md:164 |
| In this study a build is a function of its inputs and seed (one thread); a build on several threads cannot be rebuilt from its seed | docs/PREREGISTRATION.md:160; docs/DECISIONS.md:420 |
| NQ at ef 100, BM25 fused by RRF with BGE-base's HNSW search: 13 to 33 queries worse by 0.5 or more over 12 ordered pairs; mean moves by at most 0.0040 | results/gate-noise.tsv:98-109 (13 at :98, 33 at :103; change −0.0040 at :103, +0.0040 at :108); README.md:37; docs/DECISIONS.md:478 |
| The study's fusion is `cmd/fuse -study` | cmd/fuse/main.go:6-8, 39-40, 61; docs/DECISIONS.md:478 |
| Over the eight models the fused runs have at most 48 | results/gate-noise.tsv:98-193, column worse_by_0.5 (48 at :141 and :145) |
| None of the 192 seed pairs has 0 | results/gate-noise.tsv:2-193; `awk -F'\t' 'NR>1 && $1 != "rerank" && $10 == 0' results/gate-noise.tsv \| wc -l` prints 0 |
| 13 from seed 1 to seed 2, 30 from seed 2 to seed 1 | results/gate-noise.tsv:98, 101 |
| When the candidate's run comes from a new build, build the serving index four times with different seeds, run the gate on every ordered pair, set `-max-drops` to the largest count; when both runs search the same build, the default of 0 holds | README.md:37; docs/DECISIONS.md:478 |
| An exact first stage gives the same run on every build; the default of 0 holds for it | README.md:37; docs/DECISIONS.md:478 |
| gte's first stage is exact, so its 83 drops come from the reranker; a rebuild of the HNSW hybrid moves 13 to 33 queries with BGE-base, at most 48 over eight models | docs/BENCHMARKS.md:367; docs/DECISIONS.md:478; results/gate-noise.tsv:98-109, 98-193, 194 |
| Judgements sparse; an unjudged passage counts as not relevant | README.md:114 |
| Reranker logits differ in their last bits from one CPU to another; the reranked runs come from one machine | docs/RERUN.md:27; docs/DECISIONS.md:325; README.md:106 |
| Four seeds, 12 ordered pairs; four builds understate all builds | results/gate-noise.tsv:98-109; README.md:112 |
| The note on HNSW builds | src/content/articles/hnsw-what-is-held-fixed.mdx on this site |

## Script

NQ's qrels are castorini/eval's file at the commit `scripts/datacheck.py:22` names, the copy `docs/BENCHMARKS.md:25` finds identical to BEIR's:

```bash
mkdir -p /tmp/nq/qrels
curl -sSfL -o /tmp/nq/qrels/qrels.beir-v1.0.0-nq.test.txt \
  https://raw.githubusercontent.com/castorini/eval/5a26fd8d1a9e8408ae9a2606e95852312f1e0062/qrels/qrels.beir-v1.0.0-nq.test.txt
grep nq.test.txt scripts/datacheck.sha256 | (cd /tmp/nq && sha256sum -c -)
python3 -I note-counts.py /tmp/nq/qrels/qrels.beir-v1.0.0-nq.test.txt /tmp/nq/release
```

`note-counts.py` (DIR receives `step6-perquery.tar.gz.001` from release study-files, 421,610,625 bytes, unless it is there; either way its size and SHA-256 are checked against the manifest):

```python
# Run from the root of retrieval-lab at 0e5abfd: python3 -I note-counts.py QRELS DIR
import csv, importlib.util, io, itertools, sys, tarfile

spec = importlib.util.spec_from_file_location("g", "scripts/gate-noise.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


def nd(name):
    with open("results/rerank/perquery/" + name, encoding="utf-8") as f:
        return g.read(f)


def dropped(b, c):
    return {q for q in b if g.printed(b[q]) - g.printed(c[q]) >= g.printed(0.5)}


# Queries, better, equal, worse, worse by 0.5 or more, lost every relevant document, change.
for ds, c in [("nq", "gte-k20"), ("nq", "minilm-k10"), ("nq", "minilm-k50"), ("nq", "minilm-k100"),
              ("arguana", "minilm-k10"), ("arguana", "minilm-k100")]:
    b, r = nd(f"{ds}.hybrid.tsv"), nd(f"{ds}.hybrid.{c}.tsv")
    n, better, equal, worse, big, change = g.compare(b, r)
    print(ds, c, n, better, equal, worse, big, sum(b[q] > 0 and r[q] == 0 for q in b), f"{change:+.4f}")

gte = dropped(nd("nq.hybrid.tsv"), nd("nq.hybrid.gte-k20.tsv"))
rel, grades = {}, set()
with open(sys.argv[1], encoding="utf-8") as f:
    for line in f:
        q, _, _, grade = line.split()
        rel[q] = rel.get(q, 0) + 1
        grades.add(grade)
print(len(rel), "queries,", sum(rel.values()), "judgements, grades", sorted(grades))
print(sum(v == 1 for v in rel.values()), "with one judged relevant passage")
print(sum(rel[q] == 1 for q in gte), "of", len(gte), "with one judged relevant passage")

with open("results/export/manifest.tsv", encoding="utf-8") as f:
    man = {x["path"]: (int(x["bytes"]), x["sha256"]) for x in csv.DictReader(f, delimiter="\t")}
part = g.fetch(sys.argv[2], g.PART, *man[g.PART])
want = {f"study/BAAI_bge-base-en-v1.5/nq/rrf-s{s}-ef100.tsv": s for s in (1, 2, 3, 4)}
runs = {}
with tarfile.open(part, "r:gz") as tar:
    for m in tar:
        if m.name in want:
            runs[want[m.name]] = g.read(io.StringIO(tar.extractfile(m).read().decode("utf-8")))
moved = set().union(*(dropped(runs[a], runs[b]) for a, b in itertools.permutations(sorted(runs), 2)))
print(len(moved), "queries worse by 0.5 in a seed pair,", len(moved & gte), "of them among gte's")
```

Output:

```
nq gte-k20 3452 1448 1455 549 83 51 +0.1123
nq minilm-k10 3452 1126 1823 503 64 0 +0.0637
nq minilm-k50 3452 1452 1350 650 113 130 +0.0999
nq minilm-k100 3452 1441 1353 658 117 148 +0.0974
arguana minilm-k10 1406 298 531 577 168 0 -0.0726
arguana minilm-k100 1406 288 400 718 268 304 -0.1514
3452 queries, 4201 judgements, grades ['1']
2786 with one judged relevant passage
79 of 83 with one judged relevant passage
88 queries worse by 0.5 in a seed pair, 3 of them among gte's
```
