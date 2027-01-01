"""tea-tasting 2.0.0: Experiment(revenue_per_user=Mean("revenue")).analyze(table), its user guide's first example."""
import shop, warnings, numpy as np, pyarrow as pa, tea_tasting as tt
warnings.filterwarnings("ignore"); E = tt.Experiment(revenue_per_user=tt.Mean("revenue"))
def one(c, log):
    t, y = shop.ab(c, log); r = E.analyze(pa.table({"variant": t, "revenue": y}))["revenue_per_user"]
    if r.effect_size_ci_lower is None or not y[t == 1].any() and not y[t == 0].any(): return None
    return r.effect_size_ci_lower, r.effect_size_ci_upper, 0, 0
if __name__ == "__main__": shop.run(one, "tea", shop.GRID, 2000)
