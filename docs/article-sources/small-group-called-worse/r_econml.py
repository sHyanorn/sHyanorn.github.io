# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.5.5", "scipy==1.18.1", "pandas==3.1.2", "scikit-learn==1.9.1", "lightgbm==4.7.0", "econml==0.17.1"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""econml's LinearDRLearner with linear models: fit(y, t, X=X).ate_interval(X).

It cannot be fitted when no treated user bought.
"""

import shop

import numpy as np
from econml.dr import LinearDRLearner
from sklearn.linear_model import LinearRegression, LogisticRegression


def call(cell, log):
    t, y = shop.ab(cell, log)
    if not y[t == 1].any():
        return None
    x = shop.noise(len(y), log)
    learner = LinearDRLearner(
        model_regression=LinearRegression(), model_propensity=LogisticRegression(), random_state=log
    )
    low, high = learner.fit(y, t, X=x).ate_interval(x)
    return np.ravel(low)[0], np.ravel(high)[0], 0


if __name__ == "__main__":
    shop.run(call, "econml", shop.CELLS)
