# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""The same logs under other rules, and the width of Welch's interval with and without a large order."""

import shop

import json
from functools import partial
from multiprocessing import Pool

import numpy as np
from scipy import stats

RESAMPLES = 1000


def welch(a, b, rng):
    found = stats.ttest_ind(a, b, equal_var=False).confidence_interval()
    return found.low, found.high


def pooled(a, b, rng):
    found = stats.ttest_ind(a, b).confidence_interval()
    return found.low, found.high


def trimmed(a, b, rng):
    """Welch after the larger group is cut at random to the size of the small one."""
    return welch(a, rng.choice(b, len(a), replace=False), rng)


def capped(a, b, rng):
    both = np.concatenate([a, b])
    top = np.percentile(both[both > 0], 99)
    return welch(np.minimum(a, top), np.minimum(b, top), rng)


def resampled(values, rng):
    """The means of bootstrap resamples; only the buyers are drawn, the rest add 0."""
    buyers = values[values > 0]
    counts = rng.binomial(len(values), len(buyers) / len(values), RESAMPLES)
    sums = np.concatenate([[0], np.cumsum(buyers[rng.integers(0, len(buyers), counts.sum())])])
    ends = np.cumsum(counts)
    return (sums[ends] - sums[ends - counts]) / len(values)


def bootstrap(a, b, rng):
    return np.percentile(resampled(a, rng) - resampled(b, rng), [2.5, 97.5])


def verdict(p, difference):
    side = np.sign(difference) if p < 0.05 else 0
    return side - 0.5, side + 0.5


def permutation(a, b, rng):
    """Twice the share of random splits whose small group spends as little, or as much, as this one."""
    both = np.concatenate([a, b])
    buyers, spent = both[both > 0], a.sum()
    counts = rng.hypergeometric(len(a), len(b), len(buyers), RESAMPLES)
    sums = np.cumsum(rng.permuted(np.tile(buyers, (RESAMPLES, 1)), axis=1), axis=1)
    split = np.where(counts > 0, sums[np.arange(RESAMPLES), np.maximum(counts, 1) - 1], 0)
    p = 2 * (min((split <= spent).sum(), (split >= spent).sum()) + 1) / (RESAMPLES + 1)
    return verdict(p, spent / len(a) - both.mean())


def edgeworth(a, b, rng):
    """The corrected p-value of Gong et al., arXiv 2510.23666, equations 1, 2 and 5 to 7."""
    u, v = a.var(ddof=1) / len(a), b.var(ddof=1) / len(b)
    s = u + v
    x = (a.mean() - b.mean()) / s**0.5
    skew = (stats.moment(a, 3) / len(a) ** 2 - stats.moment(b, 3) / len(b) ** 2) / s**1.5
    fourth = [(stats.moment(g, 4) - 3 * g.var(ddof=1) ** 2) / len(g) ** 3 for g in (a, b)]
    last = (u**2 / len(a) + v**2 / len(b)) * (x**3 + 3 * x) + 2 * (1 / len(a) + 1 / len(b)) * u * v * x
    q = skew / 6 * (2 * x**2 + 1) + sum(fourth) / s**2 / 12 * (x**3 - 3 * x)
    q -= skew**2 / 18 * (x**5 + 2 * x**3 - 3 * x) + last / (4 * s**2)
    below = np.clip(stats.norm.cdf(x) + stats.norm.pdf(x) * q, 0, 1)
    return verdict(2 * min(below, 1 - below), x)


RULES = dict(
    welch=welch,
    trimmed=trimmed,
    pooled=pooled,
    capped=capped,
    bootstrap=bootstrap,
    permutation=permutation,
    edgeworth=edgeworth,
)


def call(cell, log):
    t, y = shop.ab(cell, log)
    if cell["rule"] not in ("welch", "trimmed") and not y[t == 1].any():
        return None
    return *RULES[cell["rule"]](y[t == 1], y[t == 0], np.random.default_rng([9, log])), 0


def width(cell, large, log):
    """Width of Welch's interval, whether the small group holds a large order, whether it is called worse."""
    t, y = shop.ab(cell, log)
    low, high = welch(y[t == 1], y[t == 0], None)
    return high - low, y[t == 1].max() >= large, high < 0


def widths(cell, pool):
    """An order is large when it is one of the largest that together make half of the shop's revenue."""
    if "start" in cell:
        y = np.sort(shop.ab(cell, 0)[1])[::-1]
        large = y[np.searchsorted(np.cumsum(y), y.sum() / 2)]
    else:
        large = np.exp(cell["sigma"] ** 2 / 2)
    wide, holds, worse = np.array(pool.map(partial(width, cell, large), range(2000), 50)).T
    holds = holds == 1
    return dict(
        cell=cell,
        without=int((~holds).sum()),
        width_without=float(np.median(wide[~holds])) if (~holds).any() else None,
        width_with=float(np.median(wide[holds])) if holds.any() else None,
        worse_without=int(worse[~holds].sum()),
        worse_with=int(worse[holds].sum()),
    )


if __name__ == "__main__":
    shop.run(call, "other", [dict(c, rule=r) for c in shop.CELLS for r in RULES])
    changes = dict(shape=1), dict(gain=0.1), dict(gain=0.2), dict(gain=1 / 3)
    changed = [dict(c, **change) for change in changes for c in shop.MADE]
    changed += [dict(c, gain=0.2) for c in shop.REAL if c["share"] < 0.5]
    shop.run(call, "other", [dict(c, rule=r) for c in changed for r in ("welch", "trimmed", "permutation")])
    with Pool() as pool, open("out/widths.jsonl", "w") as out:
        for cell in shop.CELLS:
            out.write(json.dumps(widths(cell, pool)) + "\n")
