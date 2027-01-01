# Intervals on a small group: the programs and the counts

Logs in which both groups earn the same go through seven packages. Each program counts how often a 95% interval calls the small group worse or better all the same.

| File | What it is |
|---|---|
| `results.tsv` | every count: logs, worse, better, and logs without an interval |
| `shops.tsv` | customers, buyers and tail of the real shop, by period |
| `widths.tsv` | width of Welch's interval when the small group holds one of the top 1% of buyers, and when not |
| `draws.json` | the 100 draws of the article's figure |
| `check.py`, `check.txt` | the function of the article, and what it prints for the real shop |
| `shop.py` | the logs, and the loop that counts |
| `amounts.py` | makes the amounts from the download |
| `r_<package>.py` | one package each; `r_other.py` has the rules without a package |
| `tables.py` | adds up the counts and prints the tables |

## Run

Each program names its versions, and [uv](https://docs.astral.sh/uv/) installs them. Work in an empty folder outside the repository, since `amounts/` and `out/` are written there. Download the [data](https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip) (SHA-256 `572e36277c2390fbfde10664750731e0a86f55e33470d91919085f0408e67bfb`) into a folder of its own, make the amounts as `amounts.py` says, and then:

```bash
uv run <this folder>/r_pingouin.py   # and every other r_*.py
uv run --with causalml==0.19.0 <this folder>/r_causalml.py
uv run <this folder>/tables.py collect
uv run <this folder>/tables.py
```

A program that is stopped goes on from where it was. On four cores all of them take about six and a half hours, two and a half of them for causalml.

## Plan for the real amounts, written before the first run on them

- **Data.** [UCI Online Retail II](https://archive.ics.uci.edu/dataset/502/online+retail+ii), D. Chen, doi 10.24432/C5CG6D, CC BY 4.0. One shop only: no second one was found whose own page allows this use and could be read.
- **Customers.** All who had an invoice before the first day of a period. Lines without a customer number are left out.
- **Amounts.** Quantity times price of the customer's lines in the 28 days from that day, 0 for those without a line. Cancellations count as money back, and whoever gets back more than they spend counts as 0.
- **Periods.** All 13 periods of 28 days from 2010-12-10 to 2011-12-08, so that none is picked and every customer list rests on at least a year.
- **Draws.** 2%, 10% and 50% of the customers, drawn at random, are called treated; 2,000 draws for each period and share. Nothing is done to them, so the true difference is 0.
- **Calls.** All calls of the package programs, and the rules of `r_other.py`: Welch and pooled t-test, both by hand, the cap at the 99th percentile of the orders, the percentile bootstrap, the permutation test and the corrected p-value of [Gong et al.](https://arxiv.org/abs/2510.23666)
- **False alarm.** The 95% interval lies wholly below 0 ("worse") or wholly above 0 ("better"). For the two packages that value a policy, it lies wholly below or above the mean amount of the log, which is the value of a policy that changes nothing. A rule without an interval alarms when its two-sided p-value is below 0.05. A draw that gives no interval counts as no alarm. Each side should have 2.5%.
- **Report.** For each call and share the median over the 13 periods, the lowest and the highest, whatever they are. Beside them the share of revenue of the top 1% of buyers and two sigmas: the standard deviation of the log amounts, and the sigma of the lognormal whose top 1% brings the same share.

## Added after the first results on the real amounts

- **A rule.** Cut the larger group at random to the size of the small one, then take Welch's interval: on the same draws, in every cell.
- **A gain.** 20% more treated buyers, with amounts drawn from those of the buyers, for Welch as it is, the cut and the permutation test: on the real amounts with 2% and 10% treated, and in the made-up shops. There the gains of 10% and a third were planned from the start.
- **A correction.** The cap of the plan is at the 99th percentile of what each buyer spends in the 28 days, added up over their orders. The plan says "of the orders".

Added on 2027-01-01 after a reader counted again, and pushed before the first run:

- **A permutation test of Welch's t.** The permutation test so far compares the difference in means with that of 1,000 random splits. This one compares Welch's t with that of the same splits, in every cell in which the other one is counted. It takes the other one's place in the article if all three hold:
  1. Nothing changed, 2% and 10% treated: each side is at most 3.5%, in every made-up cell and in the median over the 13 periods.
  2. Same mean, other pattern, in the two cells of the article's second table (made up, 2% treated, 20,000 users with sigma 2 and 200,000 with sigma 1): worse and better are both lower than those of the other test.
  3. 20% more buyers, in the two cells of that table (the median over the periods, 2% and 10% treated): the gain is seen in no more than 1 point fewer of the draws.

  If one fails, the other test stays in the table, and both are reported.
- **Nine of ten buyers stop.** The tenth spends ten times as much, so the mean stays. Counted in the shop with 2% treated, beside half of the buyers who stop while the others spend twice as much, for Welch as it is, the cut and both permutation tests.

After that run:

- **All three hold,** so the permutation test of Welch's t has the other one's place in the article.
- **A correction.** Both permutation tests counted a draw in which no treated user bought as no alarm. They give a p-value there, so such draws now count, and each of them turned out to be called worse. That moves the cells of 5,000 users with 2% treated by at most 0.8 points when nothing changed, and the shop's cells where nine of ten buyers stop by 5.7 to 36.5 points, median 21.6, the percent of draws without a buyer. The three conditions hold before and after.

## Made-up shops

5,000, 20,000 and 200,000 users, of whom 5% buy; lognormal amounts with mean 1 and sigma 1 or 2; 2%, 10% and 50% treated; 2,000 logs a cell. Seeds are fixed.

## Notes on the counts

- A customer counts as known once they have an invoice that is not a cancellation.
- econml, causalml, vw-estimators and the pooled, capped, bootstrap and corrected rules count no interval when no treated user bought. That is at most 17 of 2,000 logs, all with 5,000 users and 2% treated.
- An earlier run of the same seeds counted some of the made-up cells. Every cell that both runs hold has the same counts.
