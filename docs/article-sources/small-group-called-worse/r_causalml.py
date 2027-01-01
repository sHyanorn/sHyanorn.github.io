# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "pandas==3.1.2", "scikit-learn==1.9.1", "xgboost==3.5.0", "causalml==0.18.0"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""causalml's LRSRegressor() and XGBTRegressor(random_state=42): estimate_ate(X, treatment, y).

For release 0.19.0: uv run --with causalml==0.19.0 r_causalml.py
"""

import shop

import logging
import sys
from importlib.metadata import version

from causalml.inference.meta import LRSRegressor, XGBTRegressor

logging.disable()
LEARNERS = {"LRSRegressor": LRSRegressor, "XGBTRegressor": lambda: XGBTRegressor(random_state=42)}


def call(cell, log):
    t, y = shop.ab(cell, log)
    if not y[t == 1].any():
        return None
    learner = LEARNERS[cell["learner"]]()
    _, low, high = learner.estimate_ate(X=shop.noise(len(y), log), treatment=t, y=y)
    return float(low[0]), float(high[0]), 0


if __name__ == "__main__":
    name = "causalml" if version("causalml") == "0.18.0" else "causalml-" + version("causalml")
    cells = shop.CELLS if name == "causalml" else [c for c in shop.MADE if c["users"] == 5000]
    for learner in sys.argv[1:] or LEARNERS:
        shop.run(call, name, [dict(c, learner=learner) for c in cells])
