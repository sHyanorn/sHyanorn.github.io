"""Is it the package or the data? Same logs, other rules: percentile bootstrap (1000), permutation test, cut at the 99th percentile
of the orders, log(1+x), pooled-variance t, and the skewness-corrected t of Johnson. Verdict against a true difference of 0."""
import shop, numpy as np
from scipy import stats
from r_welch import welch
Z = 1.959964
def boot(rng, v, n, B):                        # sums of B resamples of n users of whom only len(v) are not 0
    k = rng.binomial(n, len(v)/n, B); idx = rng.integers(0, max(1, len(v)), k.sum()); 
    c = np.concatenate([[0], np.cumsum(v[idx] if len(v) else np.zeros(k.sum()))]); e = np.cumsum(k); return (c[e] - c[e-k]) / n
def one(c, log):
    c = dict(c); how = c.pop("how"); t, y = shop.ab(c, log); rng = np.random.default_rng([9, log]); a, b = y[t == 1], y[t == 0]
    if not a.any(): return None
    if how == "boot": d = boot(rng, a[a > 0], len(a), 1000) - boot(rng, b[b > 0], len(b), 1000); lo, hi = np.percentile(d, [2.5, 97.5])
    elif how == "perm":                        # which share of random splits is as far out; exact when both sides are alike
        v = y[y > 0]; n1 = len(a); obs = a.sum(); k = rng.hypergeometric(n1, len(y)-n1, len(v), 1000)   # buyers that fall to the rare side
        c0 = np.cumsum(rng.permuted(np.tile(v, (1000, 1)), axis=1), axis=1); s = np.where(k > 0, c0[np.arange(1000), np.maximum(k, 1) - 1], 0.0)
        p = 2 * min((s <= obs).sum() + 1, (s >= obs).sum() + 1) / 1001; g = np.sign(obs/n1 - y.mean()) if p < .05 else 0; return g-.5, g+.5, 0, 0
    elif how == "cap": q = np.percentile(y[y > 0], 99); r = welch(t, np.minimum(y, q)); lo, hi = r
    elif how == "log": lo, hi = welch(t, np.log1p(50 * y))    # orders of 50 on average, as euros
    elif how == "pooled": r = stats.ttest_ind(a, b).confidence_interval(); lo, hi = r.low, r.high
    elif how == "johnson":                     # Johnson 1978 for two samples: t is moved by the skewness, then inverted at +-Z by a grid-free first order step
        va, vb = a.var(ddof=1)/len(a), b.var(ddof=1)/len(b); s2 = va + vb; m3 = stats.moment(a, 3)/len(a)**2 - stats.moment(b, 3)/len(b)**2
        d = a.mean() - b.mean(); T = d/np.sqrt(s2); g = m3/s2**1.5; T1 = T + g/6 + g*T*T/3 + g*g*T**3/27; s = np.sign(T1) if abs(T1) > Z else 0; return s-.5, s+.5, 0, 0
    return lo, hi, 0, 0
W = [c for c in shop.GRID if c["sigma"] in (0, 1, 2) and c["buyers"] == .05 and c["users"] < 200000]
if __name__ == "__main__": shop.run(one, "opponent", [dict(c, how=h) for h in ("boot", "perm", "cap", "log", "pooled", "johnson") for c in W], 2000, procs=1)
