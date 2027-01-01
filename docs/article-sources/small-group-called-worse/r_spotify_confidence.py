# /// script
# requires-python = "==3.12.*"
# dependencies = ["numpy==2.6.0", "pandas==2.3.3", "bokeh==3.7.3", "chartify==5.0.1", "spotify-confidence==4.1.0"]
# tool.uv.exclude-newer = "2027-01-01T00:00:00Z"
# ///
"""spotify_confidence.StudentsTTest(sums, sums of squares, users).difference(), as its tutorial has it."""

import shop

import pandas as pd
import spotify_confidence


def call(cell, log):
    t, y = shop.ab(cell, log)
    groups = [y[t == 0], y[t == 1]]
    table = pd.DataFrame(
        {
            "variation": ["control", "treatment"],
            "revenue": [g.sum() for g in groups],
            "squares": [(g**2).sum() for g in groups],
            "users": [len(g) for g in groups],
        }
    )
    test = spotify_confidence.StudentsTTest(
        table,
        numerator_column="revenue",
        numerator_sum_squares_column="squares",
        denominator_column="users",
        categorical_group_columns="variation",
    )
    found = test.difference(level_1="control", level_2="treatment").iloc[0]
    return found["ci_lower"], found["ci_upper"], 0


if __name__ == "__main__":
    shop.run(call, "spotify-confidence", shop.CELLS)
