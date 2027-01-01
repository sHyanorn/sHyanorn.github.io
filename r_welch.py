"""The plain rule, no package: Welch's t-interval by hand on every cell. Same logs as the packages see."""
import shop, numpy as np
from scipy.stats import t as T
def welch(t, y):
    a, b = y[t == 1], y[t == 0]; va, vb = a.var(ddof=1)/len(a), b.var(ddof=1)/len(b); v = va + vb
    if v == 0: return None
    h = T.ppf(.975, v*v/(va*va/(len(a)-1) + vb*vb/(len(b)-1))) * v**.5; d = a.mean() - b.mean()
    return d-h, d+h
def one(c, log):
    r = welch(*shop.ab(c, log)); return r and (*r, 0, 0)
if __name__ == "__main__": shop.run(one, "welch", shop.GRID, 2000)
