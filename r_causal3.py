"""causalml: other ways out in the package, on synthetic_data(mode=2). dr: BaseDRRegressor with XGBoost and the known p. tmle: TMLELearner with XGBoost, return_ci, without and with cv=KFold(5)."""
import shop, warnings, logging, numpy as np
warnings.filterwarnings("ignore"); logging.disable(50)
from causalml.inference.meta import BaseDRRegressor, TMLELearner
from causalml.dataset import synthetic_data
from sklearn.model_selection import KFold
from xgboost import XGBRegressor
def one(c, log):
    np.random.seed(1000 + log); y, X, t, tau, b, e = synthetic_data(mode=2, n=c["users"], p=5, sigma=1.0)
    if c["est"] == "dr": r = BaseDRRegressor(learner=XGBRegressor(random_state=42)).estimate_ate(X=X, treatment=t, y=y, p=e, seed=log)
    else: r = TMLELearner(learner=XGBRegressor(random_state=42), cv=KFold(5, shuffle=True, random_state=log) if c["est"] == "tmle_cv" else None).estimate_ate(X=X, treatment=t, y=y, p=e, return_ci=True)
    return float(np.ravel(r[1])[0]), float(np.ravel(r[2])[0]), tau.mean(), 0
if __name__ == "__main__": shop.run(one, "causal3", [dict(mode=2, users=n, est=k) for n in (1000, 5000) for k in ("dr", "tmle", "tmle_cv")], 1000, chunk=50)
