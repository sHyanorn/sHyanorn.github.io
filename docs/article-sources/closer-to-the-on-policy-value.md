# Sources: An estimator closer to the on-policy value can be further from its target

Article: `src/content/articles/closer-to-the-on-policy-value.mdx`.

All paths are in github.com/sHyanorn/ope-checks at commit 33ace97, except the rows that start with "arXiv" or "Code", which were read in the paper or at the commit they name. The papers set estimator names in small capitals; their HTML renders them in lower case ("blue", "β-ips"), and the note writes them as the registration does.

| Number | Source |
|---|---|
| The benchmark estimates the BTS click rate from the uniform random log and scores each estimate against `V_on` | obd_rescore/PREREGISTRATION.md:5 |
| `V_on`: the mean click of the whole BTS log | obd_rescore/PREREGISTRATION.md:134 |
| The target from the published Beta prior, by Monte Carlo draws; the first study found on its confirmatory campaigns, All and Women's, that it is not the policy that produced the BTS log (H1 "inconsistent"); Men's, the development campaign, entered no verdict | obd_rescore/README.md:3; obd_rescore/PREREGISTRATION.md:5, 25; obd/PREREGISTRATION.md:5; README.md:5, 13, 29 |
| Quoted: "an estimator closer to `V_on` can be further from the value of the policy it evaluates" | obd_rescore/PREREGISTRATION.md:5 |
| `obd_rescore` scores against `R_IPS` and `V_on`; `R_IPS` the IPS of the same target on the whole random log, unbiased for the value of the target as applied; on Men's also `R_SNIPS` | obd_rescore/README.md:3; obd_rescore/PREREGISTRATION.md:9, 137-138 |
| Both replications reproduced; both comparisons depend on the reference | obd_rescore/README.md:8, 114; obd_rescore/PREREGISTRATION.md:232 |
| Published target, rows, All: 400 of 500 against `V_on`, holds; 213 against the target, flips | obd_rescore/README.md:34, 38 |
| As the code applies it, the target gives 238 of the 240 (item, position) pairs the probability of another pair | obd_rescore/README.md:10; obd_rescore/PREREGISTRATION.md:29 |
| Primary: All, blocks, own-pair target, against `R_IPS`: MIPS (w/ SLOPE) closer in 91 of 500, IPS in 409; `q` = 0.818 (0.782 to 0.849), 95% Wilson; flips | obd_rescore/README.md:8, 29, 41; obd_rescore/PREREGISTRATION.md:178 |
| Men's full data: `BLUE - V_on` is -0.000055; `BLUE - R_IPS` is 0.000677 | obd_rescore/README.md:87 |
| `BLUE - IPS` over 2,000 replicates of ten-minute blocks: 0.000107 to 0.000898, excludes 0; "BLUE remains unbiased" contradicted at the full size of the data, with the reward model and the target fixed | obd_rescore/README.md:8, 30 |
| Registration committed before any code of the published comparisons ran on the dataset and before any estimate, reference or interval of the study was computed from it; its Section 4 lists what was seen and computed before | obd_rescore/README.md:12; obd_rescore/PREREGISTRATION.md:66-91 |
| The labels describe the resampling of each protocol, with the references fixed at their full-data values | obd_rescore/README.md:8, 129 |
| One week of logs from two policies on ZOZOTOWN, uniform random and BTS, in three campaigns | obd/PREREGISTRATION.md:5 |
| All, Men's, Women's | obd_rescore/README.md:96-100 |
| On a uniform random log the IPS of a fixed target is unbiased for its value; `R_IPS` weights each row by the target's probability of its pair over the recorded propensity | obd_rescore/PREREGISTRATION.md:5, 135, 137 |
| Both references fixed at their full-data values within the resampling, as `V_on` in the published protocols | obd_rescore/PREREGISTRATION.md:140, 145 |
| Labels: strictly closer; "holds" if the lower end of the 95% Wilson interval of `p` is above 0.5, "flips" if that of `q` is, "undecided" otherwise; with 500 runs "holds" needs at least 272 | obd_rescore/PREREGISTRATION.md:177-179 |
| Saito and Joachims (2022); All; quoted "MIPS (w/ SLOPE) outperforms IPS in about 80% of the simulation runs" | obd_rescore/README.md:5; obd_rescore/PREREGISTRATION.md:19-20 |
| arXiv 2202.06317v2: the quoted sentence; 100,000 observations from the "ALL" campaign; 150 bootstrapped samples | Section 4.2, "Real-World Data", paragraph "Results." and the paragraph before it |
| Protocol: 150 runs of 100,000 rows drawn with replacement; error the squared distance from `V_on` divided by that of IPS | obd_rescore/PREREGISTRATION.md:23, 26 |
| Replication: MIPS (w/ SLOPE) closer in 120 of 150 runs, IPS in 30; `p` = 0.80, 95% Wilson interval 0.73 to 0.86; tolerance 0.065; reproduced | obd_rescore/README.md:22; obd_rescore/PREREGISTRATION.md:202 |
| 240 actions; item a at position k numbered 3a + k; the logged action 80k + a; positions counted from 0; IPS reads the array at the logged action, MIPS at every action; 238 of the 240; only item 0 at position 0 and item 79 at position 2 keep their own; item 23 at the third position weighted by item 61 at the first, about 0.198 under the prior; mass 0.14, 0.30 and 0.56 on the three positions; total variation distance 0.76 over 240 pairs | obd_rescore/PREREGISTRATION.md:24, 29 |
| Code: the reshape `pi_e.reshape(sample_size, 240, 1) / 3` and the logged numbering `self.position * self.n_actions + self.action` | github.com/usaito/icml2022-mips at 08d65ce, src/real/main.py:168 and :70 |
| Code: MIPS reads the target at every action (`pi_e=action_dist_e[:, :, 0]`, `w_x_a = pi_e / pi_b`) and fits its action model on the logged numbering | github.com/usaito/icml2022-mips at 08d65ce, src/real/ope.py:39, 65, 67-70 |
| Code: IPS reads `action_dist[np.arange(action.shape[0]), action, position]`; the target's array has shape (n_rounds, n_actions, len_list) | obp 0.5.5 source distribution (sha256 114bff28...), obp/ope/estimators.py:334; obp/policy/contextfree.py:139 |
| Two targets from the same draws: the published target carries the replication, the own-pair target gives the primary label | obd_rescore/README.md:10; obd_rescore/PREREGISTRATION.md:30, 156 |
| Mean of `R_IPS,t / V_on` over runs: 0.601, 0.770, 0.775 published; 0.948, 0.891, 1.005 own-pair (also the closing sentence, on All: 0.601 to 0.948) | obd_rescore/README.md:51 |
| Runs drawn as 100,000 rows, as published, or as ten-minute blocks with replacement holding about 100,000 rows; 500 runs; the published runs are 0 to 149 | obd_rescore/PREREGISTRATION.md:151-154; obd_rescore/README.md:16 |
| Table: runs out of 500 in which MIPS (w/ SLOPE) is closer than IPS; Men's shows `R_IPS` and `R_SNIPS` and their combined label | obd_rescore/README.md:34 |
| All, rows, published: 400, holds; 213, flips | obd_rescore/README.md:38 |
| All, blocks, published: 367, holds; 274, holds | obd_rescore/README.md:39 |
| All, rows, own-pair: 16, flips; 52, flips | obd_rescore/README.md:40 |
| All, blocks, own-pair: 46, flips; 91, flips | obd_rescore/README.md:41 |
| Men's, rows, published: 232, undecided; 354 and 355, holds | obd_rescore/README.md:42 |
| Men's, blocks, published: 227, flips; 356 and 357, holds | obd_rescore/README.md:43 |
| Men's, rows, own-pair: 9, flips; 81 and 54, flips | obd_rescore/README.md:44 |
| Men's, blocks, own-pair: 57, flips; 160 and 135, flips | obd_rescore/README.md:45 |
| Women's, rows, published: 274, holds; 365, holds | obd_rescore/README.md:46 |
| Women's, blocks, published: 259, undecided; 353, holds | obd_rescore/README.md:47 |
| Women's, rows, own-pair: 42, flips; 39, flips | obd_rescore/README.md:48 |
| Women's, blocks, own-pair: 88, flips; 84, flips | obd_rescore/README.md:49 |
| The published protocol extended from 150 runs to 500 | obd_rescore/README.md:16, 22; obd_rescore/PREREGISTRATION.md:23, 154 |
| Mean over runs of `(estimate - V) / V_on`, All, rows, published: 0.065 (MIPS) and 0.004 (IPS) against `R_IPS`; -0.334 and -0.395 against `V_on` | obd_rescore/README.md:52 |
| Quoted, the study's README: "shows that the published comparison depends on the reference. It does not show that MIPS (w/ SLOPE) is worse in general." | obd_rescore/README.md:114 |
| Of the six rows of the published target, only All with rows goes from "holds" against `V_on` to "flips" against the target; Men's undecided (rows) and flips (blocks) against `V_on`, holds against the target | obd_rescore/README.md:38, 39, 42, 43, 46, 47 |
| Own-pair target: flips against both references on every campaign and arm | obd_rescore/README.md:113 |
| Own-pair, All, rows: -0.210 (MIPS) and 0.0005 (IPS) against `R_IPS`; -0.263 and -0.052 against `V_on` | obd_rescore/README.md:52 |
| Expected before any MIPS estimate: the standard deviation of the IPS ratio at 100,000 rows, about 0.106, larger than the distance 0.052 between the IPS ratio and 1 on All; the registration allowed that the published 80% "may hold against both references" | obd_rescore/PREREGISTRATION.md:78-79; obd_rescore/README.md:113 |
| No rule attributes a change of label to the reference or to the resampling unit | obd_rescore/PREREGISTRATION.md:194 |
| Jeunen (2025); BLUE; the claims "BLUE remains unbiased, but with significantly reduced variance", "bring it closer to V(π)"; Men's | obd_rescore/README.md:6; obd_rescore/PREREGISTRATION.md:35-37 |
| arXiv 2508.07914v1: the two quoted phrases and "leverages the covariance structure"; Men's campaign; "three (asymptotically) unbiased but complementary estimators: β-ips, snips and dr" | Section 4.2, "Open Bandit Dataset and Pipeline" (the paragraph after Figure 3, and "Ablation study results"); caption of Figure 3 |
| The notebook's V(π) equals `V_on` of Men's in every printed digit | obd_rescore/PREREGISTRATION.md:85; obd_rescore/README.md:102 |
| One estimate per estimator on the whole random log of Men's | obd_rescore/PREREGISTRATION.md:41, 48 |
| Replication: IPS, SNIPS, beta-IPS, DR, DM and `V_on` equal the printed values; BLUE differs by 1.9e-15 | obd_rescore/README.md:23 |
| Full-data estimates, Men's: 0.0066877, 0.0060110, 0.0061273, 0.0061520, 0.0061190, 0.0051271, 0.0067427 | obd_rescore/README.md:80, 83 |
| On the full data IPS is `R_IPS`; `R_IPS` is 0.891 of `V_on` in C2 | obd_rescore/PREREGISTRATION.md:48; obd_rescore/README.md:96, 99, 107 |
| On the full data of Men's BLUE is closer to `V_on` than each of the five estimates, as published | obd_rescore/README.md:86 |
| 2,000 replicates of ten-minute blocks; the reward model and the target kept as fitted on the full data | obd_rescore/README.md:16; obd_rescore/PREREGISTRATION.md:162 |
| Men's, against `V_on`: BLUE closer than IPS in 1,777 of 2,000, holds against all five; against `R_IPS`: 424, flips; against `R_SNIPS`: 618, flips | obd_rescore/README.md:63, 66, 72-74 |
| Section 4 of the registration expected "flips" against the target and "holds" against `V_on` on Men's | obd_rescore/README.md:113; obd_rescore/PREREGISTRATION.md:89 |
| IPS unbiased for the target's value, so if BLUE is unbiased `BLUE - IPS` has expectation 0; the 2.5th and 97.5th percentiles; excludes 0 means contradicted | obd_rescore/PREREGISTRATION.md:47, 187 |
| Quoted, the study's README: the meaning of "contradicted" (95% level); "does not show that BLUE is unbiased" | obd_rescore/README.md:115 |
| All and Women's: -0.000441 to 0.000585 and -0.000165 to 0.000362; not contradicted; distance labels flip against both references | obd_rescore/README.md:62, 64 |
| The variance half of C2 and the part of C1 on the other estimators have no label | obd_rescore/README.md:116 |
| Limits: one resampling, no other week; `R_IPS` sampling error common to all estimators; reward model fitted once; ten-minute blocks; All's prior holds all 34 parameter pairs of Men's in the same order; no common item identifier, so the dependence is an inference | obd_rescore/README.md:129-133; obd_rescore/PREREGISTRATION.md:230 |
| No published number for the MIPS comparison (C1) on Men's and Women's or for BLUE (C2) on All and Women's; C2's replicates are this study's | obd_rescore/PREREGISTRATION.md:229 |
| Block runs vary in size around 100,000 rows; IPS on them unbiased for `R_IPS` only up to the bias of a ratio | obd_rescore/PREREGISTRATION.md:231 |
| The other published comparisons listed by the registration not assessed | obd_rescore/PREREGISTRATION.md:50-55, 232 |
