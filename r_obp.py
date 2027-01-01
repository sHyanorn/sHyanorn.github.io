"""obp 0.5.7: OffPolicyEvaluation(...).summarize_off_policy_estimates(action_dist) with its defaults (100 resamples of the rows).
New policy: always the action that the log shows with probability share. Both actions earn the same. The user compares with the log's mean reward."""
import shop, sys, warnings, logging, numpy as np
warnings.filterwarnings("ignore"); logging.disable(50)
from obp.ope import OffPolicyEvaluation, InverseProbabilityWeighting as IPW, SelfNormalizedInverseProbabilityWeighting as SNIPW
def one(c, log):
    c = dict(c); est = c.pop("est"); several = c.pop("several"); a, y, u, truth = shop.log_rows(c, log, several)
    if not a.any(): return None
    p = np.where(a == 1, c["share"], 1 - c["share"]); pi = np.zeros((len(a), 2, 1)); pi[:, 1, 0] = 1
    fb = dict(n_rounds=len(a), n_actions=2, action=a, reward=y, pscore=p, position=None, context=np.zeros((len(a), 1)), action_context=None)
    v, i = OffPolicyEvaluation(bandit_feedback=fb, ope_estimators=[IPW() if est == "ipw" else SNIPW()]).summarize_off_policy_estimates(action_dist=pi, random_state=log)
    i = i.iloc[0]; return i["95.0% CI (lower)"], i["95.0% CI (upper)"], truth, y.mean()
G = [dict(c, est="snipw", several=False) for c in shop.GRID if c["users"] < 200000]
G2 = [dict(c, est="snipw", several=True) for c in shop.GRID if c["users"] < 200000 and c["buyers"] == .05 and c["sigma"] in (0, 1, 2)]
G3 = [dict(c, est="ipw", several=False) for c in shop.GRID if c["users"] < 200000 and c["buyers"] == .05 and c["sigma"] in (0, 1, 2)]
if __name__ == "__main__": shop.run(one, "obp", G, 2000); shop.run(one, "obp_ipw", G3, 2000); shop.run(one, "obp_several", G2, 2000)
