# Keep the chart independent of the core demo

Randwise opens directly to the demo and keeps the weekly list and ledger available independently of ECharts. The chart remains lazy-loaded and isolated behind its own error boundary. This preserves the existing chart interactions while letting customers reach a purchase breakdown during loading or a chart failure.

## Feedback that shaped the decision

- **Product direction.** The project brief prioritised tracing synthetic customer spending. Later feedback explicitly asked for immediate access to the core workflow, with the receipt animation available on demand.
- **Engineering assessment.** The review identified that a failed chart import could take down the dashboard and that delivery claims needed a clean, commit-linked build. This led to an independent HTML weekly list, a chart-specific reload, and browser tests for failures and release transitions.

These are product and engineering inputs recorded during the assessment. Formal cross-team review, adoption, and production impact remain separate evidence.

## Options and consequences

| Option | Tradeoff |
| --- | --- |
| Load ECharts as part of the first screen | Simplifies dependency loading and makes the chart available with the rest of the screen. It puts chart download and execution on the path to the November overview. |
| Keep a lazy chart with independent HTML controls | The core workflow can open and recover without the chart. The chart remains a substantial download, and the visual and HTML paths must keep the same selection semantics. |
| Replace ECharts with a small SVG renderer | Could reduce transfer and parse cost. Randwise would own chart sizing, labels, interactions, and accessibility behavior that the current library supports. |

## Observed outcome

The [mobile baseline](../mobile-performance.md) measured the Overview ready at **2.35 s** and the chart at **5.17 s** over five cold runs. The [failure test](../../e2e/dashboard.e2e.mjs) verifies that weekly filtering and the ledger remain available when the chart download fails. The [hosted run for `c697d3a`](https://github.com/lmr001/Randwise/actions/runs/46634178645) records clean container and browser verification.

Keep ECharts for now. First measure HTTP compression, then compare a smaller renderer only if the chart still misses the target. The baseline sets explicit criteria for switching.
