# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "pandas==2.3.3", "pingouin==0.7.0"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""pingouin.ttest(treated, rest): Welch's test when the sizes differ.

It prints the interval rounded to two digits, so its p-value and the sign of T decide.
"""

import shop

import numpy as np
import pingouin


def call(cell, log):
    t, y = shop.ab(cell, log)
    row = pingouin.ttest(y[t == 1], y[t == 0]).iloc[0]
    if not np.isfinite(row["p_val"]):
        return None
    side = np.sign(row["T"]) if row["p_val"] < 0.05 else 0
    return side - 0.5, side + 0.5, 0


if __name__ == "__main__":
    shop.run(call, "pingouin", shop.CELLS)
