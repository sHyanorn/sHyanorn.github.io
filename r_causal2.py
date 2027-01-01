"""causalml: does the way out help? half: fit XGBTRegressor on one half, estimate_ate(pretrain=True) on the other. x: BaseXRegressor of the quick start, with the known p."""
import shop, warnings, logging, numpy as np
warnings.filterwarnings("ignore"); logging.disable(50)
from causalml.inference.meta import XGBTRegressor, BaseXRegressor
from causalml.dataset import synthetic_data
from xgboost import XGBRegressor
def est(k, X, t, y, p, seed):
    if k == "xgbt": return XGBTRegressor(random_state=42).estimate_ate(X=X, treatment=t, y=y)
    if k == "x": return BaseXRegressor(learner=XGBRegressor(random_state=42)).estimate_ate(X=X, treatment=t, y=y, p=p)
    if k == "half":
        h = np.random.default_rng([3, seed]).random(len(y)) < .5; m = XGBTRegressor(random_state=42); m.fit(X[h], t[h], y[h]); return m.estimate_ate(X=X[~h], treatment=t[~h], y=y[~h], pretrain=True)
def one(c, log):
    if "mode" in c: np.random.seed(1000 + log); y, X, t, tau, b, e = synthetic_data(mode=c["mode"], n=c["users"], p=5, sigma=1.0); truth = tau.mean()
    else: t, y = shop.ab(c, log); X = np.random.default_rng([7, log]).normal(size=(len(y), 5)); e = np.full(len(y), c["share"]); truth = 0
    if not y[t == 1].any(): return None
    r = est(c["est"], X, t, y, e, log); return float(r[1][0]), float(r[2][0]), truth, 0
L = [dict(mode=2, users=n, est=k) for n in (1000, 5000) for k in ("xgbt", "half", "x")]
S = [dict(sigma=s, buyers=.05, share=p, users=5000, est=k) for s in (0., 1., 2.) for p in (.05, .5) for k in ("half", "x")]
if __name__ == "__main__": shop.run(one, "causal2", L + S, 1000, chunk=50)
