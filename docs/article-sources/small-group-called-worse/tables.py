# /// script
# requires-python = "==3.12.*"
# dependencies = []
# ///
"""Adds up what the programs wrote to out/ and prints the tables.

uv run tables.py collect   reads out/, writes results.tsv and shops.tsv beside this file
uv run tables.py           prints the tables from those two files
"""

import csv
import json
import sys
from collections import defaultdict
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from statistics import median

HERE = Path(__file__).parent
KEYS = ["call", "shop", "users", "share", "sigma", "change"]
COUNTS = ["logs", "worse", "better", "none"]
SIDES = ["worse", "better"]


def lines(path):
    return [json.loads(line) for line in open(path)]


def key(name, cell, customers):
    call = cell.get("rule") or cell.get("learner", name)
    if name.startswith("causalml"):
        call = f"{name} {call}"
    shop = cell.get("start", "made-up")
    gain = f"{cell['gain']:.0%} more buyers" if "gain" in cell else ""
    times = f"1 in {cell['times']} buyers left, {cell['times']} times the amount" if "times" in cell else ""
    change = gain or times or "none"
    return call, shop, cell.get("users") or customers[shop], cell["share"], cell.get("sigma", ""), change


def write(name, fields, rows):
    with open(HERE / name, "w", newline="") as out:
        table = csv.DictWriter(out, fields, delimiter="\t", lineterminator="\n")
        table.writeheader()
        table.writerows(rows)


def collect():
    shops = lines("out/shops.jsonl")
    customers = {shop["start"]: shop["customers"] for shop in shops}
    total = defaultdict(lambda: [0] * 4)
    for path in sorted(Path("out").glob("*.jsonl")):
        if path.stem in ("shops", "widths"):
            continue
        for row in lines(path):
            counts = total[key(path.stem, row["cell"], customers)]
            for i, field in enumerate(("n", *COUNTS[1:])):
                counts[i] += row[field]
    write("results.tsv", KEYS + COUNTS, [dict(zip(KEYS + COUNTS, k + tuple(v))) for k, v in total.items()])
    write("shops.tsv", shops[0], [{k: round(v, 4) if isinstance(v, float) else v for k, v in s.items()} for s in shops])
    wide = []
    first = {}
    for row in lines("out/widths.jsonl"):
        first[row["cell"].get("start"), row["cell"]["share"]] = row.pop("first")
        _, shop, users, share, sigma, _ = key("", row.pop("cell"), customers)
        row = {k: round(v, 4) if isinstance(v, float) else v for k, v in row.items()}
        wide.append(dict(shop=shop, users=users, share=share, sigma=sigma, **row))
    write("widths.tsv", wide[0], wide)
    # The figure of the article: 100 draws from the period whose count is the median of the 13.
    null = [(v[1], k[1]) for k, v in total.items() if k[0] == "welch" and k[3] == 0.02 and k[5] == "none"]
    real = sorted((worse, shop) for worse, shop in null if shop != "made-up")
    start = real[len(real) // 2][1]
    draws = [[round(x, 2) for x in d[:3]] for d in sorted(first[start, 0.02], key=lambda d: d[1])]
    rows = ",\n".join(f"    {json.dumps(d)}" for d in draws)
    (HERE / "draws.json").write_text(f'{{\n  "start": "{start}",\n  "draws": [\n{rows}\n  ]\n}}\n')


def read(name):
    return list(csv.DictReader(open(HERE / name), delimiter="\t"))


def percent(row, side):
    return Decimal(100 * int(row[side])) / int(row["logs"])


def show(value):
    return str(value.quantize(Decimal("0.1"), ROUND_HALF_UP))


def table(title, head, rows):
    print(f"\n## {title}\n\n| " + " | ".join(head) + " |\n|---|" + "---:|" * (len(head) - 1))
    for row in rows:
        print("| " + " | ".join(row) + " |")


def main():
    rows = read("results.tsv")
    calls = list(dict.fromkeys(r["call"] for r in rows))
    made = {(r["call"], r["change"], r["users"], r["share"], r["sigma"]): r for r in rows if r["shop"] == "made-up"}
    cells = [(n, p, s) for n in ("5000", "20000", "200000") for p in ("0.02", "0.1", "0.5") for s in ("1.0", "2.0")]
    head = ["Call"] + [f"{int(n) // 1000}k, {float(p):.0%}, {float(s):.0f}" for n, p, s in cells]
    for change in dict.fromkeys(r["change"] for r in rows):
        body = []
        for call in calls:
            keys = [(call, change, *cell) for cell in cells]
            if any(k in made for k in keys):
                found = ["/".join(show(percent(made[k], side)) for side in SIDES) if k in made else "" for k in keys]
                body.append([call] + found)
        if body:
            table(f"Made-up shops, change: {change}; % worse/better by users, share, sigma", head, body)
    head = ["Call"] + [f"{p} {side}" for p in ("2%", "10%", "50%") for side in SIDES]
    for change in dict.fromkeys(r["change"] for r in rows if r["shop"] != "made-up"):
        body = []
        for call in calls:
            row = [call]
            for share in ("0.02", "0.1", "0.5"):
                real = [r for r in rows if r["shop"] != "made-up" and (r["call"], r["change"], r["share"]) == (call, change, share)]
                for side in SIDES:
                    values = [percent(r, side) for r in real]
                    row.append(f"{show(median(values))} ({show(min(values))} to {show(max(values))})" if real else "")
            if any(row[1:]):
                body.append(row)
        table(f"Online Retail II, 13 periods, change: {change}; %, median (lowest to highest)", head, body)
    for name in ("shops.tsv", "widths.tsv"):
        found = read(name)
        table(name, list(found[0]), [list(r.values()) for r in found])


if __name__ == "__main__":
    collect() if sys.argv[1:] == ["collect"] else main()
