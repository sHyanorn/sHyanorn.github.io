# Sources: Do nothing to 2% of a shop's customers, and a 95% interval says they spend less in 22% of random draws

Article: `src/content/articles/small-group-called-worse.mdx`.

The programs and counts are in [small-group-called-worse](small-group-called-worse/README.md) beside this file, which also holds the plan for the real amounts, pushed at 288a926 before the first run on them. `uv run tables.py` prints the percentages below from `results.tsv` (RESULTS), `shops.tsv` (SHOPS) and `widths.tsv` (WIDTHS). "Shop" is a row whose `shop` is a date, "made up" one whose `shop` is `made-up`. "Computed" marks arithmetic on the figures beside it.

| Text | Source |
|---|---|
| Title, first paragraph: 22%, lowest 16%, highest 29%; almost never better; 2.5% is expected | RESULTS: `welch`, shop, share 0.02, change none: 22.35, 16.25 and 29.4; better at most 0.1. Computed: half of 5% |
| Both miss a 20% gain in more than nine of ten draws when the group is so small | RESULTS: `trimmed` and `permutation_t`, shop, share 0.02, 20% more buyers: seen in 4.0 and 7.2, at most 5.3 and 9.3 |
| British online gift shop, many wholesalers | [UCI, dataset 502](https://archive.ics.uci.edu/dataset/502/online+retail+ii), "Additional Information"; CC BY 4.0 there |
| 4,314 to 5,739 customers, 12% to 25% order, 86 to 115 in the small group | SHOPS: `customers`, `buyers`; computed |
| The top 1% of buyers bring 10% to 28% of the revenue | SHOPS: `top1`, 0.102 to 0.278 |
| A random 2% usually holds none of them | WIDTHS: shop, share 0.02, `without`: 1,504 to 1,824 of 2,000 |
| Figure: the first 100 draws of 2% in the period from 2011-01-07, 18 wholly below 0 | `draws.json`, written by `tables.py`; the period whose count for `welch` is the median of the 13 |
| 87 customers; 1,733 draws without a top buyer, £105, 447 alarms; 267 with one, £365, none | WIDTHS: 2011-01-07, share 0.02; computed: 2% of 4,348 |
| With equal groups the errors even out | RESULTS: `welch`, share 0.5; Kohavi et al. 2014, rule 7 |
| Kohavi et al.: 355 times the squared skewness, users in each group, unless the groups are equal, which they recommend | [Seven Rules of Thumb for Web Site Experimenters](https://www.exp-platform.com/Documents/2014%20experimentersRulesOfThumb.pdf), KDD 2014, rule 7, pages 8 and 9 |
| Median skewness 24.3, so about 209,000 customers a group | SHOPS: `skewness`, median 24.26; computed: 355 × 24.26² |
| Gong et al.: how skewness and unequal groups tilt the t-test | arXiv 2510.23666, §4.1, theorems 1 and 2 |
| Table 1, and the range below it | RESULTS: shop, change none, shares 0.02 and 0.5, the row of each call |
| The interval of each package | the docstring of each `r_*.py`. Installed sources of the pinned versions: pingouin `parametric.py`, `ttest`, `correction="auto"`; obp `ope/meta.py`, `n_bootstrap_samples=100`, and `utils.py`, `estimate_confidence_interval_by_bootstrap`; vw-estimators `bandits/gaussian.py`. tea-tasting and spotify-confidence give the counts of Welch by hand in every cell, pingouin in all but one: it pools the variances when the groups have the same size, which changes one draw of one period, and the lowest at 50% from 1.2 to 1.3 |
| obp and vw-estimators: what a customer would bring if all were treated, against the mean of all customers | `r_obp.py`, `r_vw_estimators.py`, the policy and the last value of `call` |
| Made-up shops: 5% buy, lognormal, sigma 1 or 2 | `shop.py`, `MADE` and `orders` |
| The top 1% of buyers bring 9% or 37% there | computed: 1 − Φ(Φ⁻¹(0.99) − sigma), 9.2% and 37.2% |
| 19% and 41%; 11% and 30%; 6% and 19% | RESULTS: `welch`, made up, share 0.02, change none |
| The function | `check.py`, the same text |
| It returns 22.9% and 0.0%, 2.1% and 2.2% | `check.txt`, 2011-01-07 |
| Less than 3 s for 200,000 users | the made-up shop of 200,000 users with sigma 2, three runs on an idle machine: 0.1 s at 2%, 0.6 s at 10%, 2.1 to 2.3 s at 50% |
| `scipy.stats.permutation_test` of Welch's t; 9,999 splits; about 9 GB for 20,000 users without `batch`; a minute and 1 GB for 200,000 with it | scipy 1.18.1, whose default is 9,999 splits; made-up shops with sigma 2 and 2% treated, one run each on an idle machine, peak memory of the process: 5.8 s and 9.44 GB, 54.4 s and 1.03 GB. The counts use `permutation_t` in `r_other.py`, 1,000 splits; on 400 draws of 2011-01-07 both give the same verdict but for 3 with p between 0.043 and 0.056 |
| Table 2 | RESULTS: `welch`, `trimmed` and `permutation_t`; shop, and made up where the row says so; "same mean, other pattern" is the change "1 in 2 buyers left, 2 times the amount" |
| The permutation test is exact when the treatment changes nothing | Chung and Romano 2013, §1: the rejection probability is exactly α when P = Q; RESULTS: `permutation_t`, change none, 2% and 10% treated: 1.9 to 3.2 worse and 1.9 to 2.9 better in the made-up cells |
| About 100 and about 10 buyers left; one to three on average, and often none | computed: half of 5% of 4,000 and of 400 users; a tenth of 2% of the buyers of a period (SHOPS), 1.0 to 2.8; none in 5.7% to 36.5% of the draws, median 21.6, as the correction in the README says |
| It errs as much as the cut with 100 left; 8.9% against 3.6% with 10 left | Table 2, rows 4 and 3 |
| Nine of ten buyers stop: 28% and 23% | RESULTS: `permutation_t` and `trimmed`, shop, share 0.02, "1 in 10 buyers left, 10 times the amount": medians 27.9 and 23.0, 18.3 to 37.4 and 16.6 to 28.3 |
| Permuting the difference in means: 8.8% and 6.9% | RESULTS: `permutation`, the cell of Table 2, row 4 |
| Chung and Romano: size and variance, however large the groups; with t the error shrinks | [Exact and asymptotically robust permutation tests](https://arxiv.org/abs/1304.5939), Annals of Statistics 41(2), 2013, §1, pages 3 and 4, and theorem 2.2 |
| 20% more buyers, made up, 20,000 users, sigma 1: 9%, 25%, 46% | RESULTS: `permutation_t`, 8.9, 25.1 and 45.9 |
| 200,000 users, sigma 1, 10% treated: 74% and 96% | RESULTS: `trimmed` 74.4, `permutation_t` 96.4, 20% more buyers |
| Cap: 16% in the shop, 19.1% to 6.5%; bootstrap 21%; Gong et al. 17% | RESULTS: `capped`, `bootstrap`, `edgeworth`, share 0.02, change none; the corrected p-value is equations 1, 2 and 5 to 7 of arXiv 2510.23666 |
| `XGBTRegressor`: the standard error comes from the rows the trees were fitted on | causalml 0.18.0 and 0.19.0, `inference/meta/tlearner.py`, `estimate_ate` |
| It errs to both sides, with equal groups too: 35% in the shop | RESULTS: `causalml XGBTRegressor`, shop, share 0.5; worse and better added in each period, median 34.85, lowest 33.25, highest 37.95 |
| The documentation of 0.19.0 | causalml v0.19.0, `docs/inference.rst`, lines 21 to 29 |
| The report | causalml issue 1513 |
| Five features of noise | `shop.py`, `noise` |
