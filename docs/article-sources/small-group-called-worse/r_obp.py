# /// script
# requires-python = "==3.9.*"
# dependencies = ["numpy==1.23.5", "scipy==1.9.3", "pandas==1.5.2", "scikit-learn==1.1.3", "torch==1.12.0", "matplotlib==3.7.5", "obp==0.5.7"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""obp's self-normalised inverse propensity weighting, its interval with its defaults.

The policy gives action 1 to everyone; its value is compared with the mean reward of the log.
"""

import shop

import logging

import numpy as np
from obp.ope import OffPolicyEvaluation, SelfNormalizedInverseProbabilityWeighting

logging.disable()


def call(cell, log):
    a, y = shop.policy_log(cell, log)
    if not a.any():
        return None
    policy = np.zeros((len(a), 2, 1))
    policy[:, 1, 0] = 1
    feedback = dict(
        n_rounds=len(a),
        n_actions=2,
        action=a,
        reward=y,
        pscore=np.where(a == 1, cell["share"], 1 - cell["share"]),
        position=None,
        context=np.zeros((len(a), 1)),
        action_context=None,
    )
    ope = OffPolicyEvaluation(bandit_feedback=feedback, ope_estimators=[SelfNormalizedInverseProbabilityWeighting()])
    _, found = ope.summarize_off_policy_estimates(action_dist=policy, random_state=log)
    return found["95.0% CI (lower)"].iloc[0], found["95.0% CI (upper)"].iloc[0], y.mean()


if __name__ == "__main__":
    shop.run(call, "obp", shop.CELLS)
