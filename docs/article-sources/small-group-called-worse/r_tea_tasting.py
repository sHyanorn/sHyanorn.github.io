# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "pyarrow==27.0.0", "tea-tasting==2.0.0"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""tea_tasting.Experiment(revenue=Mean("revenue")).analyze(table), as its user guide begins."""

import shop

import pyarrow
import tea_tasting

TEST = tea_tasting.Experiment(revenue=tea_tasting.Mean("revenue"))


def call(cell, log):
    t, y = shop.ab(cell, log)
    if not y.any():
        return None
    found = TEST.analyze(pyarrow.table({"variant": t, "revenue": y}))["revenue"]
    return found.effect_size_ci_lower, found.effect_size_ci_upper, 0


if __name__ == "__main__":
    shop.run(call, "tea-tasting", shop.CELLS)
