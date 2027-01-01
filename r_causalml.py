"""causalml 0.18.0: the quick start's LRSRegressor() and XGBTRegressor(random_state=42), estimate_ate(X, treatment, y). Five noise features."""
import shop, warnings, logging, numpy as np
warnings.filterwarnings("ignore"); logging.disable(50)
from causalml.inference.meta import LRSRegressor, XGBTRegressor
def one(c, log):
    c = dict(c); est = c.pop("est"); t, y = shop.ab(c, log); X = np.random.default_rng([7, log]).normal(size=(len(y), 5))
    if not y[t == 1].any(): return None
    m = LRSRegressor() if est == "lrs" else XGBTRegressor(random_state=42)
    te, lb, ub = m.estimate_ate(X=X, treatment=t, y=y); return float(lb[0]), float(ub[0]), 0, 0
W = [c for c in shop.GRID if c["users"] < 200000 and c["sigma"] in (0, 1, 2) and c["buyers"] >= .05]
if __name__ == "__main__": shop.run(one, "causalml_lrs", [dict(c, est="lrs") for c in W], 2000); shop.run(one, "causalml_xgbt", [dict(c, est="xgbt") for c in W if c["buyers"] == .05], 2000)
