# Randwise engineering case study

I built Randwise for a customer-spending assessment. The brief called for a responsive dashboard using mock data, a runnable Dockerfile, and clear run and test instructions. I used Codex and specialist agents to help with design, implementation, and verification. This case study describes the engineering decisions in the result and the tradeoffs I would discuss in review.

## What I built

A customer can choose a month, understand how spending changed, and trace a number back to the purchases behind it. The month-wide summary, weekly chart, category breakdown, and transaction ledger all come from the same purchase records. Week, category, and merchant filters intersect in the ledger while the summary continues to describe the selected month.

On a phone, Overview and Transactions are separate screens with bottom navigation. On desktop, the charts and full ledger share a workspace. Exact weekly amounts are available through keyboard-operable controls as well as chart interactions. Randwise can also open from an iPhone Home Screen, remember the latest month and filters, and reopen offline from a secure origin after a successful first load.

## Architecture

```mermaid
flowchart LR
    Fixture["Deterministic sample purchases"] --> Dashboard["React dashboard"]
    Dashboard --> Domain["Pure TypeScript spending calculations"]
    Domain --> Dashboard
    Dashboard --> Summary["Summary and charts"]
    Dashboard --> Ledger["Filterable transaction ledger"]
    Dashboard <--> Preferences["Device preferences"]
    Build["Vite production build"] --> Server["Non-root container and static server"]
    Build --> Offline["Versioned service worker cache"]
```

- **Domain.** The spending module uses integer cents and ISO calendar dates. It derives weekly and category totals, filters the ledger, and finds the prior calendar month regardless of fixture ordering. An unavailable month, a zero comparison baseline, and two zero-spend months are distinct outcomes.
- **Presentation.** React owns navigation and interactions. The chart library receives computed values and reports the selected week. The ledger receives filtered rows. Both layouts share the same state and calculations.
- **Infrastructure.** Sample data enters at the application entry point. Local storage saves preferences, and the service worker caches the versioned build. The production server handles static assets, cache headers, and a health check. The Docker runtime runs as a non-root user.

## Decisions and tradeoffs

| Decision | Benefit | Cost or limit |
| --- | --- | --- |
| Keep a small sample dataset in the browser | The reviewer can run the project without credentials, external services, or a database. Each browser profile has a seed that keeps its mock numbers stable and easy to audit. | The model assumes complete calendar months and purchase outflows. Live accounts would require validated ingestion, authentication, and authorization. |
| Use pure functions and typed outcomes for spending rules | Tests can exercise financial rules without starting a browser. The UI can explain missing history and zero spending accurately. | Runtime validation belongs at any future data-ingestion boundary. TypeScript types alone cannot validate external payloads. |
| Share one React app across layouts | The phone and desktop flows use the same rules, filters, and accessible controls. | Browser behavior and installation vary by device. Home Screen behavior still needs a physical iPhone check, and offline use on an iPhone requires HTTPS. |
| Lazy-load ECharts and keep exact totals in HTML | The chart supports interactive filtering while keyboard users retain direct access to the values. The chart code loads separately from the main bundle. | The chart chunk is about 500 kB minified and 169 kB gzipped. A simple SVG or native control implementation would reduce the transfer size at the cost of owning more interaction code. |
| Package the static server in Docker and test it over HTTP | The release path has repeatable build commands, a defined runtime user, and browser tests that can target the shipped server. | The Docker build and browser workflow still need their first run on a Docker-enabled machine or GitHub runner. |

## Software principles in practice

**Single responsibility.** Financial aggregation, screen state, chart rendering, preference storage, and HTTP serving each have a clear owner. A change to comparison policy has one place to go and can be verified through the domain’s public interface.

**Dependency direction and composition.** The calculation module depends on plain TypeScript data. The entry point supplies the fixtures, so the calculation and UI modules can accept another provider that satisfies the same data contract. The chart and the static server are replaceable without rewriting the financial rules.

**Keep derived values consistent.** Purchase records are the source of truth. The app computes totals and filtered rows from those records. It saves selections on the device and derives amounts again on launch.

**Test at the interface.** Unit tests use known numeric results and cover date boundaries, missing and zero baselines, and filter intersection. Browser tests cover the user’s workflow and verify the served application, including navigation, caching, and an offline relaunch. CI is configured to exercise those checks against the production image.

## How I’d present it in an interview

> I built Randwise around a question customers actually ask: which purchases explain what I spent this month? I kept the same financial calculations behind the desktop and phone experiences. The most useful correctness issue I addressed was the previous-month baseline. Once I modeled missing history and zero spending explicitly, the UI could give an accurate explanation in each case and the tests could pin down the behavior. I also packaged the project so reviewers could reproduce the build and run the browser checks against the shipped image.

For a demo, select a weekly bar, open the filtered transactions, and intersect that result with a category. Then switch to the earliest month to show how Randwise explains missing comparison data. Walk through the corresponding tests and the container workflow.
