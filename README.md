# Randwise · Customer Spending Insights

Randwise helps customers see what drove their spending and trace monthly totals back to individual purchases. This demo uses synthetic South African purchases in rand from August through November 2026, with dedicated phone screens and a shared desktop workspace.

![Randwise desktop dashboard showing November spending, the Black Friday spotlight, and weekly and category charts](docs/demo/dashboard.png)

## Two-minute demo

1. Start on **Overview** in November 2026. Read **Total spent**, its comparison with October, and the **Black Friday spending** card.
2. Select **View Black Friday purchases**. The ledger shows the six purchases from 27 November. In the screenshots, they add up to **R 3 762,23**, the amount shown on the spotlight.
3. Return to **Overview** and select a weekly bar segment or a row under **View weekly totals**. Check the week’s category breakdown, then open **Transactions** to see the matching purchases. Apply a merchant or category filter, or select **Clear filters** to restore the full monthly ledger.

| November overview | Black Friday transactions |
| --- | --- |
| <img src="docs/demo/black-friday-overview.png" width="285" alt="Mobile November overview with a Black Friday spotlight showing R 3 762,23 across six purchases"> | <img src="docs/demo/black-friday-transactions.png" width="285" alt="Mobile transaction ledger filtered to Black Friday on 27 November with all six purchases visible"> |

The demo opens immediately. **Personalise demo** opens the optional name prompt and receipt animation. **Back to demo** closes the form, **Skip animation** goes straight to the dashboard, and **Restart** replays the welcome with the current name prefilled.

## Build and run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://127.0.0.1:5173. To preview the production build:

```sh
npm run build
HOST=127.0.0.1 npm start
```

Open http://127.0.0.1:8080. The production server accepts `HOST` and `PORT` and exposes `/healthz`.

## Architecture and decisions

```mermaid
flowchart LR
    Data["Sample purchases + local seed"] --> Domain["TypeScript spending rules"]
    Domain --> Overview["Monthly summary and weekly totals"]
    Domain --> Ledger["Filtered transaction ledger"]
    Overview --> Chart["Lazy ECharts renderer"]
    Build["Vite production build"] --> Server["Node static server in Docker"]
    Build --> Worker["Versioned service worker cache"]
```

- [Spending logic](src/domain/spending.ts) uses integer cents and ISO calendar dates. It distinguishes missing comparison history from a zero baseline and derives monthly totals, weekly buckets, categories, and ledger filters from the same purchase records.
- [Reconciliation tests](test/spending.test.mjs) verify the monthly, weekly, and event-day figures. [Browser tests](e2e/dashboard.e2e.mjs) exercise the Black Friday flow, keyboard and touch interactions, chart failure recovery, and release transitions.
- [Engineering case study](docs/engineering-case-study.md) covers the architecture and tradeoffs. The [chart decision record](docs/adr/0001-keep-chart-independent-of-core-demo.md) and [mobile performance baseline](docs/mobile-performance.md) explain why the renderer is optional and what would justify replacing it. The chart adapts the click-to-filter pattern from [Awesome Dashboard Skill](https://github.com/shinwood/awesome-dashboard-skill).

## Verification and Docker

Run the same unit and browser checks locally:

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite starts a production server on an available loopback port. Set `PLAYWRIGHT_CHROME_EXECUTABLE` to use an installed Chromium browser, or set `RANDWISE_BASE_URL=http://127.0.0.1:8080` to test an already-running build.

```sh
docker build -t randwise .
docker run --rm -p 8080:8080 randwise
```

Open http://localhost:8080. The multi-stage image builds the app and runs it as a non-root user. The static server revalidates the HTML entry point, caches fingerprinted bundles, and provides a container health check.

**Verified on `8d670de`.** The local production build and 9 unit and 15 Chromium tests passed. GitHub Actions also passed a clean Docker build, the non-root and health checks, and the browser suite against the running container. Its job summary records the commit SHA and image ID. [Hosted verification run](https://github.com/lmr001/Randwise/actions/runs/46675193730) · [Workflow configuration](.github/workflows/verify.yml)

## Offline, local data, and limitations

- **iPhone and offline.** For a Wi-Fi preview, start the production server with `HOST=0.0.0.0 npm start` and open `http://<your-computer-lan-ip>:8080` on the phone. In Safari, choose **Share → Add to Home Screen** and enable **Open as Web App** if offered. Offline reopening requires a successful first load of the production build on HTTPS or localhost. The plain HTTP Wi-Fi preview requires the Mac and server to stay reachable. Safari and the Home Screen app may use separate browser storage. The automated mobile checks use Chromium emulation.
- **Recovery.** If the chart fails, **View weekly totals** still shows exact amounts and filters purchases. **Reload Randwise** retries the chart. On a secure origin, **Reload to update** activates a complete cached release. An interrupted download leaves the existing release usable, and one previous build is retained for older tabs.
- **Local data.** The app uses synthetic purchase outflows and has no sign-in or bank connection. The name, month, filters, and seed are stored in the browser profile. The seed varies the mock amounts by profile while keeping them stable across reloads and offline use. **Restart** preserves the seed and filters.
- **AI assistance.** Created by Lance Roberts with Codex and specialist agents assisting with design, implementation, and verification.
