"""econml 0.17.1: fit(Y, T, X=X).ate_interval(X). Five noise features. LinearDML(LassoCV, LassoCV-type) is the README's first example,
LinearDRLearner with linear models the cheap equal of its defaults; r_econml_auto.py runs the defaults themselves."""
import shop, warnings, numpy as np
warnings.filterwarnings("ignore")
from sklearn.linear_model import LinearRegression, LogisticRegression, LassoCV, LogisticRegressionCV
from econml.dr import LinearDRLearner
from econml.dml import LinearDML
def one(c, log):
    c = dict(c); est = c.pop("est"); t, y = shop.ab(c, log); X = np.random.default_rng([7, log]).normal(size=(len(y), 5))
    if est == "dr": m = LinearDRLearner(model_regression=LinearRegression(), model_propensity=LogisticRegression(), random_state=log)
    elif est == "dml": m = LinearDML(model_y=LassoCV(), model_t=LogisticRegressionCV(), discrete_treatment=True, random_state=log)
    elif est == "dr_auto": m = LinearDRLearner(random_state=log)
    if not y[t == 1].any(): return None
    lo, hi = m.fit(y, t, X=X).ate_interval(X); return float(np.ravel(lo)[0]), float(np.ravel(hi)[0]), 0, 0
W = [c for c in shop.GRID if c["users"] < 200000 and c["sigma"] in (0, 1, 2) and c["buyers"] >= .05]
if __name__ == "__main__": shop.run(one, "econml_dr", [dict(c, est="dr") for c in W], 2000); shop.run(one, "econml_dml", [dict(c, est="dml") for c in W if c["buyers"] == .05 and c["users"] == 5000], 2000)
