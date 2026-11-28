# Sources: In a push simulator, none of three logging designs recovered the ordering of push volumes at the reference setting

Article: `src/content/articles/push-volume-logging-designs.mdx`.

All paths are in github.com/sHyanorn/push-lab at commit e78890f, except the rows that start with "arXiv" or "Paper", which were read on arXiv: titles, authors and dates from the arXiv API, and the text of arXiv 2202.03867v1 from its PDF. The registration is D066 with METHODS 14.7, committed in ce25315; METHODS 14.7 has not changed since (`git diff ce25315 e78890f -- docs/METHODS.md` touches lines 217, 227 and 267 and adds Section 15 after line 743). The run is D079, at commit 6e59194; its results were committed in 5f37e7d.

| Number | Source |
|---|---|
| Tier C: simulator runs with a sensitivity sweep; they can show that one policy beats another across a stated share of assumptions; they cannot give real-world effect sizes | README.md:6, 59 |
| A simulator built from KuaiRand tables runs delivery policies | README.md:38 |
| The long-horizon study has one simulated world and 5,000 users and reads its primary labels at the reference only; it does not show the size or sign of annoyance in a real app | README.md:60 |
| A user visits on day d if an organic draw succeeds or any push that day is opened; annoyance: recent volume lowers organic visits, with elasticity −ε_v at one push a day; ε_v in 0 to 0.1 | docs/METHODS.md:300, 309 |
| Reference: annoyance elasticity 0.05; fatigue half-life 7 days | docs/METHODS.md:319, 323 |
| Per-day estimation: a round is a user-day; its action is the vector of the four slot send decisions | docs/METHODS.md:624 |
| Per-day weights "cannot see that recent volume lowers later organic visits" | docs/METHODS.md:685 |
| Carryover sweep: 24 settings on one-at-a-time grids | docs/DECISIONS.md:487 |
| Post hoc: at the reference, DR estimates N − T at −0.0044 (−0.0065 to −0.0023) against a truth of +0.0129 (0.0125 to 0.0133); DR reverses N − T at 23 of the 24 settings, all but annoyance 0 | docs/DECISIONS.md:511 |
| The long-horizon study was "Made after the carryover sweep (D047, D048), in which per-day DR reverses the ordering of no pushes against one push a day at 23 of 24 settings" | docs/DECISIONS.md:662 |
| Four targets run from day 0 with uniform templates: N, T½ (T on a seeded half of user-days), T (one push a day at the user's best slot), T2 (the two best slots); the value is the mean active-day share per user-day over the 28 days on the 5,000 evaluation users; D_N and D_T2 primary | docs/METHODS.md:687 |
| Truth: 200 online runs of each target, the same seeds for all four targets, D_X the mean of 200 paired differences; exact values in the control | docs/METHODS.md:689 |
| E1, the exploration policy: send probability 0.775 at the best slot and 0.075 at each other slot; E2, each user's arm drawn uniformly at the start of each week; E3, a four-arm A/B test, one arm per user for all 28 days | docs/METHODS.md:692-694 |
| The exploration policy's expected volume is one push a day | docs/METHODS.md:339 |
| Primary: SMIS and FQE on E1, PDIS-week, SMIS-week and FQE-week on E2, arm means on E3; a design recovers the ordering if one of its primary estimators recovers both differences; 12 primary labels at the reference; everything else is secondary | docs/METHODS.md:724 |
| PDIS, the product of the weights up to round t (Precup et al. 2000); SMIS, the round's weight times an estimate of the ratio of the target's share of users in the state to the logs' share (Xie et al. 2019); FQE, fitted backwards on the state features and the action, of the reward plus the next round's fitted value (Le et al. 2019); arm means, each target's mean reward over the users of its arm | docs/METHODS.md:700-703 |
| SMIS is consistent when the state holds everything that carries over and every action the target takes in a state is logged there | docs/METHODS.md:701 |
| S0: deliveries, opens and active days over the previous 7 days; SMIS bins them into 60 states | docs/METHODS.md:708 |
| Validated: bias interval contains 0 and, at the reference (50 logs), the Wilson interval of coverage contains 0.95; direction from the 95% t interval of the mean over log seeds against the truth; separation: on the truth's side of 0 by more than 1.96 standard deviations; recovers the ordering: validated, direction correct, separation at least 0.8 | docs/METHODS.md:717-720 |
| Implementation check: PDIS-week and arm means are unbiased by construction; 12 bias intervals in the control and at the reference; if any excludes 0, no result is interpreted | docs/METHODS.md:723 |
| A prototype on synthetic inputs (no KuaiRand user and no setting of this design) led to three choices, E3 among them | docs/DECISIONS.md:665 |
| Fixed before any run: the implementation check uses t quantiles; with normal quantiles and 10 logs in the control it fails about 13% of unbiased simulated runs of the summary code, about 4.9% with t quantiles; the validation verdicts keep the normal quantile, under which an unbiased estimator with 10 logs is labelled biased about 8% of the time rather than 5% | docs/DECISIONS.md:688, 693 |
| Git: D069 was added in 9f1a87c (2026-11-14T21:36:03Z), after the registration in ce25315 (2026-11-14T13:00:39Z) and before the run at 6e59194 (2026-11-15T04:32:10Z) | git log of docs/DECISIONS.md |
| Expectation before any run: no design recovers the ordering at this sample size, "which is itself a finding" | docs/METHODS.md:727 |
| Under E1 a user-day sends nothing with probability about 0.18 and at exactly the two best slots about 0.05; a user-week following N throughout about 6 × 10⁻⁶, T2 about 8 × 10⁻¹⁰; the E1 logs hold almost none; "must extrapolate to those targets; E2 and E3 log them." | docs/METHODS.md:696 |
| Implementation check: all 12 bias intervals contain 0, so the results are read | docs/DECISIONS.md:769 |
| At the reference with S0, truth D_N = 0.0129 and D_T2 = −0.0148; E1: SMIS reverses D_N, not validated for D_T2 (under-coverage); FQE not validated for D_N (bias, under-coverage), reverses D_T2; E2: PDIS-week and SMIS-week validated, do not separate for both; FQE-week correct direction for both, not validated (bias for both, under-coverage for D_T2); E3: arm means validated, do not separate for both, separation 0.28 and 0.52; no design recovers the ordering, as METHODS 14.7 expected | docs/DECISIONS.md:770 |
| Settings: the no-carryover control; the reference; annoyance elasticity 0, 0.025, 0.075 and 0.1; fatigue half-life 3 and 14 days, the others at the reference; 50 logs at the reference, 10 elsewhere | docs/METHODS.md:713, 717 |
| With 10 logs, validation reads the bias interval alone | docs/METHODS.md:717; docs/DECISIONS.md:690 |
| The control sets annoyance to 0 among others | docs/METHODS.md:644 |
| SMIS favors one push a day over none on the exploration logs, the reverse of the truth, at 6 of the 8 settings, every one in which pushes annoy users | README.md:19 |
| S0 and the simulator's annoyance both count recent deliveries; the 7-day window of S0 is close to the reference fatigue half-life of 7 days | docs/DECISIONS.md:664 |
| Controls: S-oracle, the simulator's carryover state in place of deliveries and opens; S-half and S-double, deliveries replaced by the decayed volume at half and twice the setting's fatigue half-life; state reading: with S-oracle the bias interval contains 0 and the direction is correct, with none of S0, S-half and S-double; read at the reference and at the two fatigue half-life settings | docs/METHODS.md:709, 725 |
| No estimator depends on knowing the simulator's memory, at the reference or at either fatigue half-life | docs/DECISIONS.md:771 |
| The state controls are for SMIS and FQE on E1 and E2 and run on the first 10 log seeds at the reference and at the two fatigue half-life settings; at the reference the state reading compares S0 with the controls on the same first 10 logs | docs/METHODS.md:709, 713; docs/DECISIONS.md:691 |
| E3 is the plain A/B test, "the answer a long-horizon estimator should match" | docs/DECISIONS.md:663 |
| Descriptive, fixed in advance: the arm-mean half-width projected to all 27,285 users by the square root of the ratio of users | docs/METHODS.md:726 |
| The half-width of D_N and D_T2, projected to all 27,285 users, is about 0.007 | docs/DECISIONS.md:772 |
| The simulated population is all 27,285 KuaiRand-Pure users | docs/METHODS.md:269 |
| FQE on E1 keeps its fitted models and resamples only users, which leaves fitting noise out; coverage expected to fall short; a not validated for under-coverage alone is read first as this cause | docs/METHODS.md:711 |
| The run took 3,800.5 s | docs/DECISIONS.md:768 |
| Whether a full rerun reproduces the long-horizon results number by number was not checked | docs/DECISIONS.md:805 |
| Precup, Sutton and Singh (2000), "Eligibility Traces for Off-Policy Policy Evaluation", ICML 2000, as the project's methods cite it; not on arXiv and not opened | docs/METHODS.md:730 |
| arXiv 1906.03393: Tengyang Xie, Yifei Ma, Yu-Xiang Wang, "Towards Optimal Off-Policy Evaluation for Reinforcement Learning with Marginalized Importance Sampling", first version 2019-06-08; METHODS 14.7 cites it as NeurIPS 2019 | arXiv API |
| arXiv 1903.08738: Hoang M. Le, Cameron Voloshin, Yisong Yue, "Batch Policy Learning under Constraints", 2019-03-20; METHODS 14.7 cites it as ICML 2019 | arXiv API |
| Yuan et al. (2022) use state-marginalized weighting, with a reduced and binned state, to evaluate LinkedIn notification policies offline | docs/METHODS.md:734 |
| Paper: arXiv 2202.03867v1, Yiping Yuan, Ajith Muralidharan, Preetam Nandy, Miao Cheng, Prakruthi Prabhakar, "Offline Reinforcement Learning for Mobile Notifications", 2022-02-04. Section V-B: "We apply the state marginalized weighting to estimate the expected total return of the learned policies", with "the dimension reduction and discretization strategies described in Section IV-B"; "The top performer (or performers) selected by offline evaluation was deployed ... for an online A/B test compared with the baseline policy." | Section V-B, Section IV-B |
