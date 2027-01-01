"""obp: (a) 200,000 rows, defaults; (b) 1000 resamples instead of the default 100."""
import shop, warnings, logging, numpy as np
warnings.filterwarnings("ignore"); logging.disable(50)
from obp.ope import OffPolicyEvaluation, SelfNormalizedInverseProbabilityWeighting as SNIPW
def one(c, log):
    c = dict(c); B = c.pop("B"); a, y, u, truth = shop.log_rows(c, log, False)
    if not a.any(): return None
    p = np.where(a == 1, c["share"], 1 - c["share"]); pi = np.zeros((len(a), 2, 1)); pi[:, 1, 0] = 1
    fb = dict(n_rounds=len(a), n_actions=2, action=a, reward=y, pscore=p, position=None, context=np.zeros((len(a), 1)), action_context=None)
    v, i = OffPolicyEvaluation(bandit_feedback=fb, ope_estimators=[SNIPW()]).summarize_off_policy_estimates(action_dist=pi, random_state=log, n_bootstrap_samples=B)
    i = i.iloc[0]; return i["95.0% CI (lower)"], i["95.0% CI (upper)"], truth, y.mean()
if __name__ == "__main__":
    shop.run(one, "obp_1000", [dict(sigma=s, buyers=.05, share=.05, users=5000, B=1000) for s in (1., 2.)], 1000)
    shop.run(one, "obp_200k", [dict(sigma=s, buyers=.05, share=.02, users=200000, B=100) for s in (1., 1.5, 2.)], 1000)
