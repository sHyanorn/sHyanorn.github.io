# Sources: push-lab

Content: `src/content/projects/push-lab.json`.

All paths are in github.com/sHyanorn/push-lab at commit 937ad77, except in the rows that start with "at <commit>:", which are at that commit.

Rows whose source starts with "at c2a697c:" are at commit c2a697c7e027ffec3b8b275321a405d6fdc2d057 (push-lab-ope 0.5.0).

| Number or claim | Source |
|---|---|
| Summary: what `push-lab-ope` does; the lab it came from; 12.95% to 13.12% on 114,486,159 logged reminders | at c2a697c: README.md:5, 21, 24 |
| Metric: +0.00174 (0.00126 to 0.00221); a penalty for a recent text adds nothing measurable | at c2a697c: README.md:54 |
| Metric: 0.891 (0.815 to 0.966) on one campaign of three, 0.948 and 1.004 on the two others, with intervals that contain 1 | at c2a697c: README.md:59 |
| Metrics note: tiers of the four figures; no Tier B result | at c2a697c: README.md:54-59, 70, 73 |
| Problem: for whom the tool is, its three answers, Python 3.10 and NumPy, what to send and not how often | at c2a697c: README.md:5, 19, 43, 45, 57; USAGE.md:130, 140-141 |
| Problem: the story holds only in part; a daily push costs active users at the default setting and pays where pushes annoy less or are opened more often | at c2a697c: README.md:25, 55, 61 |
| Demo, first chart: DR bias against simulator truth along annoyance from 0 to 0.1; overrates two pushes a day, underrates fewer; what DR is | README.md:28-32; at c2a697c: docs/METHODS.md:596 |
| 0.891 for IPS, 0.897 for DR on the full Men's campaign; the registered interval over impressions, 0.815 to 0.966, excludes the known value; no estimator passed | README.md:55; docs/DECISIONS.md:458, 460 (D046) |
| Post hoc, over ten-minute blocks the interval of IPS is 0.789 to 1.004 | README.md:55; docs/DECISIONS.md:620 (D063); results/ope_obd_blocks.json (`full.validation.IPS.ratio_to_on_policy`) |
| −2.3% (−2.4% to −2.2%) daily active share, one push a day against none, at the reference | README.md:39 |
| 43 of 64 settings won at half volume, 19 lost, none won without annoyance | README.md:70 |
| Pipeline: two-tower recall with an ANN index, coarse and fine ranking, uplift models, delivery policy for send, slot and copy; 4 CPU cores | docs/SPEC.md:5, 11-12; README.md:77 |
| Story registered as a hypothesis before the simulations; comparisons fixed in advance and reported as they came out | docs/SPEC.md:18-24 |
| Simulation on video feed data; uplift trials are e-mail and ads | docs/SPEC.md:216-217 |
| Tiers A, B and C and what each rests on | docs/SPEC.md:89-93; README.md:12-16 |
| Diagram and description: download with checksums, Parquet, raw data not committed | README.md:82; docs/DECISIONS.md:81 (D003) |
| Diagram and description: two-tower and faiss recall, coarse rank top N by the two-tower score, LightGBM fine rank top-1 | docs/SPEC.md:143-155; docs/DECISIONS.md:108 (D008) |
| Diagram and description: delivery policy with gate, budget, slot and copy; run in the simulator; swept parameters | docs/SPEC.md:143-160 |
| Diagram and description: simulator response model fitted on KuaiRand random exposures | docs/SPEC.md:182 |
| Diagram and description: exploration logs fit the gate and feed the off-policy estimators; also checked on the Open Bandit Dataset | docs/DECISIONS.md:132 (D013); docs/SPEC.md:95 |
| Diagram and description: uplift methods on Hillstrom and Criteo, Tier A | docs/SPEC.md:45-46, 103 |
| Diagram and description: results in JSON; the report reads only them and labels every number with its tier | docs/DECISIONS.md:495 (D049); docs/SPEC.md:24 |
| Diagram paths | src/push_lab/data, recall, rank, uplift, sim, policy, report; at c127205: ope/src/push_lab_ope/estimators.py:17; docs/DECISIONS.md:911 (D090) |
| D002: no live traffic; three tiers; online effects about 0.1% to 0.5% of daily active users; offline estimates agree least on the longest horizon | docs/DECISIONS.md:77 |
| D009: Zhao et al. (2018); gate threshold and budget multiplier the same dual variable; fatigue can break a single multiplier | docs/DECISIONS.md:112 |
| D009: brute-force test on small instances, with a documented case where gains are not non-increasing | docs/SPEC.md:211 |
| D013: Hillstrom and Criteo models cannot score KuaiRand users; epsilon-greedy exploration over send, slot and template; overlap for the estimators; Tier A methods, Tier C gate | docs/DECISIONS.md:132 |
| D014: one profile for both would win by construction; simulator 22 April to 8 May; policy from 9 April to 21 April; shift and noise in the sweep | docs/DECISIONS.md:136-137, 253 (D025) |
| D049: reads `results/*.json`; README numbers between markers; one lookup and one formatter; no digits in templates; CI check; standard library, inline SVG, no scripts; published after CI passes | docs/DECISIONS.md:495-497 |
| Fine ranker: pre-registered C2; GAUC 0.545 against 0.598 on random exposures, opposite to the expected direction | docs/DECISIONS.md:201 (D020) |
| Fine ranker: same columns, types and feature order; wins on its own validation rows; 53% against 17.7% click rate; smoothed rates carry little signal, counts more | docs/DECISIONS.md:202 |
| Fine ranker: hyperparameters as registered; changes reported as separate variants | docs/DECISIONS.md:204 |
| Open Bandit: Tier B needs an estimator checked against a known answer on real logs | docs/DECISIONS.md:391 (D041) |
| Open Bandit: 46 clicks in the small random sample, 2,321 in the full campaign; 50 times the clicks | docs/DECISIONS.md:399 (D042), 416 (D043) |
| Open Bandit: small-sample passes; full campaign none passes, IPS 0.891, DR 0.897, with registered intervals over impressions; no Tier B result | docs/DECISIONS.md:458, 460 (D046) |
| Open Bandit: impressions are not independent in these logs either | README.md:55; docs/DECISIONS.md:618 (D063) |
| Open Bandit: post hoc, with ten-minute blocks as resampling units, the intervals of IPS (0.789 to 1.004) and DR (0.796 to 1.006) contain the known value | README.md:55; docs/DECISIONS.md:620-621 (D063); results/ope_obd_blocks.json (`full.validation.IPS` and `full.validation.DR`: `ratio_to_on_policy`, `interval_contains_on_policy`) |
| Open Bandit: the registered verdict stands, and no estimator is treated as validated | README.md:55; docs/DECISIONS.md:617, 625 (D063) |
| Random streams: trailing zeros ignored; exploration coins keyed by seed, day and slot; open rate 0.13 to 0.38 in a synthetic run | docs/DECISIONS.md:296 (D032) |
| Random streams: purpose first and a closing 1; test of uncorrelated streams; bit-for-bit rerun of `sim.build` | docs/DECISIONS.md:297-298 |
| Metric: +0.00174 on Duolingo's randomized logs, interval 0.00126 to 0.00221; recency penalty +0.00029 (−0.00002 to 0.00061) | at bc55dc0: README.md:6, 18, 29 (Tier A, one notification given the logged histories; conservative intervals across days); docs/DECISIONS.md:779 (D080, DL3: RD - U +0.00174, conservative interval 0.00126 to 0.00221; RD - D0 +0.00029, -0.00002 to 0.00061); results/duolingo.json. "23 of 24" is dropped for room: the README no longer states it (still in docs/DECISIONS.md:658 and results/evidence.json) |
| Problem: Duolingo's logs randomize only each notification's template | at bc55dc0: docs/SPEC.md:216 (the Duolingo logs randomize only each notification's template); docs/METHODS.md:267 |
| Diagram and description: the template policy scored offline on Duolingo's randomized notification logs | at bc55dc0: README.md:38 (on Duolingo's notification logs the same policy rule is scored offline on Duolingo's own templates, after a check that the logged template choice was uniform), 29 |
| Demo: the carryover chart, the Duolingo section and the top of the report at shyanorn.github.io/push-lab/, light theme, captured from the published report | at bc55dc0: the published report https://shyanorn.github.io/push-lab/ (built from bc55dc0) (section #duolingo); src/push_lab/report/text.py:35-49; results/duolingo.json (rows.train 87,665,839 + rows.test 114,486,159 = 202,151,998; mean_test_reward 0.12950); docs/DECISIONS.md:777-780 (D080: 33 days, DL1 8 of 8, DL3); README.md:18, 29. Screenshot: scripts in the report message (pushlab-shots.mjs), duolingo.png 1456 x 704 ; at bc55dc0: the published report https://shyanorn.github.io/push-lab/ (built from bc55dc0) (page top, nav of nine links); README.md:6 (the summary); docs/DECISIONS.md:495-497 (D049, no scripts). Screenshot: scripts in the report message, report-top.png 1520 x 990 |
