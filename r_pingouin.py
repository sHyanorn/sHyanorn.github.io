"""pingouin 0.7.0: pg.ttest(treated, control), the documented call. Its CI95 is rounded to 2 digits, so p_val and the sign decide."""
import shop, warnings, numpy as np, pingouin as pg
warnings.filterwarnings("ignore")
def one(c, log):
    t, y = shop.ab(c, log); r = pg.ttest(y[t == 1], y[t == 0]).iloc[0]
    if not np.isfinite(r["p_val"]): return None
    s = np.sign(r["T"]) if r["p_val"] < .05 else 0; return (s-.5, s+.5, 0, 0)
if __name__ == "__main__": shop.run(one, "pingouin", shop.GRID, 2000)
