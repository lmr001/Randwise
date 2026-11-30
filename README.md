# Randwise · Customer Spending Insights

Randwise shows how a fictional South African customer spent money across four months. November includes a Black Friday spending spotlight that opens the purchases from 27 November. Select a month to see its total, comparison with the preceding month, purchase count, weekly spending, and category breakdown. Select a weekly bar or category to filter purchases. Open “View weekly totals” for exact amounts and keyboard-accessible week controls. The active week filter can be cleared above the chart or in the ledger.

Read the [engineering case study](docs/engineering-case-study.md) for the architecture, design decisions, and tradeoffs.

On first launch, Randwise asks what to call you and shows a five-second animation of sample receipts falling one by one through a funnel into their spending categories. The name is stored on the device and used in the Overview greeting. Each browser profile gets its own mock purchase amounts, generated from a local seed so the same values return on reload and offline. The app opens the dashboard directly on later visits and skips the animation when reduced motion is enabled. Use **Restart welcome** in the header to replay it or change your name while keeping your sample amounts and filters.

## Phone and desktop layouts

On phones, the bottom navigation switches between the spending overview and a dedicated transaction screen. The selected month and filters carry across both screens. Charts also link directly to the filtered transaction list. On desktop, the overview and full ledger share one workspace, with Overview and Transactions in a persistent top bar.

### Add Randwise to iPhone Home Screen

Open the dashboard in Safari, choose **Share → Add to Home Screen**, enable **Open as Web App** if offered, and tap **Add**. The Home Screen icon opens Randwise in a standalone window. The selected month and filters are saved on the device.

The production build caches the dashboard for offline use on HTTPS or localhost after its first successful load. The current plain HTTP Wi‑Fi address requires a connection to the Mac. Browser and Home Screen storage may be separate on iPhone.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://127.0.0.1:5173.

To build and serve the production bundle locally:

```sh
npm run build
HOST=127.0.0.1 npm start
```

Open http://127.0.0.1:8080. The server supports the `HOST` and `PORT` environment variables and exposes `/healthz`.

## Test

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit tests check totals, calendar boundaries, comparisons, and filter intersection. Browser tests start the production server on an available localhost port and check period changes, keyboard-accessible controls, filtering, pagination, chart totals, and responsive layout. To use an installed Chromium-based browser, set `PLAYWRIGHT_CHROME_EXECUTABLE` to its executable path before running the browser tests.

The [GitHub Actions workflow](.github/workflows/verify.yml) builds the production image, checks the health endpoint and runtime user, and runs the browser suite against the container. To run the suite against an already-running build, set `DAYMARK_BASE_URL=http://127.0.0.1:8080` when invoking `npm run test:e2e`. Use loopback so the offline test can register its service worker.

## Run with Docker

```sh
docker build -t randwise .
docker run --rm -p 8080:8080 randwise
```

Open http://localhost:8080. The multi-stage build runs unit tests and type checks and ships the static assets with a non-root Node server. The server revalidates the HTML entry point, caches fingerprinted bundles, and exposes a container health check.

## Chart implementation

The weekly chart uses Apache ECharts, bundled locally, and adapts the [Awesome Dashboard Skill](https://github.com/shinwood/awesome-dashboard-skill) click-to-filter pattern to the React app. Week, category, and merchant filters intersect in the ledger. The summary and charts reflect the full selected month.

## Project structure

- `src/domain/` defines purchase and period types and computes the ledger, category shares, weekly totals, and previous-period comparisons. Amounts use integer cents. Dates are calendar days in `YYYY-MM-DD` format.
- `src/data/` contains deterministic sample data. The dashboard accepts purchases and periods as inputs, so another data adapter can supply the same contracts.
- `src/ui/` contains the React dashboard, navigation, chart and summary components, ledger, and localised formatting. The charts and ledger derive their values from the same purchase set. Ledger filters leave the period-wide figures intact.
- `deploy/` contains the production static server. The application uses bundled assets and makes no external service requests.

Weeks are date buckets of up to seven days starting on the first day of the selected month. Month comparisons use the immediately preceding calendar month. A missing month, a zero baseline, and two zero-spend months produce different messages. Purchases represent outflows only. The dashboard ships synthetic data and does not connect to bank accounts.

See [the product plan](docs/product-plan.md) and [the design handoff](docs/design.md) for scope and interaction details.
