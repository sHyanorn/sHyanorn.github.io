# Intervals on a small group: the programs and the counts

Logs in which both groups earn the same go through seven packages. Each program counts how often a 95% interval calls the small group worse or better all the same.

## Plan for the real amounts, written before the first run on them

- **Data.** [UCI Online Retail II](https://archive.ics.uci.edu/dataset/502/online+retail+ii), D. Chen, doi 10.24432/C5CG6D, CC BY 4.0. One shop only: no second one was found whose own page allows this use and could be read.
- **Customers.** All who had an invoice before the first day of a period. Lines without a customer number are left out.
- **Amounts.** Quantity times price of the customer's lines in the 28 days from that day, 0 for those without a line. Cancellations count as money back, and whoever gets back more than they spend counts as 0.
- **Periods.** All 13 periods of 28 days from 2010-12-10 to 2011-12-08, so that none is picked and every customer list rests on at least a year.
- **Draws.** 2%, 10% and 50% of the customers, drawn at random, are called treated; 2,000 draws for each period and share. Nothing is done to them, so the true difference is 0.
- **Calls.** All calls of the table below, and the rules of `r_other.py`: Welch and pooled t-test, both by hand, the cap at the 99th percentile of the orders, the percentile bootstrap, the permutation test and the corrected p-value of [Gong et al.](https://arxiv.org/abs/2510.23666)
- **False alarm.** The 95% interval lies wholly below 0 ("worse") or wholly above 0 ("better"). For the two packages that value a policy, it lies wholly below or above the mean amount of the log, which is the value of a policy that changes nothing. A rule without an interval alarms when its two-sided p-value is below 0.05. A draw that gives no interval counts as no alarm. Each side should have 2.5%.
- **Report.** For each call and share the median over the 13 periods, the lowest and the highest, whatever they are. Beside them the share of revenue of the top 1% of buyers and two sigmas: the standard deviation of the log amounts, and the sigma of the lognormal whose top 1% brings the same share.

## Added after the first results on the real amounts

- **A rule.** Cut the larger group at random to the size of the small one, then take Welch's interval: on the same draws, in every cell.
- **A gain.** 20% more treated buyers, with amounts drawn from those of the buyers, for Welch as it is, the cut and the permutation test: on the real amounts with 2% and 10% treated, and in the made-up shops. There the gains of 10% and a third were planned from the start.

## Made-up shops

5,000, 20,000 and 200,000 users, of whom 5% buy; lognormal amounts with mean 1 and sigma 1 or 2; 2%, 10% and 50% treated; 2,000 logs a cell. Seeds are fixed.
