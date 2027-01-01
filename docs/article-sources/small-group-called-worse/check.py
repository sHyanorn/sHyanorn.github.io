# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""The function of the article, run on the amounts that amounts.py wrote."""

import numpy as np
from scipy.stats import ttest_ind_from_stats


def false_alarms(amounts, share, draws=2000, seed=0):
    """How often Welch's interval calls a random group worse, and better."""
    rng, y = np.random.default_rng(seed), np.asarray(amounts, dtype=float)
    if np.isnan(y).any():
        raise ValueError("an amount is missing; no spending is written as 0")
    users, size = len(y), round(len(y) * share)
    total, squares = np.empty((2, draws))
    for i in range(draws):
        group = y[rng.choice(users, size, replace=False, shuffle=False)]
        total[i], squares[i] = group.sum(), group @ group

    def describe(total, squares, size):
        mean = total / size
        variance = (squares / size - mean**2) * size / (size - 1)
        return mean, np.sqrt(variance), size

    small = describe(total, squares, size)
    rest = describe(y.sum() - total, y @ y - squares, users - size)
    t, p = ttest_ind_from_stats(*small, *rest, equal_var=False)
    return np.mean((p < 0.05) & (t < 0)), np.mean((p < 0.05) & (t > 0))


if __name__ == "__main__":
    import sys
    from time import time

    for path in sys.argv[1:]:
        amounts = np.load(path)
        for share in (0.02, 0.10, 0.50):
            started = time()
            worse, better = false_alarms(amounts, share)
            print(f"{path} {len(amounts)} users, {share:.0%}: worse {worse:.1%}, better {better:.1%}, {time() - started:.1f} s")
