"""What each customer of UCI Online Retail II known before a day spends in the 28 days from it.

Reads a download, so it runs isolated, from the folder that gets amounts/ and out/:
uv run --no-project -p 3.12 --with numpy==2.6.0 --with pandas==2.3.3 --with openpyxl==3.1.5 \
    python -I <this folder>/amounts.py <the download>/online_retail_ii.zip
"""

import json
import os
import sys
from statistics import NormalDist
from zipfile import ZipFile

import numpy as np
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shop import STARTS

NORMAL = NormalDist()


def amounts(lines, start):
    """Cancellations count as money back; a customer who gets back more than they spend counts as 0."""
    start = pd.Timestamp(start)
    ordered = lines[~lines["Invoice"].str.startswith("C")]
    known = ordered.loc[ordered["InvoiceDate"] < start, "Customer ID"].unique()
    within = lines[(lines["InvoiceDate"] >= start) & (lines["InvoiceDate"] < start + pd.Timedelta(days=28))]
    spent = (within["Quantity"] * within["Price"]).groupby(within["Customer ID"]).sum()
    return spent.reindex(known, fill_value=0).clip(lower=0).round(2).to_numpy(dtype=float)


def tail(y):
    """The share of the revenue that the top 1% of buyers bring, and two lognormal sigmas that fit."""
    buyers = np.sort(y[y > 0])[::-1]
    top = buyers[: max(1, round(len(buyers) / 100))].sum() / buyers.sum()
    return dict(
        customers=len(y),
        buyers=len(buyers),
        top1=float(top),
        sigma_logs=float(np.log(buyers).std()),
        sigma_top1=NORMAL.inv_cdf(0.99) - NORMAL.inv_cdf(1 - top),
        skewness=float(((y - y.mean()) ** 3).mean() / y.std() ** 3),
    )


if __name__ == "__main__":
    os.makedirs("amounts", exist_ok=True)
    os.makedirs("out", exist_ok=True)
    with ZipFile(sys.argv[1]) as archive:
        name = next(n for n in archive.namelist() if n.endswith(".xlsx"))
        years = pd.read_excel(archive.open(name), sheet_name=None, dtype={"Invoice": str})
    lines = pd.concat(years.values()).dropna(subset=["Customer ID"])
    with open("out/shops.jsonl", "w") as out:
        for start in STARTS:
            y = amounts(lines, start)
            np.save(f"amounts/{start}.npy", y)
            out.write(json.dumps(dict(start=start, **tail(y))) + "\n")
