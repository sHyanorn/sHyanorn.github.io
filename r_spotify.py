"""spotify-confidence 4.1.0: StudentsTTest(sums, sums of squares, users).difference(), as its tutorial says for continuous variables."""
import shop, warnings, numpy as np, pandas as pd, spotify_confidence as sc
warnings.filterwarnings("ignore")
def one(c, log):
    t, y = shop.ab(c, log); g = [y[t == 0], y[t == 1]]
    d = pd.DataFrame({"variation_name": ["control", "treatment"], "revenue": [v.sum() for v in g], "revenue_sumsq": [(v**2).sum() for v in g], "users": [len(v) for v in g]})
    r = sc.StudentsTTest(data_frame=d, numerator_column="revenue", numerator_sum_squares_column="revenue_sumsq", denominator_column="users",
                         categorical_group_columns="variation_name").difference(level_1="control", level_2="treatment").iloc[0]
    return r["ci_lower"], r["ci_upper"], 0, 0
if __name__ == "__main__":
    shop.run(one, "spotify", [c for c in shop.GRID if c["buyers"] == .05 and c["sigma"] in (0, 1, 2) and c["users"] < 200000], 2000)
