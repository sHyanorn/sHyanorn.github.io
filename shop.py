"""Made-up shops where both sides earn the same. Shared by all scripts."""
import os
for k in ("OMP_NUM_THREADS","OPENBLAS_NUM_THREADS","MKL_NUM_THREADS","POLARS_MAX_THREADS","ARROW_NUM_THREADS"):
    os.environ.setdefault(k, "1")
import json, sys, time, itertools
from multiprocessing import Pool
import numpy as np

SIG = (0.0, 0.5, 1.0, 1.5, 2.0); BUY = (0.01, 0.05, 0.20); SHARE = (0.02, 0.05, 0.50); USERS = (5000, 20000, 200000)
GRID = [dict(sigma=s, buyers=b, share=p, users=n) for n, s, b, p in itertools.product(USERS, SIG, BUY, SHARE)]

def rng_of(c, log):
    return np.random.default_rng([20261231, int(c["sigma"]*10), int(c["buyers"]*1000), int(c["share"]*1000), c["users"], log])

def amounts(rng, sigma, n):              # mean 1 whatever sigma; sigma 0 is the control, equal orders
    return np.exp(sigma * rng.standard_normal(n) - sigma**2 / 2)

def ab(c, log):
    """One row a user: treated (0/1, a fixed share), revenue. True difference 0."""
    rng = rng_of(c, log); n = c["users"]
    t = np.zeros(n, dtype=np.int64); t[:round(n * c["share"])] = 1
    y = np.zeros(n); k = rng.random(n) < c["buyers"]; y[k] = amounts(rng, c["sigma"], k.sum())
    return t, y

def log_rows(c, log, several):
    """Rows of a log: action 1 shown with probability share to anyone, reward. Truth: buyers' share x orders a row."""
    rng = rng_of(c, log); m = c["users"]
    if several:                          # 1 + Poisson(3) rows a user; a buyer orders in half of the rows, amounts correlate 0.5
        r = 1 + rng.poisson(3, m); u = np.repeat(np.arange(m), r); n = len(u)
        k = (rng.random(m) < c["buyers"])[u] & (rng.random(n) < 0.5); s = c["sigma"]
        z = np.sqrt(.5) * rng.standard_normal(m)[u] + np.sqrt(.5) * rng.standard_normal(n)
        y = np.where(k, np.exp(s * z - s**2 / 2), 0.0); truth = c["buyers"] * 0.5
    else:
        n = m; u = np.arange(n); k = rng.random(n) < c["buyers"]; y = np.zeros(n); y[k] = amounts(rng, c["sigma"], k.sum()); truth = c["buyers"]
    a = (rng.random(n) < c["share"]).astype(np.int64)
    return a, y, u, truth

def wilson(k, n, z=1.96):
    if n == 0: return (float("nan"),)*2
    p = k/n; d = 1 + z*z/n; m = (p + z*z/2/n)/d; h = z*np.sqrt(p*(1-p)/n + z*z/4/n/n)/d
    return m-h, m+h

def run(one, name, cells, logs, procs=4, chunk=100):
    """one(cell, log) -> (lo, hi, point, truth[, reference]) per call; resumes from out/name.jsonl by cell and chunk."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", name + ".jsonl"); done = set()
    if os.path.exists(path):
        for l in open(path):
            d = json.loads(l); done.add((json.dumps(d["cell"], sort_keys=True), d["first"]))
    jobs = [(c, f, min(chunk, logs-f)) for f in range(0, logs, chunk) for c in cells if (json.dumps(c, sort_keys=True), f) not in done]
    t0 = time.time()
    with Pool(procs, initializer=_init, initargs=(one,)) as pool, open(path, "a") as out:
        for i, d in enumerate(pool.imap_unordered(_chunk, jobs)):
            out.write(json.dumps(d) + "\n"); out.flush()
    print(name, len(jobs), "chunks", round(time.time()-t0), "s", flush=True)

def _init(one):
    global ONE; ONE = one

def _chunk(job):
    c, first, size = job; low = high = worse = better = none = err = 0
    for log in range(first, first+size):
        r = ONE(c, log)
        if r is None: none += 1; continue
        lo, hi, truth, ref = r               # ref: what the user compares with; truth: what the interval should hold
        if not (np.isfinite(lo) and np.isfinite(hi)): none += 1; continue
        low += hi < truth; high += lo > truth; worse += hi < ref; better += lo > ref
    return dict(cell=c, first=first, n=size, none=none, low=int(low), high=int(high), worse=int(worse), better=int(better))
