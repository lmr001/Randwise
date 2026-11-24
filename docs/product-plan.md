# Customer Spending Insights

A customer should be able to tell how much they spent, what drove their spending, and which purchases make up the total.

## Scope and acceptance

- Use a fictional South African customer and ZAR amounts. Ship reproducible sample periods with calendar dates visible in the UI.
- Provide a period selector. The total, purchase count, previous-period comparison, charts, and ledger must agree for the selected period.
- Show spending over time and ranked categories. Category selection and merchant search narrow the ledger and clearly show their effect.
- Support a 320 px viewport, keyboard operation, visible focus, and access to exact chart values without hover.
- Deliver a lockfile, automated tests for financial calculations and user flows, a production build, Docker instructions, and a README.

## Delivery

The UI/UX specialist owns the desktop and mobile layouts, token choices, and interaction states. The senior software engineer implements from the approved handoff, keeps calculations independent of the UI and fixture source, and delivers build, test, and container files. Product acceptance reconciles the metrics against the ledger and checks the primary flow at desktop and mobile widths.
