"""vw-estimators 0.2.2 (VowpalWabbit/estimators): bandits.gaussian.Interval, add_example(p_log, r, p_pred) a row, get(). Same world as obp."""
import shop, numpy as np
from estimators.bandits import gaussian
def one(c, log):
    a, y, u, truth = shop.log_rows(c, log, False); s = c["share"]; e = gaussian.Interval()
    for ai, yi in zip(a.tolist(), y.tolist()): e.add_example(s if ai else 1-s, yi, 1.0 if ai else 0.0)
    lo, hi = e.get()
    if lo == hi: return None
    return lo, hi, truth, y.mean()
if __name__ == "__main__": shop.run(one, "vw", [c for c in shop.GRID if c["users"] < 200000 and c["buyers"] == .05], 2000)
