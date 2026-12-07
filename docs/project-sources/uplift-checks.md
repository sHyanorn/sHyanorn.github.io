# Sources: uplift-checks

Content: `src/content/projects/uplift-checks.json`. Figures: `scripts/figures.ts`.

All paths are in github.com/sHyanorn/uplift-checks at commit 3c19af2 (3c19af236b7c5503b58604db98e51c8e945b3398). README, RES, PRE, AMD and DEC are `README.md`, `ranking/RESULTS.md`, `ranking/PREREGISTRATION.md`, `ranking/AMENDMENTS.md` and `DECISIONS.md`; EPRE and EREADME are `efin/PREREGISTRATION.md` and `efin/README.md`; CMP is `compare/README.md`; `:n` is a line number. Values are as RESULTS prints them, three significant figures; the JSON files in `ranking/results/` hold the unrounded ones.

| Number or claim | Source | Value |
| --- | --- | --- |
| Summary: a pre-registered study of how uplift models are compared, on Criteo Uplift v2.1, Lazada and Hillstrom with randomised test sets | README:3; PRE:1, 5 | |
| Summary, Problem 2: nine models; tuned by validation R-loss; fourteen versions of Qini, uplift and RATE; simultaneous intervals over half-samples for the eight own versions (V2*, V3, V4, V5, V6, V9, V10, V11) | README:39-41; PRE:8, 101-120, 138-146, 171 | 9, 14, 8 |
| Summary, Metric 1: Criteo `visit`, 4,195,534 test rows, 10 of 36 pairs separated, "mixed"; Lazada and Hillstrom none | README:5, 25, 28; RES:10, 64-65 | 10, 0, 0 |
| Metric 1, Rule H2: under V6 or V11, RATE with Qini (QINI) or AUTOC weights, in a family of 72 | RES:59-61; PRE:113, 118, 193-194 | 72 |
| Summary, figure 2: each deep model, as implemented here, "undecided" against the best non-deep one on all three | README:5, 29; RES:125 | |
| Summary, Metric 3, figure 1: EFIN's published gain 0.0167 over a neural T-learner, ours 0.00284 over our LightGBM T-learner; they differ by more than both test sets' sampling error allows, "published gain contradicted"; z 3.20, critical value 2.72; the label does not say which is right | README:5, 30; RES:130, 133; PRE:202-203, 209-210, 297 | 0.0167, 0.00284, 3.20, 2.72 |
| Summary, Problem 4, Limit 4: a second registration runs EFIN from its authors' code; it has committed its data step; no fit is committed and it has no result | README:7; EPRE:1, 3, 7-8; EREADME:3, 29-34; efin/records/counts.json (data step committed, no fit record or result file at 3c19af2). "Fits running" is the PM's statement of 2026-12-07 in the brief, not a repository line | |
| Tags: Python / Uplift modelling / Pre-registration / LightGBM / PyTorch | README:39, 45; ranking/pyproject.toml; PRE:1 | |
| Figure 1: published gains 0.0167 (Criteo EFIN), 0.0010 (Criteo TARNet), 0.0021 (Lazada DESCN), Table 4 of Liu et al. (2024); ours with simultaneous intervals; labels | RES:91, 93, 107, 129-131; PRE:203 | as drawn |
| Figure 1 caption: three positive gains; all five seed values below 0.0167; Liu et al. used a neural T-learner | PRE:203, 209, 297; RES:130, 135 | 0.00284, 0.00161, 0.00258, 0.000402, 0.00333 |
| Figure 2: values and simultaneous intervals against the non-deep model with the smallest validation R-loss: Criteo against the X-learner, Lazada and Hillstrom against the DR-learner; in V2*, the Qini as scikit-uplift computes it (PRE:108-109) | RES:82-84, 97-99, 112-114; R* RES:12 | as drawn |
| Figure 2 caption: value at seed 0; family of 12 contrasts per dataset | RES:78; PRE:202; seed 0 = value: RES:125, 129-131 (first seed value equals the value) | 12 |
| Figure 2 caption: Criteo TARNet's interval below 0, seeds 1 to 4 positive where seed 0 is negative, seed rule fails | RES:125 | −0.00614, 0.00196, 0.00690, 0.00526, 0.00204 |
| Figure 2 caption: Criteo read on a WSL 2 virtual machine with 11.68 GiB of memory, as an amendment records | AMD:34 (amendment 11); README:45 | 11.68 GiB |
| Figure 2 caption: the results do not name the machine of the other two reads | `ranking/results/lazada.json` and `hillstrom.json`, `resources` (peak memory and cache only) | |
| Figure 3, Metric 4: gaps below the detectable difference at the paper's test size (`MDD_L`): Liu et al. 2024 on Criteo (L1 Criteo) 25 of 78, Liu et al. 2023 (L2) 0 of 11, Singh 2026 (L4) 2 of 3, Liu et al. 2024 on Lazada (L1 Lazada) 78 of 78, Zhong et al. 2022 (L3) 6 of 7; labels | RES:156-160; groups to papers PRE:217-223 | |
| Figure 3: percentages | 25/78, 0/11, 2/3, 78/78, 6/7 from RES:156-160, divided here and rounded to one decimal | 32.1, 0, 66.7, 100, 85.7 |
| Figure 3: the rule's line at 50% | PRE:228 (`s_L > 0.5`) | 50 |
| Figure 3 caption: the detectable difference at the paper's test size, the median over our 36 pairs scaled to that size; more than half; Liu et al. 2024 on Criteo at 10% of all rows, the largest plausible | PRE:217-228 | |
| Metric 4: Liu et al. (2024) Table 4 on Lazada, `MDD_L` 0.0266; 80% power | RES:159; PRE:146, 231 | 0.0266 |
| Metric 2, Problem 3: three pairs on Criteo separated by V2*, V3, V4 and V9, four versions of the Qini and uplift statistics, and reversed by V6's point value; H1a "a separated pair reversed"; V2* is scikit-uplift's Qini, V6 RATE with Qini weights | RES:36, 55; README:27; CMP:65; PRE:108-118, 124 | 3 |
| Problem 3: on Lazada and Hillstrom no pair separated under any H1a version, so no statement of agreement | RES:26-32, 36, 41; README:34 | |
| Words inside the figures: "Gain in Qini over a T-learner: published and ours" / "published, Liu et al. 2024" / "ours, seed 0 and 95% interval" / row labels "<dataset>, <model>, published" and "<dataset>, <model>, ours" / "contradicted" / "not tested at this size" / "model minus T-learner, Qini as scikit-uplift computes it" / "Deep model minus the best non-deep one, as implemented here" / "value at seed 0, simultaneous 95% interval" / "Criteo (visit), against the X-learner" / "Lazada, against the DR-learner" / "Hillstrom, against the DR-learner" / "difference in Qini, scikit-uplift" / "Published gaps below the detectable difference" / "Liu et al. 2024, Criteo", "Liu et al. 2023", "Singh 2026", "Liu et al. 2024, Lazada", "Zhong et al. 2022" / "share of gaps below the detectable difference, %" | as the rows above; PRE:108-109 (V2*, scikit-uplift's Qini), 217-223 (groups and papers); RES:12 (X on Criteo, DR on Lazada and Hillstrom) | |
| Metrics note: each test set read once, after freezing and a dry run; Lazada and Hillstrom 2026-11-24, Criteo 2026-12-03 | README:21; RES:5, 13; PRE:91-93 | |
| Metrics note: 2,000 half-sample replicates over groups of identical features; simultaneous over the family; separated when the interval excludes 0 and seeds 0 to 4 agree; 2.80 SE, two-sided 5%, 80% power | README:41; PRE:140-146 | 2,000, 2.80 |
| Metrics note, Limit 1: tuned by validation R-loss, not by Qini as in the papers compared (L1 to L3: Liu et al. 2023 and 2024, Zhong et al. 2022) | README:5, 39; PRE:217-222, 291 | |
| Metrics, report link: Results | RES:1 | |
| Problem 1: Qini or uplift curve on a randomised test set; published comparisons differ in curve, normalisation, software and test size; most one number without an interval; Criteo T-learner QINI 0.1053 and Qini 0.3503, with different base learners and different definitions of the statistic | PRE:5 | 0.1053, 0.3503 |
| Problem 2: the three questions; Q1 given the same predictions, do implementations and definitions rank the models alike | PRE:7-9; README:13-15 | |
| Problem 2: propositions numbered H1 to H7, sections §1 to §16 | PRE:173, 191, 200, 212, 235, 242, 251; section headings PRE:3-308 | |
| Problem 2: the models, LightGBM learners, EconML causal forest, TARNet, DESCN, EFIN in PyTorch from the papers' descriptions | README:39; PRE:8, 292 | |
| Problem 2: registration fixed the questions, data, models, statistics and decision rules before any model was evaluated | README:3 | |
| Problem 3: H2 10 of 36 "mixed", none on Lazada and Hillstrom | README:28; RES:64-65 | |
| Problem 3: H3 "undecided" for all three on all three datasets; R* the non-deep model with smallest validation R-loss | README:29, 34; RES:125; PRE:167 | |
| Problem 3: H4 counts | README:31; RES:156-160, 162 | |
| Problem 3: H5, value under a budget, AIPW label with marginal intervals; only T labelled different from R*, "lower" on Criteo at each of three budgets | README:32; RES:180, 188, 196; PRE:237-238 | |
| Problem 4: second registration committed before any of its fits; authors' released code; Criteo rows outside the first study's test set; neural T-learner, this study's EFIN and LightGBM T-learner; 0.0202 and 0.0167; four pieces of the gap | README:7; EPRE:3, 7-8, 13; EREADME:3 | 0.0202, 0.0167, 0.00284 |
| Problem 4: data step committed, 6,232,472 training, 890,353 validation and 1,780,707 test rows; no fit committed | efin/records/counts.json; no fit record or result file under efin/ at 3c19af2 | 6,232,472, 890,353, 1,780,707 |
| Architecture: `data.py` downloads, SHA-256, stop checks; `roles.py` roles from features, identical features share one | ranking/src/uplift_ranking/data.py:1-3; roles.py:1-3; PRE:48 | |
| Architecture: `learners.py`, `forest.py`, `deep.py`; `tuning.py` 20 configurations with a fixed seed, selection by validation R-loss from committed trial records | README:39; ranking/src/uplift_ranking/learners.py:1, forest.py:1, deep.py:1, tuning.py:1-3; PRE:276-278 | 20 |
| Architecture: `run.py` final fits at seeds 0 to 4, manifest, dry run; read entry committed, then the test rows once | ranking/src/uplift_ranking/run.py:1-3; PRE:267-269, 275, 279 | |
| Architecture: `resample.py` 2,000 half-samples, SE, simultaneous intervals, detectable differences; `propositions.py` decision rules; `ranking/results/` each dataset's read and dry-run results as JSON | ranking/src/uplift_ranking/resample.py:1, propositions.py:1; RES:3; `ranking/results/` (lazada.json, hillstrom.json, criteo.json and the dry-run files) | |
| Architecture: `compare/` uplift-compare for any randomised test set, added after the three reads, tied to the study's code by a test; `efin/` the second registration | README:56, 63; CMP:3, 95; EREADME:3 | |
| Rule §5 | PRE:140-146; Yadlowsky et al. Lemma 4 at PRE:142 | 2,000, 2.80 |
| Rule §10: a second call stops, except to rerun an interrupted read | PRE:91-93, 267-270 | |
| Rule H2: family of 72; thresholds 9 and 26; median `MDD_sim` 0.000365, 0.00152, 0.00849 | PRE:193-195; RES:64-65, 69 | |
| Rule H3: R*; V2* label; rules 1 to 3; published gain test with both sampling errors; z above c* and all five seed values below g | PRE:167, 202-209 | |
| Rule H4: `MDD_L` median over 36 pairs scaled to the test size; more than half; largest plausible test size gives the smallest MDD | PRE:225-228 | |
| Limit 1: R-loss tuning; a model that does well under Qini tuning may rank differently; deep models from descriptions with recorded deviations; LightGBM T-learner where Liu et al. used a neural one | PRE:291-292, 297; README:5 | |
| Limit 2: intervals cover test-set sampling with models fixed; training variation through the seed rule; half-sample bootstrap justified for RATE, others by analogy; simulation of 400 trials of 4,000 rows, 5.25% under V3 and V6, standard errors 0.96 to 1.08, bands fixed before the runs | PRE:297, 299; CMP:91, 97; DEC:30-34, 37 | 400, 4,000, 5.25%, 0.96, 1.08 |
| Limit 3: forest on 1,000,000 of 8,385,214 training rows; duplicates kept as released, the 2024 benchmark removed them undefined; Lazada training file selective treatment, randomised test file only; Hillstrom 25,775 test rows | README:70; PRE:290, 293-294; RES:10 | |
| Limit 4: "published gain contradicted" does not say which is right; the second registration asks where the gap comes from; only its data step is committed, no result | RES:133; README:7; EPRE:8; efin/records/counts.json | |
