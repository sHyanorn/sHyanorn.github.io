# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "pandas==3.1.2", "scikit-learn==1.9.1", "xgboost==3.5.0", "causalml==0.18.0"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""Where the intervals of causalml's XGBTRegressor miss 0: the error it states, and its two models.

Made-up shops, sigma 1, nothing changed: uv run causalml_error.py > causalml_error.txt
"""

import shop

import logging

import numpy as np
from causalml.inference.meta import XGBTRegressor

logging.disable()
LOGS = 100
COLUMNS = {
    "estimate": "estimate of the difference, 0 in truth",
    "stated": "standard error it states",
    "plain": "difference of the two means",
    "small": "model of the treated, on the others, minus the treated's mean",
    "large": "model of the others, on the treated, minus the others' mean",
}

for users, share in ((5000, 0.5), (20000, 0.1), (200000, 0.02)):
    rows = []
    for log in range(LOGS):
        t, y = shop.ab({"users": users, "share": share, "sigma": 1.0, "buyers": 0.05}, log)
        x, learner = shop.noise(len(y), log), XGBTRegressor(random_state=42)
        ate, low, high = learner.estimate_ate(X=x, treatment=t, y=y)
        _, others, treated = learner.predict(X=x, return_components=True)
        mean = [y[t == arm].mean() for arm in (0, 1)]
        rows.append((ate[0], (high[0] - low[0]) / 3.92, mean[1] - mean[0],
                     treated[1][t == 0].mean() - mean[1], others[1][t == 1].mean() - mean[0]))
    print(f"\n{users} users, {share:.0%} treated, {LOGS} logs: mean, standard deviation")
    for name, column in zip(COLUMNS.values(), np.array(rows, float).T):
        print(f"{name:62}{column.mean():8.4f}{column.std(ddof=1):8.4f}")
