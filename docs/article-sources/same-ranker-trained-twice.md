# Sources: Train the same ranker twice, and a bootstrap over customers calls 55 of 315 pairs different

Article: `src/content/articles/same-ranker-trained-twice.mdx`.

All paths are in github.com/sHyanorn/recserve. The records are at commit f844926: LUCK is `bench-results/rankers/luck.md`, INTERVALS `luck-intervals.md` and COUNTED `luck-counted.md` beside it, and DEC is `docs/DECISIONS.md`. The programs are at commit 4c10eb1, the last on main that holds them, in `tools/bundle`. "Made-up data" is [interval.py](same-ranker-trained-twice/interval.py) in this folder with its output, [output.txt](same-ranker-trained-twice/output.txt). "Computed" marks arithmetic on the figures beside it.

| Text | Source |
|---|---|
| 55 of 315 pairs, 17% where 5% is expected; by data set 2 of 45 to 24 of 45 | LUCK, "Two rankers of the same settings", first row; DEC D221 |
| Without the data set that gives 24 of the 55: 31 of 270, 11% | the same row, computed: 55 − 24, 315 − 45 |
| Rodriguez, Lesota and Tommasel: ten seeds, the quotation, per-user nDCG@10, RecSys 2026 | arXiv 2609.02499, abstract and §§3 to 4 |
| A new model every 28 days from the orders before; ten items a request over the next 28 days | LUCK, line 3; `bundle_age.py`, `SPAN`; `draws.py` |
| The count uses every other build | LUCK, line 3 |
| `rank_xendcg`, 300 trees of 7 leaves | `build.py`, `TREES` and `ROUNDS` |
| What is drawn: the 100 other candidates, LightGBM's seeds; ten rankers a build with the same vectors and requests | `draws.py`, `DRAWN` and `LUCK`; DEC D219 and D221 |
| The bootstrap of recserve's tables: 10,000 resamples of the customers with all of their requests | LUCK, "Two rankers of the same settings"; `short_histories.py`, `resampled` |
| Table: builds, requests, interval, false alarms | LUCK, first table, "bundles; requests"; second table, rows 1 and 2 |
| Right items: bought, on the Amazon data reviewed; which requests there are | `bundle_age.py`, `requests` and `case` |
| The bootstrap keeps the two trained models fixed; part of the luck is in the interval | INTERVALS, first paragraph |
| Cosmetics: the best of ten finds 4.8% more than the worst | LUCK, "all of it: the best of the ten over the worst" |
| More traffic makes it worse: 19% to 42% | made-up data, 5 trainings, "mean of all, plain": 19.2% and 41.8% |
| Online Retail II: of the sets with eight builds the most right items, the narrowest interval, the most alarms | LUCK: requests times right items per 100, computed; second table, rows 1 and 2 |
| A single build 1.3% to 2.9%, all eight 0.6% to 1.3% | INTERVALS, first table, row 1; LUCK, "drawn: all of it" |
| Bouthillier et al.; Schnabel; Yuan and Zobel | arXiv 2103.03098; 2211.01261, guideline 1; 2509.20804 |
| 3.0 s to train one ranker on one thread, a mean over the data sets | COUNTED, "today", "seconds to teach"; `build.py`, `num_threads` |
| Four minutes | computed: 2 sides × 5 trainings × 8 builds × 3.0 s |
| The function, and what `shared` takes out | `interval.py`, the same text; DEC D221, the correction |
| 19.2% and 4.7% at 2,500 customers, 41.8% and 4.0% at 10,000 | made-up data, the rows with 5 trainings |
| With the luck from the other eight rankers 21 of 315, 7% | LUCK, "added: the same pairs with the luck in the interval", and the paragraph below the table |
| 3.2 and 1.5 standard deviations; 2.26 | computed: Student's t with 9 degrees of freedom × √2; with 8 × √(2/5) |
| Table of standard deviations, with *b* | LUCK, "drawn: all of it"; computed: × 3.20 and × 1.46 |
| 427 to 2,743 requests teach a ranker | LUCK, "requests that teach a bundle's ranker" |
| Three rankers of 100 trees at a higher learning rate: 0.2% fewer right items, 0.19% to 0.70% against 0.29% to 0.72% | COUNTED, "3 of 100 trees at 0.15" in both tables; DEC D221 |
| recserve kept the single ranker | DEC D221 |
| All ten rankers share the item vectors | DEC D219; D221, "Limits" |
| One of the three electronics builds had a linear ranker without draws | `build.py`, `LEAST`: linear below 500 requests; LUCK: 427 to 976 requests at electronics; COUNTED: 286 trees, a mean over the seven sets, is (6 × 300 + 200) / 7 |
