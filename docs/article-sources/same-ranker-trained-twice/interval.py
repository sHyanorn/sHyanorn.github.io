"""An interval for the change between two rankers that holds the luck of the
training beside that of the customers, tried where nothing differs but luck.

usage: python interval.py
"""

import numpy as np

T95 = {3: 2.78, 5: 2.31, 10: 2.10}  # by trainings a side: Student's t for 2 * trainings - 2


def compare(a, b):
    """The relative change of right items from a to b, both [training, customer], and
    half of its 95% interval: over the customers alone, and with the training."""
    trainings, customers = a.shape
    base, ratio = a.mean(), b.mean() / a.mean()
    a = a * ratio
    over_customers = (b.mean(0) - a.mean(0)).var(ddof=1) / customers
    over_trainings = shared = 0
    for x in (a, b):
        over_trainings += x.mean(1).var(ddof=1) / trainings
        rest = x - x.mean(1, keepdims=True) - x.mean(0) + x.mean()
        shared += (rest**2).sum() / (trainings - 1) / (customers - 1) / trainings / customers
    both = max(over_customers - shared, 0) + over_trainings
    return ratio - 1, 1.96 * over_customers**0.5 / base, T95[trainings] * both**0.5 / base


# Made-up customers who each have 2 right items on average. Any two trainings of the one
# recipe agree on 90% of these, and each training finds more or fewer everywhere by LUCK.
LUCK, REPEATS = 0.005, 2000


def right_items(rng, tastes, common, trainings):
    luck = rng.normal(0, LUCK, (trainings, 1))
    return common + rng.poisson(tastes * (0.1 + luck))


def alarms(customers, trainings):
    """How often each interval lies wholly on one side of 0, and the median of its half-width."""
    rng = np.random.default_rng([customers, trainings])
    out = []
    for _ in range(REPEATS):
        tastes = rng.gamma(1, 2, customers)
        common = rng.poisson(0.9 * tastes)
        a, b = (right_items(rng, tastes, common, trainings) for _ in range(2))
        change, plain, both = compare(a, b)
        one = (b[0] - a[0]).std(ddof=1) / customers**0.5 * 1.96 / a[0].mean()  # one training a side
        first = b[0].mean() / a[0].mean() - 1
        out.append((abs(first) > one, abs(change) > plain, abs(change) > both, one, plain, both))
    out = np.array(out)
    return (*out[:, :3].mean(0), *np.median(out[:, 3:], 0))


if __name__ == "__main__":
    print(f"{REPEATS:,} comparisons a row; false alarms, and half of the interval's width")
    print("customers  trainings  one training, plain    mean of all, plain    mean of all, with the training")
    for customers in (2_500, 10_000):
        for trainings in (3, 5):
            r = alarms(customers, trainings)
            print(f"{customers:9,}  {trainings:9}  " + "    ".join(f"{r[k]:9.1%} {r[k + 3]:8.2%}" for k in range(3)))
