# Randwise product plan

A customer should be able to tell how much they spent, what drove their spending, and which purchases make up the total.

## Scope and acceptance

- Use synthetic South African purchases in ZAR for August through November 2026. New profiles open November. A stored seed keeps each browser profile’s generated amounts stable, and the selected month is restored on return.
- Open the demo dashboard immediately. Offer an optional name prompt and 6.5-second receipt sorting animation. Honour reduced-motion settings and provide a header action to replay the welcome or change the name while retaining the purchases and filters.
- Show the selected month’s total, purchase count, top category, and calendar-month comparison. Explain missing history, a zero baseline, and two months with no spending distinctly.
- Display weekly spending stacked by category and ranked category totals. Provide keyboard-accessible weekly totals and exact category amounts for the selected week.
- Make November’s Black Friday spotlight reconcile to the six purchases dated 27 November. Selecting it opens that day’s purchases.
- Let customers combine merchant and category filtering with a week or event date. Provide a clear action, an empty state, and pagination.
- Provide separate phone screens with persistent bottom navigation and a shared tablet and desktop workspace with persistent top navigation. Support a 320 px viewport, visible keyboard focus, and accessible controls.
- Support iPhone Home Screen launch and offline reopening after a successful first load on a secure origin. Display the sample-data label and credit Lance Roberts in the footer.
- Keep the weekly totals and ledger usable through a chart load failure. Cache coherent releases, and let customers activate a complete update without losing their saved selections.
- Deliver a lockfile, domain and browser tests, a production build, a Dockerfile, a container verification workflow, and run instructions.

## Delivery

Product acceptance reconciles the summary, chart, category totals, Black Friday card, and ledger against a common dataset. It also checks onboarding, saved state, and navigation at phone and desktop widths. The [design handoff](design.md) records the interaction details, and the [engineering case study](engineering-case-study.md) explains implementation choices and limits.
