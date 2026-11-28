# Sources: Recently sent templates completed less often, but the value of penalizing them was not detected

Article: `src/content/articles/recency-penalty-not-detected.mdx`.

All paths are in github.com/sHyanorn/push-lab at commit e78890f, except the rows that start with "Paper", which were read in Yancey and Settles, "A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications", KDD 2020, doi 10.1145/3394486.3403351, in the PDF at research.duolingo.com/papers/yancey.kdd20.pdf. The registration is D067 with METHODS 15, committed in 89765c1; METHODS 15 has not changed since (`git diff 89765c1 e78890f -- docs/METHODS.md` touches lines 217, 227 and 267 only).

| Number | Source |
|---|---|
| Each round's template drawn uniformly from the eligible ones; three questions: replication of the paper's offline results, recency, the project's template policies | docs/METHODS.md:750-753 |
| Registered before any row value was read: known were the paper's results, the dataset's readme and metadata, and the schema and row-group layout of training part 1 | docs/DECISIONS.md:675 |
| Tier A: the value of one notification under a template policy given the logged histories is a randomized comparison; not a deployed policy, volume fatigue or long-term effects | docs/METHODS.md:790; docs/DECISIONS.md:671; README.md:29, 63 |
| Replicated for 8 of 8 policies | README.md:18 |
| Eight of the paper's policies, each against the uniform Baseline, scored by IPS; a row is replicated if the paper's lift lies inside the conservative 95% interval | docs/METHODS.md:771 |
| Descriptive curve: a template last sent within 1.5 days completes 1.4% less often (0.4% to 2.4%) than one not in the history; older showings between −1.2% and −0.5%, intervals containing 0 beyond 2.5 days | docs/DECISIONS.md:782 |
| The curve is descriptive, one parameter per band of days | docs/METHODS.md:775 |
| The paper's form: γ̂ = 0.0132 (conservative interval 0.0050 to 0.0213), γ = 0.017 consistent with these data; ĥ = 10.9 days (1.4 to 88.5), h not determined; 25,181,164 completed rounds | docs/DECISIONS.md:782 |
| RD − U +0.00174 (0.00126 to 0.00221, p = 7.8 × 10⁻¹³), RD better, with an estimate positive and below 0.0021 as expected before the run; RD − D0 +0.00029 (−0.00002 to 0.00061, p = 0.065), no detectable difference, near the expected 0.0002 | docs/DECISIONS.md:783 |
| Prior strength m = 64,517 | docs/DECISIONS.md, line 783, written `$m = 64{,}517$` |
| Expected before any run: RD − U positive and below 0.0021; RD − D0 near 0.0002, the paper's Table 6: 0.1320 against 0.1318 | docs/METHODS.md:788 |
| Yancey and Settles, KDD 2020; the dataset's Dataverse address | DATA_SOURCES.md:11 |
| Data on Harvard Dataverse, CC BY-NC 4.0; columns: time in days, interface language, eligible templates A to L, history over the prior 30 days, selected template, session completed within 2 hours (the reward); no user id | docs/METHODS.md:755 |
| 87,665,839 training rows and 114,486,159 test rows | docs/DECISIONS.md:673; docs/METHODS.md:755 |
| A row is one notification (a round) | docs/METHODS.md:755; README.md:18 |
| Paper: the data included the notification's timestamp, user ID, eligible templates, selected template, 30-day history and the reward; 34 days, the first 15 for training; templates chosen uniformly; "we have made a version of the data for our experiments in Section 3.1 available" | Section 3.1, first paragraph; Section 4, last paragraph |
| The logs span 33 days, 18 of them test days, against 34 and 19 in the paper and 35 days in the readme | docs/DECISIONS.md:779 |
| Logging check: per template, the rounds that selected it over its expected count under uniform choice; no result read if the conservative interval of a template's ratio over all rows lies wholly outside 0.995 to 1.005 | docs/METHODS.md:757 |
| No template's interval wholly outside 0.995 to 1.005; template I never eligible, C only where it is the only eligible template | docs/DECISIONS.md:780 |
| Rows of one user cannot be linked or resampled together; within-day factor from the history entries earlier on the same day; conservative standard error for any correlation between days; decisions use it; wider by up to the square root of the number of days; "this is the price of having no user id" | docs/METHODS.md:759-763 |
| The within-day factor is an approximation where rows' variances differ, as for IPS terms whose weight grows with the number of eligible templates, and can understate the inflation | docs/METHODS.md:760 |
| DL1: the paper's policies on the test rounds by IPS, arm scores from the training rounds | docs/METHODS.md:766-768 |
| DL1 rule: a row replicated if the paper's lift lies inside the conservative 95% interval | docs/METHODS.md:771 |
| Mean test reward 0.12950 against the paper's 0.1295; all eight rows replicated | docs/DECISIONS.md:781 |
| The paper's Template+UI with recency penalty: 0.1320 (Table 6); the paper's best policy | docs/METHODS.md:769, 787 |
| DL2: completion as a common level times the template's own factor; under uniform choice the common level, which carries user, language, time and history, cancels; each round compares its templates on the same user at the same time; the model's assumption; completed rounds with more than one eligible template | docs/METHODS.md:774 |
| The paper's form: the template's term lowered by γ 0.5^(d/h) | docs/METHODS.md:776 |
| "Consistent" means the data show a penalty of that size, not that 0.017 is the best weight for a policy | docs/METHODS.md:780 |
| Paper: "we guessed that the recency penalty should mostly decay within the span of a few weeks to a month, and so we chose a half-life of 15 days", from previous A/B tests; then a grid search for γ, maximum around 0.017; production with γ = 0.017 and h = 15 | Section 3.1.2; Section 3.2 |
| The policies U, RD and D0: RD's score from the weighted means over rounds that chose the template and rounds where it was eligible and not chosen, relative to the latter; penalty γ_b 0.5^(Δ/h_b); softmax; D0 with γ_b = 0; fixed γ_b 0.017, h_b 15, τ 0.005 | docs/METHODS.md:535-545 |
| DL3: scores computed once from the training rounds, both means of each arm shrunk toward its mean reward by m | docs/METHODS.md:785 |
| DL3: IPS primary, on the same test rounds; each comparison two-sided at level 0.025 (Bonferroni over the two) with the conservative standard error; labels | docs/METHODS.md:786 |
| Both 95% intervals are reported and decisions use the conservative one; the intervals given are conservative | docs/METHODS.md:763; README.md:13 |
| Before the run, two changes to METHODS 15: a template never eligible in the completed rounds with more than one eligible template gets no c_a, here C and I; in the paper's form the standard error of each parameter other than log h, γ among them, is the larger of the one from the full Hessian and the one with log h held at its estimate | docs/DECISIONS.md:705, 757, 777, 782 |
| An earlier run failed after both passes: the c_a of a template never eligible in the completed rounds with more than one eligible template made the Hessian singular | docs/DECISIONS.md:754-756 |
| Simulator: B2, RD against D0, on opens per user over 28 days; registered label "depends on the setting"; no detectable effect of the recency penalty on average; Tier C | docs/DECISIONS.md:382, 394, 399, 403 |
| Paper: the offline gain of the recency penalty "is likely an underestimate of the gain in reward for applying the recency penalty in production", because of a feedback effect "not corrected for in our offline evaluation setup": high-performing arms likely have small recency under the bandit, uncorrelated in the uniform test data | Section 3.1.2, last paragraph |
| Paper: reusing the last template "hurts reward by 0.5 %" (Table 6: Reuse Last Template 0.1289, −0.5%), taken as an idea of how important the recency penalty is in production | Section 3.1.2; Table 6 |
| Paper: footnote 8, γ may be underestimated, "But, subsequent production A/B tests showed that increasing γ even to as much as 3.4 did not significantly impact business metrics." | Footnote 8 |
| A deployed policy's choices would change later histories, for RD the recency of its favourite templates, which these logs cannot show | docs/METHODS.md:790 |
| The Duolingo results cover one notification given the logged histories; no volume fatigue or long-term effects; intervals conservative across days and approximate within a day; they rest on uniform logged choice | README.md:63 |
| DL1 to DL3 rest on uniform logged choice, the same kind of comparison as IPS on the uniform logs of OBD; DL1 and DL3 name this check among their limits | README.md:63; docs/METHODS.md:790 |
| On the full Men's campaign of OBD, IPS and DR fall below the deployed policy's click rate under the registered intervals; the target is BTS with its fixed prior, which the deployed BTS was not; the registered intervals resample impressions, which are not independent; these data do not show where the gap comes from | README.md:65; docs/METHODS.md:790 |
| On All and Women's, "no shortfall shown" | docs/DECISIONS.md:656; docs/METHODS.md:790 |
| The paper's Tables 5 to 7, as registered: Baseline 0.1295; Template+UI with recency penalty 0.1320 (+1.9%); Template+UI 0.1318 | docs/METHODS.md:769 |
| Paper: Table 5, Baseline 0.1295, Template 0.1311 (+1.2%), Template+UI 0.1318 (+1.8%), ±0.00015; Table 6, Reuse Last 0.1289 (−0.5%), Template+UI with recency penalty 0.1320 (+1.9%); Table 7, softmax at 0.02, 0.01, 0.005, 0.0025 and argmax: 0.1306, 0.1311, 0.1316, 0.1319, 0.1320 | Tables 5 to 7, as METHODS 15 lists them |
