# Sources: Do nothing to 2% of a shop's customers, and a 95% interval says they spend less in 22% of random draws

Article: `src/content/articles/small-group-called-worse.mdx`.

The programs and counts are in [small-group-called-worse](small-group-called-worse/README.md) beside this file, which also holds the plan for the real amounts, pushed at 288a926 before the first run on them. `uv run tables.py` prints the percentages below from `results.tsv` (RESULTS), `shops.tsv` (SHOPS) and `widths.tsv` (WIDTHS). "Shop" is a row whose `shop` is a date, "made up" one whose `shop` is `made-up`. "Computed" marks arithmetic on the figures beside it.

| Text | Source |
|---|---|
| Title, first paragraph: 22%, lowest 16%, highest 29%; almost never better; 2.5% is expected | RESULTS: `welch`, shop, share 0.02, change none: 22.35, 16.25 and 29.4; better at most 0.1. Computed: half of 5% |
| Neither the cut nor the permutation test finds a 20% gain in so small a group | RESULTS: `trimmed` and `permutation`, shop, share 0.02, 20% more buyers: 4.0 and 3.5 |
| British online gift shop, many wholesalers | [UCI, dataset 502](https://archive.ics.uci.edu/dataset/502/online+retail+ii), "Additional Information"; CC BY 4.0 there |
| 4,314 to 5,739 customers, 12% to 25% order, 86 to 115 in the small group | SHOPS: `customers`, `buyers`; computed |
| The top 1% of buyers bring 10% to 28% of the revenue | SHOPS: `top1`, 0.102 to 0.278 |
| A random 2% usually holds none of them | WIDTHS: shop, share 0.02, `without`: 1,504 to 1,824 of 2,000 |
| Figure: the first 100 draws of 2% in the period from 2011-01-07, 18 wholly below 0 | `draws.json`, written by `tables.py`; the period whose count for `welch` is the median of the 13 |
| 87 customers; 1,733 draws without a top buyer, £105, 447 alarms; 267 with one, £365, none | WIDTHS: 2011-01-07, share 0.02; computed: 2% of 4,348 |
| With equal groups the errors even out | RESULTS: `welch`, share 0.5; Kohavi et al. 2014, rule 7 |
| Kohavi et al.: 355 times the squared skewness, users in each group; groups of equal size | [Seven Rules of Thumb for Web Site Experimenters](https://www.exp-platform.com/Documents/2014%20experimentersRulesOfThumb.pdf), KDD 2014, rule 7, pages 8 and 9 |
| Median skewness 24, so about 209,000 customers a group | SHOPS: `skewness`, median 24.26; computed: 355 × 24.26² |
| Gong et al.: how skewness and unequal groups tilt the t-test | arXiv 2510.23666, §4.1, theorems 1 and 2 |
| Table 1, and the range below it | RESULTS: shop, change none, shares 0.02 and 0.5, the row of each call |
| The interval of each package | the docstring of each `r_*.py`. Installed sources of the pinned versions: pingouin `parametric.py`, `ttest`, `correction="auto"`; obp `ope/meta.py`, `n_bootstrap_samples=100`, and `utils.py`, `estimate_confidence_interval_by_bootstrap`; vw-estimators `bandits/gaussian.py`. tea-tasting and spotify-confidence give the counts of Welch by hand in every cell, pingouin in all but one: it pools the variances when the groups have the same size, which changes one draw of one period, and the lowest at 50% from 1.2 to 1.3 |
| obp and vw-estimators: held against the mean amount of the log | `r_obp.py`, `r_vw_estimators.py`, last value of `call` |
| Made-up shops: 5% buy, lognormal, sigma 1 or 2 | `shop.py`, `MADE` and `orders` |
| The top 1% of buyers bring 9% or 37% there | computed: 1 − Φ(Φ⁻¹(0.99) − sigma), 9.2% and 37.2% |
| 19% and 41%; 11% and 30%; 6% and 19% | RESULTS: `welch`, made up, share 0.02, change none |
| The function | `check.py`, the same text |
| It returns 22.9% and 0.0%, 2.1% and 2.2% | `check.txt`, 2011-01-07 |
| Less than 15 s for 200,000 users | the made-up shop of 200,000 users with sigma 2, one process beside the other runs: 0.1 s at 2%, 14.8 s at 10%, 12.8 s at 50% |
| `scipy.stats.permutation_test` | scipy 1.18.1; the counts use `permutation` in `r_other.py`, 1,000 splits |
| Table 2 | RESULTS: `welch`, `trimmed` and `permutation`; shop, and made up where the row says so; "same mean, other pattern" is the change "half the buyers, twice the amount" |
| The permutation test is exact when the treatment changes nothing | the splits are then as likely as the draw itself; RESULTS: `permutation`, change none, 1.7 to 3.1 worse in the made-up cells |
| 20% more buyers, made up, 20,000 users, sigma 1: 5%, 20%, 46% | RESULTS: `permutation`, 5.3, 20.0 and 45.9 |
| 200,000 users, sigma 1, 10% treated: 74% and 94% | RESULTS: `trimmed` 74.4, `permutation` 94.3, 20% more buyers |
| Cap: 16% in the shop, 19.1% to 6.5%; bootstrap 21%; Gong et al. 17% | RESULTS: `capped`, `bootstrap`, `edgeworth`, share 0.02, change none; the corrected p-value is equations 1, 2 and 5 to 7 of arXiv 2510.23666 |
| `XGBTRegressor`: the standard error comes from the rows the trees were fitted on | causalml 0.18.0 and 0.19.0, `inference/meta/tlearner.py`, `estimate_ate` |
| It errs to both sides, with equal groups too: 35% in the shop | RESULTS: `causalml XGBTRegressor`, shop, share 0.5; worse and better added in each period, median 34.85, lowest 33.25, highest 37.95 |
| Trees leave the residuals too small; the model of the small group predicts too much for everyone else | `causalml_error.txt`: the stated standard error beside the standard deviation of the estimate, and the model of the treated on the others |
| Called better in 87% of the logs | RESULTS: `causalml XGBTRegressor`, made up, 200,000 users, share 0.02, sigma 1: 1,736 of 2,000 |
| The documentation of 0.19.0 | causalml v0.19.0, `docs/inference.rst`, lines 21 to 29 |
| The same counts in 0.19.0 | RESULTS: `causalml-0.19.0 XGBTRegressor` against `causalml XGBTRegressor`, made up, 5,000 users, all 6 cells |
| The report, and the proposed change | causalml issue 1513 and pull request 1573 |
| Five features of noise | `shop.py`, `noise` |
