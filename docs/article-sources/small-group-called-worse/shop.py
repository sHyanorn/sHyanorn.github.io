"""The logs every program here counts on, and the loop that counts.

Both groups earn the same, so an interval that leaves 0 out is a false alarm.
"""

import os

for name in ("OMP", "OPENBLAS", "MKL", "ARROW"):
    os.environ.setdefault(name + "_NUM_THREADS", "1")  # one process a core, one thread each
os.environ.setdefault("POLARS_MAX_THREADS", "1")

import json
import time
import warnings
from datetime import date, timedelta
from itertools import product
from multiprocessing import Pool

import numpy as np

warnings.filterwarnings("ignore")
SHARES = (0.02, 0.10, 0.50)
MADE = [
    dict(users=n, share=p, sigma=s, buyers=0.05)
    for n, p, s in product((5000, 20000, 200000), SHARES, (1.0, 2.0))
]
STARTS = [str(date(2010, 12, 10) + timedelta(28 * k)) for k in range(13)]
REAL = [dict(start=d, share=p) for d, p in product(STARTS, SHARES)]
CELLS = MADE + REAL


def rng_of(cell, log):
    share = int(cell["share"] * 1000)
    if "start" in cell:
        return np.random.default_rng([502, date.fromisoformat(cell["start"]).toordinal(), share, log])
    seed = [20261231, int(cell["sigma"] * 10), int(cell["buyers"] * 1000), share, cell["users"], log]
    return np.random.default_rng(seed)


def orders(rng, sigma, n):
    """Lognormal amounts with mean 1."""
    return np.exp(sigma * rng.standard_normal(n) - sigma**2 / 2)


def ab(cell, log):
    """Treated or not and the amount, one row a user, with a fixed share of them treated."""
    rng = rng_of(cell, log)
    if "start" in cell:
        y = np.load(f"amounts/{cell['start']}.npy")
        t = np.zeros(len(y), dtype=np.int64)
        t[rng.permutation(len(y))[: round(len(y) * cell["share"])]] = 1
        if "gain" in cell:  # so many more treated buyers, with amounts drawn from those of the buyers
            buyers = y[y > 0]
            new = (t == 1) & (y == 0)
            new &= rng.random(len(y)) < cell["gain"] * len(buyers) / (len(y) - len(buyers))
            y[new] = rng.choice(buyers, new.sum())
    else:
        n = cell["users"]
        t = np.zeros(n, dtype=np.int64)
        t[: round(n * cell["share"])] = 1
        buys = rng.random(n) < cell["buyers"] * (1 + cell.get("gain", 0) * t)
        y = np.zeros(n)
        y[buys] = orders(rng, cell["sigma"], buys.sum())
    if "times" in cell:  # one in so many treated buyers stays and spends so many times as much: the same mean
        y[t == 1] *= cell["times"] * (np.random.default_rng([5, log]).random(t.sum()) < 1 / cell["times"])
    return t, y


def policy_log(cell, log):
    """Action and reward, one row a user, where each user gets action 1 with probability share."""
    rng = rng_of(cell, log)
    if "start" in cell:
        y = np.load(f"amounts/{cell['start']}.npy")
    else:
        y = np.zeros(cell["users"])
        buys = rng.random(len(y)) < cell["buyers"]
        y[buys] = orders(rng, cell["sigma"], buys.sum())
    return (rng.random(len(y)) < cell["share"]).astype(np.int64), y


def noise(n, log):
    """Five features that say nothing, for the packages that ask for some."""
    return np.random.default_rng([7, log]).normal(size=(n, 5))


def run(call, name, cells, logs=2000, chunk=100):
    """Counts how often call(cell, log) -> (low, high, reference) lies wholly to one side of the reference.

    Writes each hundred logs to out/<name>.jsonl and goes on from there when started again.
    """
    os.makedirs("out", exist_ok=True)
    path, done = f"out/{name}.jsonl", set()
    if os.path.exists(path):
        done = {(json.dumps(d["cell"]), d["first"]) for d in map(json.loads, open(path))}
    jobs = [(c, f, chunk) for c in cells for f in range(0, logs, chunk) if (json.dumps(c), f) not in done]
    started = time.time()
    with Pool(initializer=_init, initargs=(call,)) as pool, open(path, "a") as out:
        for row in pool.imap_unordered(_count, jobs):
            out.write(json.dumps(row) + "\n")
            out.flush()
    print(name, len(jobs), "chunks", round(time.time() - started), "s", flush=True)


def _init(call):
    global CALL
    CALL = call


def _count(job):
    cell, first, size = job
    worse = better = none = 0
    for log in range(first, first + size):
        low, high, reference = CALL(cell, log) or (np.nan, np.nan, 0)
        if np.isfinite(low) and np.isfinite(high):
            worse += int(high < reference)
            better += int(low > reference)
        else:
            none += 1
    return dict(cell=cell, first=first, n=size, worse=worse, better=better, none=none)
