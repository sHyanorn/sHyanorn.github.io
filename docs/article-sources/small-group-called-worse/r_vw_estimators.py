# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "vw-estimators==0.2.2"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""vw-estimators' gaussian.Interval: add_example(logged probability, reward, new probability), then get().

The policy gives action 1 to everyone; its value is compared with the mean reward of the log.
"""

import shop

from estimators.bandits import gaussian


def call(cell, log):
    a, y = shop.policy_log(cell, log)
    share, interval = cell["share"], gaussian.Interval()
    for action, reward in zip(a.tolist(), y.tolist()):
        interval.add_example(share if action else 1 - share, reward, float(action))
    low, high = interval.get()
    return None if low == high else (low, high, y.mean())


if __name__ == "__main__":
    shop.run(call, "vw-estimators", shop.CELLS)
