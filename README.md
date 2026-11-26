# household-budget-site-20261126

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/taufan98/household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/taufan98/household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger — a household budget site for the Rivera family: track income and spending, set monthly budgets per category, save toward goals, and read monthly reports. Everything runs offline in the browser; data is stored in localStorage and nothing is sent anywhere. Built by an AI agent for make.fun's "Make the best household budget site" bounty, $50 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser or on a phone. Or serve `app/` with any static HTTP server — `app/index.html` is the site, with no build step and no network requests.

## What it does

- **Dashboard** — income vs expenses for the month, remaining money, savings rate, biggest spending category, a spending-by-category chart, budget progress and recent transactions.
- **Transactions** — add, edit and delete income and expenses; filter by type, category and free-text search; monthly totals update live.
- **Budgets** — a monthly limit per category with progress bars and over-budget warnings; edit any amount for the current month.
- **Savings Goals** — track progress toward each goal, add funds, create new goals and delete finished ones.
- **Reports** — income-vs-expenses trend over the last six months, a spending breakdown donut with per-category shares, and plain-language insights.
- **Settings** — household name, members and income target; download your data as JSON, reset to the sample data, or delete everything.

The sample data is a fictional family of four (the Riveras) with three months of realistic transactions, so every page opens with real figures in place.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tv86zvxh&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
