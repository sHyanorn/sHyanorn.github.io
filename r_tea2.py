"""tea-tasting's own ways out. ev: Mean(equal_var=True). bca: Bootstrap(np.mean) with 1000 resamples. mw: MannWhitneyU if there.
World 'same': as before. World 'shape': same revenue a user, but the action makes half as many buyers spend twice as much."""
import shop, warnings, numpy as np, pyarrow as pa, tea_tasting as tt
warnings.filterwarnings("ignore")
M = {"welch": tt.Mean("revenue"), "ev": tt.Mean("revenue", equal_var=True), "bca": tt.Bootstrap("revenue", np.mean, n_resamples=1000, batch=200, rng=1)}
def one(c, log):
    c = dict(c); how, world = c.pop("how"), c.pop("world"); t, y = shop.ab(c, log)
    if world == "shape": rng = np.random.default_rng([5, log]); k = (t == 1); y[k] = np.where(rng.random(k.sum()) < .5, 2*y[k], 0)
    if not y[t == 1].any(): return None
    r = tt.Experiment(m=M[how]).analyze(pa.table({"variant": t, "revenue": y}))["m"]; return r.effect_size_ci_lower, r.effect_size_ci_upper, 0, 0
W = [c for c in shop.GRID if c["sigma"] in (0, 1, 2) and c["buyers"] == .05 and c["users"] < 200000]
if __name__ == "__main__":
    shop.run(one, "tea2", [dict(c, how=h, world=w) for w in ("same", "shape") for h in ("welch", "ev") for c in W if (w, h) != ("same", "welch")], 2000)
    shop.run(one, "tea2_bca", [dict(c, how="bca", world="same") for c in W if c["users"] == 5000 and c["sigma"] > 0], 500, chunk=25)
