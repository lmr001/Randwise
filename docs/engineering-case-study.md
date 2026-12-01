# Randwise engineering case study

I built Randwise for a customer-spending assessment. The brief called for a responsive dashboard using mock data, a runnable Dockerfile, and clear run and test instructions. I used Codex and specialist agents to help with design, implementation, and verification. This case study describes the engineering decisions in the result and the tradeoffs I would discuss in review.

## What I built

Randwise covers four months of synthetic South African purchases. A customer can choose a month, understand what drove spending, and trace an amount to the purchases behind it. The summary, stacked weekly chart, category totals, Black Friday spotlight, and ledger all derive from the same records. Black Friday opens the six purchases on 27 November. Week or event date filters can combine with category and merchant filters without changing the month-wide figures.

The demo opens directly. An optional welcome asks for a name, then uses a 6.5-second animation to sort sample receipts directly into category trays and update their totals. Reduced motion skips that sequence. The Overview uses the saved name, and **Restart** lets the customer replay the welcome or edit the name while retaining their filters and amounts. On phones, Overview and Transactions have separate screens and persistent bottom navigation. Tablets and desktop use a shared workspace with a top bar. The Home Screen app can reopen offline after a successful first load on a secure origin.

## Architecture

```mermaid
flowchart LR
    Fixture["Synthetic purchase fixtures"] --> Seeded["Profile-specific amounts"]
    Storage["Browser storage: seed, name, filters"] --> Seeded
    Storage <--> App["React app shell"]
    Seeded --> App
    App --> Welcome["Welcome and receipt animation"]
    App --> Domain["Pure TypeScript spending calculations"]
    Domain --> Summary["Summary, charts, and Black Friday spotlight"]
    Domain --> Ledger["Filterable transaction ledger"]
    Build["Vite production build"] --> Server["Non-root container and static server"]
    Build --> Offline["Versioned service worker cache"]
```

- **Domain.** The spending module uses integer cents and ISO calendar dates. It derives weekly and category totals, filters the ledger, and finds the prior calendar month regardless of fixture ordering. An unavailable month, a zero comparison baseline, and two zero-spend months are distinct outcomes.
- **Presentation.** React owns navigation and interactions. The chart receives weekly category amounts and reports the selected week. A keyboard-operable weekly list exposes the same totals and selection. The ledger receives the filtered rows. Both layouts share the same state and calculations.
- **Infrastructure.** The entry point obtains a locally stored seed. The data adapter uses it to adjust purchase amounts in integer cents while preserving dates and identities. Browser storage also holds the name and filters, and the service worker caches the versioned build. The production server handles static assets, cache headers, and a health check. The Docker runtime runs as a non-root user.

## Decisions and tradeoffs

| Decision | Benefit | Cost or limit |
| --- | --- | --- |
| Keep a small sample dataset in the browser | The reviewer can run the project without credentials, external services, or a database. Each browser profile has a seed that keeps its mock numbers stable and easy to audit. | The model assumes complete calendar months and purchase outflows. Live accounts would require validated ingestion, authentication, and authorization. |
| Use pure functions and typed outcomes for spending rules | Tests can exercise financial rules without starting a browser. The UI can explain missing history and zero spending accurately. | Runtime validation belongs at any future data-ingestion boundary. TypeScript types alone cannot validate external payloads. |
| Offer a 6.5-second CSS sequence on demand | The slips teach the chart’s category model using values the customer will see in the app. Restart makes the sequence available on demand. | It adds a deliberate pause for visitors who opt in. Skip animation and reduced motion bypass the pause. |
| Share one React app across layouts | The phone and desktop flows use the same rules, filters, and accessible controls. | Browser behavior and installation vary by device. Home Screen behavior still needs a physical iPhone check, and offline use on an iPhone requires HTTPS. |
| Lazy-load ECharts and keep exact totals in HTML | The chart supports interactive filtering while keyboard users retain direct access to the values. The chart code loads separately. If it fails to load or initialise, the weekly list and ledger still work and the user can reload. | The chart chunk is about 500 kB minified and 169 kB gzipped. A simple SVG or native control implementation would reduce the transfer size at the cost of owning more interaction code. |
| Cache coherent releases with explicit activation | A partially downloaded build cannot replace the active application. One retained prior cache helps older tabs finish fingerprinted requests. | Keeps up to two working releases cached, and visitors with an open tab choose when to reload into an update. |
| Package the static server in Docker and test it over HTTP | The release path has repeatable build commands, a defined runtime user, and browser tests that can target the shipped server. | The verified build used an Ubuntu GitHub runner and Chromium. Native iPhone Safari remains a separate verification path. |

## Software principles in practice

**Single responsibility.** Financial aggregation, screen state, chart rendering, preference storage, and HTTP serving each have a clear owner. A change to comparison policy has one place to go and can be verified through the domain’s public interface.

**Dependency direction and composition.** The calculation module depends on plain TypeScript data. The entry point supplies the fixtures, so the calculation and UI modules can accept another provider that satisfies the same data contract. The chart and the static server are replaceable without rewriting the financial rules.

**Keep derived values consistent.** Purchase records are the source of truth. The app computes totals and filtered rows from those records. It saves selections and a dataset seed on the device. The seed regenerates the same amounts on launch, including offline.

**Test at the interface.** Unit tests use known numeric results and cover date boundaries, missing and zero baselines, and filter intersection. Browser tests cover welcome timing and replay, profile isolation, chart and Black Friday reconciliation, responsive navigation, and an offline relaunch. CI exercises those checks against the production image. The [verified run for commit `6dc8d3e`](https://github.com/lmr001/Randwise/actions/runs/46632534127) records the clean build, runtime checks, and passing Chromium suite.

## How I’d present it in an interview

> I built Randwise around a question customers actually ask: which purchases explain what I spent this month? I kept the same financial calculations behind the desktop and phone experiences. The most useful correctness issue I addressed was the previous-month baseline. Once I modeled missing history and zero spending explicitly, the UI could give an accurate explanation in each case and the tests could pin down the behavior. I also packaged the project so reviewers could reproduce the build and run the browser checks against the shipped image.

For a demo, use **Restart** to show the welcome. In November, open the Black Friday spotlight and reconcile its total to the six purchases in the ledger. Then select a weekly bar to show the category breakdown, and switch to August to show the missing comparison state. Walk through the corresponding tests and the container workflow.
