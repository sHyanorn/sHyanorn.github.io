# Sources: ope-checks

Content: `src/content/projects/ope-checks.json`.

All paths are in github.com/sHyanorn/ope-checks at commit 7a097af, except in the rows that start with "at <commit>:", which are at that commit.

| Number or claim | Source |
|---|---|
| Pre-registered checks of published off-policy evaluation results | README.md:3; pyproject.toml:8 |
| On one week of Open Bandit Dataset logs | at 31f81a3: README.md:5, 13 |
| A published MIPS result does not hold with the target on its own (item, position) pairs | at 31f81a3: README.md:9; obd_rescore/results/labels.json (`c1.all["rows/own"]`, `c1.all["blocks/own"]`) |
| A published BLUE claim is contradicted at the full size of the data | at 31f81a3: README.md:10; obd_rescore/results/labels.json (`primary.c2_men_unbiasedness`) |
| Tags: Python, off-policy evaluation, pre-registration | pyproject.toml:10; README.md:3, 9 |
| Tags: block bootstrap, Open Bandit Dataset | obd/PREREGISTRATION.md:73; README.md:5, 7, 17 |
| Demo: three figures, the registered estimates, the resampling units (post hoc) and the distances of H1, drawn from the result files | README.md:125 |
| Demo, first figure: fixed-prior IPS (H3) and the estimate with the target aligned to the BTS log in three-hour periods (H4), each over the on-policy click rate, on the confirmatory campaigns | README.md:28, 32-33; obd/PREREGISTRATION.md:99, 107-108, 112 |
| Demo, first figure: intervals from 10,000 replicates over ten-minute blocks | README.md:17; obd/PREREGISTRATION.md:73, 75 |
| Demo, first figure: the pooled unit is 0.54 times All plus 0.46 times Women's, not a third sample | obd/PREREGISTRATION.md:65; README.md:19; obd/results/pooled.json (`weights`) |
| Demo, first figure: fixed-prior IPS 0.948 (0.867 to 1.033) on All, 1.004 (0.917 to 1.099) on Women's, 0.974 (0.915 to 1.036) pooled | README.md:28; obd/results/all.json, women.json and pooled.json (`quantities["h3.ips"]`) |
| Demo, first figure: aligned estimate 1.031 (0.932 to 1.128), 1.062 (0.974 to 1.158), 1.045 (0.978 to 1.114) | README.md:33; obd/results/all.json and women.json (`quantities["h4.rho.3"]`); obd/results/pooled.json (`quantities["h4.rho"]`) |
| Demo, first figure: all six intervals contain 1; no shortfall is shown, so by the registered rule the gap is not read | README.md:28-29, 33, 37, 71; obd/PREREGISTRATION.md:116 |
| Demo, first figure: paired difference 0.072 (0.002 to 0.139) pooled, with an interval that contains 0 on All and on Women's | README.md:35; obd/results/pooled.json (`quantities["h4.d"]`); obd/results/all.json and women.json (`quantities["h4.d.3"]`) |
| Pooled lower end 0.915; a shortfall of up to 8.5% not excluded is 1 minus that end (first figure, fourth metric, first limit) | README.md:28; obd/results/pooled.json (`quantities["h3.ips"].interval`, lower end 0.9146) |
| Demo, second figure: post hoc; the IPS ratio with its 2.5th to 97.5th percentile interval when rows, impressions or ten-minute blocks are resampled | obd/posthoc/README.md:3, 9, 13-17; README.md:83 |
| Demo, second figure: the block intervals are the registered ones | obd/posthoc/README.md:17 |
| Demo, second figure: on All and Women's every interval contains 1 | obd/posthoc/README.md:25, 27, 42; README.md:83 |
| Demo, second figure: on Men's the intervals over rows and impressions end below 1, at 0.964 and 0.968, and the block interval ends at 1.005 | obd/posthoc/README.md:23, 42; obd/posthoc/results/units.json (`men.h3.rows.ips`, `men.h3.impressions.ips`, `men.h3.blocks.ips`) |
| Demo, second figure: Men's is `obd`'s development campaign and enters none of its verdicts | README.md:13; obd/PREREGISTRATION.md:62 |
| Demo, second figure: the block interval is the widest on every campaign | obd/posthoc/README.md:23, 25, 27, 34, 36, 38 |
| Demo, third figure: D, the row-weighted mean over hours and positions of the total variation distance between the published prior and the item frequencies of the BTS log | obd/PREREGISTRATION.md:82 |
| Demo, third figure: D0, the same statistic between alternate ten-minute blocks of each hour of that log | obd/PREREGISTRATION.md:83 |
| Demo, third figure: registered without intervals | README.md:23; obd/posthoc/README.md:326; obd/results/all.json and women.json (`h1`) |
| Demo, third figure: D0 is a floor, not a distance the prior should have; it holds noise and the policy's own change within the hour | obd/PREREGISTRATION.md:83-84, 155 |
| Demo, third figure: D 0.526 and D0 0.136 on All; D 0.527 and D0 0.115 on Women's | README.md:23; obd/results/all.json and women.json (`h1.d`, `h1.d0`) |
| Demo, third figure: first-hour distance by position, 0.180, 0.126 and 0.088 on All, 0.164, 0.098 and 0.105 on Women's, reported without a rule | README.md:68; obd/PREREGISTRATION.md:86; obd/results/all.json and women.json (`h1.first_hour`) |
| Demo, third figure: no noise floor registered for a single hour, and no other single hour reported | obd/PREREGISTRATION.md:83, 86; obd/posthoc/README.md:318 (a first-hour floor is post hoc) |
| 16 of 500: runs on All in which MIPS (w/ SLOPE) is closer to `V_on` than IPS, with rows and `V_on` as published and each of the target's probabilities on its own (item, position) pair | at 31f81a3: README.md:9; obd_rescore/results/c1.json (`all.cells["rows/own"].comparisons.v_on`: `y_closer` 16, `x_closer` 484) |
| The published code puts 238 of the 240 on another pair | at 31f81a3: README.md:9; obd_rescore/PREREGISTRATION.md:29 |
| It gives 120 of 150, the paper's "about 80%" | at 31f81a3: README.md:9; obd_rescore/results/replication.json (`c1.comparison`: `y_closer` 120, `runs` 150) |
| In the registered primary cell, with ten-minute blocks and against `R_IPS`, 91 of 500: `flips` | at 31f81a3: README.md:9; obd_rescore/README.md:29; obd_rescore/results/c1.json (`all.cells["blocks/own"].comparisons.r_ips`); obd_rescore/results/labels.json (`primary.c1_all_blocks_own_against_the_target`) |
| 0.00669: BLUE's estimate on Men's from the full data, against 0.00601 for IPS and a `V_on` of 0.00674 | at 31f81a3: README.md:10; obd_rescore/results/replication.json (`c2.values`: `BLUE`, `IPS`, `V_on`) |
| Over 2,000 replicates of ten-minute blocks, the 2.5th and 97.5th percentiles of BLUE minus IPS are 0.000107 and 0.000898; "BLUE remains unbiased" is `contradicted`, with the reward model and the target fixed | at 31f81a3: README.md:10; obd_rescore/README.md:115; obd_rescore/results/c2.json (`men.unbiasedness`) |
| 0.866, 0.846: coverage of nominal 95% intervals of the IPS ratio that resample rows, as the Open Bandit Pipeline does, on All and Women's, with clicks simulated under the upper reading of the dependence solved from published statistics of the logs | at 31f81a3: README.md:11; obd_coverage/README.md:5, 157; obd_coverage/results/cells.md:71, 263 |
| 0.974 of the on-policy click rate: fixed-prior IPS pooled over All and Women's, interval 0.915 to 1.036 over ten-minute blocks; no shortfall shown | README.md:17, 28-29; obd/results/pooled.json (`quantities["h3.ips"]`, `h3.ips.label`) |
| No shortfall was established, so the registered rule does not read the gap (third limit) | README.md:37, 71; obd/PREREGISTRATION.md:116 |
| Metrics note: the first two figures are from `obd_rescore`, from one run of `d30353f` | at 31f81a3: README.md:17 |
| Metrics note: the third is from `obd_coverage`, 576 cells of 4,000 simulated data sets each | at 31f81a3: README.md:19 |
| Metrics note: the last is a registered result of `obd`, from one run of commit `11e9340` | README.md:17; obd/results/all.json, women.json and pooled.json (`code_commit`) |
| Metrics note: its interval comes from 10,000 replicates of ten-minute blocks | README.md:17; obd/PREREGISTRATION.md:73, 75 |
| Men's is `obd`'s development campaign and enters none of `obd`'s verdicts; the IPS ratio on Men's is 0.891 (0.790 to 1.005), from that campaign's own result file (metrics note, first limit) | README.md:13, 70, 77; obd/results/men.json (`quantities["h3.ips"]`; `code_commit` `581b29d`) |
| The Open Bandit Dataset holds one week of ZOZOTOWN logs, 24 to 30 November 2019, in three campaigns (All, Men's, Women's), served by a uniform random policy and by BTS | at 31f81a3: README.md:5 |
| Off-policy evaluation estimates the click rate of one policy, the target, from the logs of another; an estimate of BTS made from the random log can be checked against `V_on`, the click rate of the BTS log | at 31f81a3: README.md:5 |
| Published comparisons evaluate a target built from BTS's published Beta prior, which is not the policy deployed that week | at 31f81a3: README.md:5, 29 |
| `R_IPS`, the IPS of that target on the whole random log, is an unbiased estimate of the target's own value; the re-scoring studies score published claims against it as well as against `V_on` | at 31f81a3: README.md:5, 9; obd_rescore2/README.md:3 |
| The code of the MIPS comparison of Saito and Joachims (ICML 2022) puts the target's probability of one (item, position) pair on another for 238 of the 240 pairs | at 31f81a3: README.md:9; obd_rescore/PREREGISTRATION.md:29 |
| The repository holds four registered studies | at 31f81a3: README.md:17, 19, 21, 25 |
| `obd` asks how much of the benchmark's gap comes from the target; on Men's, its development campaign, IPS is about 0.89 of `V_on` | at 31f81a3: README.md:25, 34 |
| `obd`'s rules were committed before any outcome of All and Women's was computed | at 31f81a3: docs/obd-results.md:7 |
| `obd_rescore` and `obd_rescore2` re-score published comparisons, each registered before any code of the papers it checks ran on the dataset | at 31f81a3: README.md:17, 21; obd_rescore2/README.md:10 |
| `obd_coverage` counts on simulated clicks how often intervals cover | at 31f81a3: README.md:11, 40 |
| The package `ope_checks` computes the block intervals of these studies for a log of your own, with `block_interval` | at f121b13: README.md:44, 48, 56, 67; ope_checks/__init__.py:4 |
| `coverage_check` keeps the log's rows, draws rewards of 0 or 1 at each action's rate with the dependence the log's rewards show, and labels each resampling unit (rows, and blocks of 10 and 60 minutes) by how often its 95% intervals hold the known value | at f121b13: README.md:69, 73; docs/intervals.md:35, 37, 39-40, 48 |
| The package needs only numpy and installs from PyPI with `pip install ope-checks`, from 0.4.0 on | at 11fe5b0: CHANGELOG.md:21; README.md:18; pyproject.toml:6, 12; .github/workflows/release.yml:98-111 |
| The rules and the diagram below are those of `obd` | at 31f81a3: obd/PREREGISTRATION.md (the rules' source link); obd/data.py, tables.py, estimators.py, verdicts.py, run.py and obd/posthoc/ (the files the diagram names) |
| Diagram: the registration holds the rules, before the confirmatory run | README.md:9; obd/PREREGISTRATION.md:63 |
| Diagram and description: `data.py` downloads the dataset archive and the prior file, verifies their SHA-256 and runs the stop checks, which read no click | README.md:98, 104; obd/data.py:44-60, 125-126 |
| Diagram and description: `tables.py` sums the rows of both logs by ten-minute block | README.md:105 |
| Diagram and description: `estimators.py` computes the fixed-prior target and H1 to H7 as functions of the tables; `verdicts.py` holds the decision rules | README.md:106-107 |
| Diagram and description: `run.py` draws 10,000 bootstrap replicates over blocks; a replicate rescales the block tables and calls the same estimators | README.md:108, 110; obd/PREREGISTRATION.md:73 |
| Diagram and description: one JSON file per campaign with every statistic, interval and label and the commit that produced it | README.md:11; obd/run.py:265-274 |
| Diagram and description: post hoc analyses in `obd/posthoc/` with result files of their own | README.md:81; obd/posthoc/README.md:9 |
| Diagram and description: figures drawn from the result files | README.md:125 |
| Description: `obd_rescore` runs the published code through adapters, each in its own locked environment; `obd_coverage` compares rows, impressions and blocks of 5 to 180 minutes as resampling units on simulated clicks | at 31f81a3: README.md:40 |
| §4: Men's is the development campaign; code is written and checked on it; its results enter no verdict | obd/PREREGISTRATION.md:62 |
| §4: nothing computed from the files of All and Women's, beyond row counts and checks that read no click, until the code for every proposition had run on Men's and been committed | obd/PREREGISTRATION.md:58, 63, 162; README.md:98 |
| §4: the confirmatory results come from one run of that commit | obd/PREREGISTRATION.md:63; README.md:17 |
| §5: lists are reused across impressions for up to a few minutes and clicks cluster over a few minutes, so neither rows nor impressions are independent | obd/PREREGISTRATION.md:74 |
| §5: a replicate draws 1,008 ten-minute blocks with replacement; a block carries the rows of both logs that fall in it | obd/PREREGISTRATION.md:73 |
| H3: `low` if the interval of the ratio lies below 1, `high` if above, otherwise `no shortfall shown` | obd/PREREGISTRATION.md:100 |
| H3: IPS and SNIPS are `no shortfall shown` on All, on Women's and pooled | README.md:29, 31; obd/results/all.json and women.json (`h3`); obd/results/pooled.json (`h3.ips.label`, `h3.snips.label`) |
| H4: the primary proposition; the target is the BTS log's own frequencies in the same period | obd/PREREGISTRATION.md:105, 107-108 |
| H4: the gap is read only in a unit where H3 found IPS `low` | obd/PREREGISTRATION.md:116 |
| H4: every unit reads `shortfall not established; gap not read` | README.md:37; obd/results/all.json and women.json (`h4.reading`); obd/results/pooled.json (`h4.reading`) |
| A7: the files hash the user features, and on Men's one value of each feature is written differently in the two files | obd/AMENDMENTS.md:48, 50 |
| A7: fixed before any confirmatory outcome was computed | obd/AMENDMENTS.md:3 |
| A7: the two are treated as one value where exactly one value occurs only in each file | obd/AMENDMENTS.md:49 |
| A7: matched three of the four features on each confirmatory campaign; the fourth is compared as written | README.md:74; obd/results/all.json and women.json (`h7.values_matched`) |
| A7: the registered distances between the users of the two logs, 0.360 and 0.236, cannot be read as a difference in the users | README.md:74; obd/results/all.json and women.json (`quantities["h7.tv.joint"]`) |
| Not excluded: post hoc, with three-hour blocks the pooled interval is 0.897 to 1.056 | README.md:86; obd/posthoc/README.md:187; obd/posthoc/results/blocks.json (`pooled["180"].ips`) |
| Block length: it and the thresholds of H1 were fixed with the Men's results in view | obd/PREREGISTRATION.md:64 |
| Block length: no user id; dependence beyond a ten-minute block, such as visits of one user spread over the day, is not in the intervals | obd/PREREGISTRATION.md:74, 152 |
| Main question: the study set out to measure how much of the gap the evaluation target accounts for | obd/PREREGISTRATION.md:7; README.md:7 |
| Main question: the aligned estimate is not distinguishable from the on-policy value in any unit | README.md:34, 71 |
| Main question: the paired change excludes 0 only pooled, where the lower end of its interval is 0.002 | README.md:35, 71 |
| Public data: the Beta parameters in force at any time, the update interval and which version served a row are not in the data | obd/PREREGISTRATION.md:143-144 |
| Public data: whether the recorded propensities of the BTS log are internally consistent is undetermined on both campaigns | obd/PREREGISTRATION.md:89; README.md:27, 69 |
| Public data: All is not a clean hold-out from the development campaign | obd/PREREGISTRATION.md:150; obd/posthoc/README.md:391 |
| Public data: the check was made after the results and reads the prior file only, no click | obd/posthoc/README.md:379, 381 |
| Public data: all 34 Beta parameter pairs of Men's are among the 80 of All, in the same order, and none of the 46 of Women's | obd/posthoc/README.md:388-390; obd/posthoc/results/prior.json (`pairs`, `shared.men.all`, `shared.women.all`) |
| Public data: before the registration, three public repositories had already estimated BTS against targets built from the BTS logs | at 31f81a3: README.md:64; docs/obd-results.md:132 |
| Coverage: `obd_coverage` keeps the rows of the logs and draws clicks with known dependence, so that the coverage of a nominal 95% interval can be counted | at 31f81a3: README.md:11; obd_coverage/README.md:3 |
| Coverage: it does not show that the real logs have that dependence | at 31f81a3: README.md:63 |
| Coverage: scenario M gives all of the published variance ratio to dependence, an upper reading of short-range dependence; if part of the ratio is a moving click rate, rows and impressions cover more | at 31f81a3: README.md:63; obd_coverage/README.md:157 |
| Coverage: several strengths were cut back to weaker ones | at 31f81a3: README.md:63; obd_coverage/README.md:7, 158 |
| Coverage: with a scenario fitted to direct measurements of the real clicks (F), rows cover 0.905 on All (`under-covers`) and 0.922 on Women's (`unresolved`), which the extension's registration counts against the row result on Women's | at 31f81a3: README.md:11; obd_coverage/results/extension/cells.md:7, 327; obd_coverage/README.md:150 |
| Coverage: with added groups of sessions that span an hour (scenario H), ten-minute blocks cover 0.907 on All and 0.850 on Women's | at 6a276af: obd_coverage/README.md:13, 67, 78, 99; obd_coverage/results/coverage.json (`all.H.cells.ips_ratio["10"].coverage`, `women.H.cells.ips_ratio["10"].coverage`) |
| Coverage: with groups that span a day (scenario U), no block length is adequate | at 6a276af: obd_coverage/README.md:13, 68, 79, 98; obd_coverage/results/coverage.json (`reading.by_campaign.all` and `women`: `3_shortest_adequate_block.U`; `reading.against_ten_minute_intervals.no_length_adequate_in_U`) |
| Coverage: H and U were tuned so that the true variance exceeds what ten-minute blocks see | at 31f81a3: obd_coverage/README.md:115 |
| Coverage: on Women's the ten-minute intervals of `obd` are not shown to cover | at 31f81a3: README.md:63; obd_coverage/README.md:112 |
| Coverage: the registration was written with the results of `obd` known, so with respect to `obd` the study is post hoc | at 31f81a3: README.md:19 |
| Report: technical report, PDF, its title | at c5ed86f: obd/report.pdf, title page |
| Report: the re-scoring paper, PDF | at b6988e1: obd_rescore/report.pdf, the same file as obd-rescore/main.pdf in github.com/sHyanorn/papers at commit 739d42e |
| Limit, re-scoring item: `obd_rescore` fixes the references at their full-data values and fits BLUE's reward model once; `contradicted` is not an asymptotic statement | at 31f81a3: README.md:62; obd_rescore/README.md:115 |
| Limit, re-scoring item: on All and Women's the BLUE claim is `not contradicted`, which does not show that BLUE is unbiased | at 31f81a3: obd_rescore/README.md:115; obd_rescore/results/labels.json (`c2.all.unbiasedness`, `c2.women.unbiasedness`) |
| Limit, re-scoring item: `R_IPS` is itself an estimate from the random log, with its own sampling error | at 31f81a3: README.md:62 |
| Limit, re-scoring item: `flips` does not show that MIPS (w/ SLOPE) is worse in general | at 31f81a3: README.md:62 |
| Limit, re-scoring item: with the own-pair target the MIPS label is `flips` on all three campaigns, with rows or blocks, against both references | at 31f81a3: README.md:9; obd_rescore/results/labels.json (`c1.all`, `c1.men`, `c1.women`: `rows/own`, `blocks/own`) |
| Limit, re-scoring item: a later study, `obd_rescore2`, re-scores two later claims whose code builds the target of All as the code of the MIPS comparison does, with the probability of one (item, position) pair put on another | at 31f81a3: README.md:21; obd_rescore2/README.md:3, 5-6 |
| Limit, re-scoring item: every replication that ran is `reproduced` | at 31f81a3: obd_rescore2/README.md:8, 20-21; obd_rescore2/results/replication.json |
| Limit, re-scoring item: the same setting as C1's primary cell (All, ten-minute blocks, own-pair target, against `R_IPS`) | at 31f81a3: README.md:9, 21; obd_rescore2/README.md:8, 34-35 |
| Limit, re-scoring item: Cief et al. (ECIR 2024), learned MIPS outperforms IPS, `holds` in the registered reading "most runs"; each of the three learned variants closer in 312 to 329 of 500 runs | at 31f81a3: README.md:21; obd_rescore2/README.md:5, 8, 34, 102; obd_rescore2/results/c3.json, labels.json |
| Limit, re-scoring item: Guzmán Olivares et al. (AISTATS 2025), CHIPS ML better than MIPS (w/ SLOPE), `flips` at 100,000 rows; `d` = `p_C - p_M`, the shares of runs in which CHIPS ML and MIPS (w/ SLOPE) are closer than IPS, is -0.054 (-0.076 to -0.034) | at 31f81a3: README.md:21; obd_rescore2/README.md:6, 8, 35; obd_rescore2/results/c4.json, labels.json |
| Limit, re-scoring item: this `flips` does not show that CHIPS is worse than MIPS (w/ SLOPE) in general | at 31f81a3: obd_rescore2/README.md:105 |
| Limit, re-scoring item: the replication at 500,000 rows was not run, so the published "+7%" at that size is not checked | at 31f81a3: README.md:21; obd_rescore2/README.md:6, 8, 124 |
| Limit, re-scoring item: the labels describe each protocol's resampling within one week of logs | at 31f81a3: README.md:13; obd_rescore2/README.md:8, 119 |
