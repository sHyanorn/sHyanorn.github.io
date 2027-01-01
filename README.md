# Intervals on a small group with long-tailed amounts: first counts

Made-up shops in which both groups earn the same. Each program sends the same logs through one package and counts how often its 95% interval lies wholly below 0 ("worse"), wholly above 0 ("better") or misses the true value ("miss"). Put the files in one folder, `mkdir out`, and run each with its environment. Seeds are fixed. `counts.tsv` holds the counts of the run of 2026-12-31; buyers are 5% in every row.

| Environment | Programs | Versions |
|---|---|---|
| Python 3.12 | r_welch, r_pingouin, r_tea, r_opponent, r_tea2 | numpy 2.6.0, scipy 1.18.1, pandas 2.3.3, pyarrow 27.0.0, pingouin 0.7.0, tea-tasting 2.0.0 |
| Python 3.12 | r_econml | numpy 2.5.5, scipy 1.18.1, pandas 3.1.2, scikit-learn 1.9.1, lightgbm 4.7.0, econml 0.17.1 |
| Python 3.12 | r_causalml, r_causal2, r_causal3 | numpy 2.6.0, scipy 1.18.1, pandas 3.1.2, scikit-learn 1.9.1, xgboost 3.5.0, causalml 0.18.0 |
| Python 3.9 | r_obp, r_obp2 | numpy 1.23.5, scipy 1.9.3, pandas 1.5.2, scikit-learn 1.1.3, torch 1.12.0, matplotlib 3.7.5, obp 0.5.7 |
| Python 3.12 | r_spotify | numpy 2.6.0, pandas 2.3.3, bokeh 3.7.3, chartify 5.0.1, spotify-confidence 4.1.0 |
| Python 3.12 | r_vw | numpy 2.6.0, scipy 1.18.1, vw-estimators 0.2.2 |

pingouin and tea-tasting gave the same counts as `r_welch` in all 135 cells; spotify-confidence differs in one log of one cell.
