# Randwise · Customer Spending Insights

Randwise is a personal spending dashboard with synthetic South African purchases in rand. It covers August through November 2026 and opens the latest month for a new profile. The [engineering case study](docs/engineering-case-study.md) explains the architecture, software principles, and tradeoffs.

## Use the dashboard

- **Get started.** Enter a name and select **Continue**. A 6.5-second animation moves nine sample receipts from mixed stacks directly into category trays. Each arrival updates the running total. A pulsing thumbs-up stays on screen for about two seconds after the last receipt lands. With reduced motion enabled, the dashboard opens immediately.
- **Review a month.** The Overview shows total spending, purchase count, top category, and a comparison with the preceding calendar month. Weekly bars are stacked by category. Select a bar segment or a row under **View weekly totals** to see that week’s exact category amounts and filter its purchases.
- **Explore Black Friday.** In November 2026, select **View Black Friday purchases** to open the six sample purchases from 27 November. The card total uses the same purchases shown in the ledger.
- **Find purchases.** Search by merchant, choose a category, and page through the results. Category and merchant filters can combine with a chart week or the Black Friday date. **Clear filters** restores the full month’s ledger. The summary and charts continue to describe the full month.
- **Replay the welcome.** Select **Restart** in the header or the circular arrow on a phone. You can keep or edit your name, then select **Continue** to replay the welcome. Your month, filters, and mock purchase amounts carry over.
- **Switch screens.** On phones, a floating bottom dock switches between Overview and Transactions and highlights the active destination. On tablets and desktop, the persistent top bar jumps between sections in a shared workspace. The footer credits Lance Roberts.

The name and filters are stored in the browser. Each browser profile gets its own mock purchase amounts from a locally stored seed. The amounts stay consistent across reloads and offline use in that profile.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually http://127.0.0.1:5173.

To build and serve the production bundle:

```sh
npm run build
HOST=127.0.0.1 npm start
```

Open http://127.0.0.1:8080. The server accepts `HOST` and `PORT` and exposes `/healthz`.

### Open on an iPhone

To preview from the same Wi-Fi network, start the production server with `HOST=0.0.0.0 npm start` and open `http://<your-computer-lan-ip>:8080` on the phone. Leave the computer awake and the server running. The address may change when the computer switches networks.

In Safari, choose **Share → Add to Home Screen**, enable **Open as Web App** if offered, then tap **Add**. The Home Screen app can have its own storage, separate from Safari. The production build supports offline reopening after a successful first load on HTTPS or localhost. A plain HTTP Wi-Fi address requires a connection to the server.

## Test

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Domain tests cover totals, date boundaries, missing and zero baselines, filter intersection, and seeded mock data. Browser tests cover onboarding and replay, saved names and amounts, chart breakdowns, Black Friday, filtering and pagination, responsive navigation, the footer, and offline reopening.

The browser suite starts a production server on an available loopback port by default. Set `PLAYWRIGHT_CHROME_EXECUTABLE` to use an installed Chromium browser. To test an already-running production build, set `DAYMARK_BASE_URL=http://127.0.0.1:8080`. The offline test needs a secure browser context, which includes loopback.

## Run with Docker

```sh
docker build -t randwise .
docker run --rm -p 8080:8080 randwise
```

Open http://localhost:8080. The multi-stage image builds the app and runs it as a non-root user. The static server revalidates the HTML entry point, caches fingerprinted bundles, and provides a container health check.

The [GitHub Actions workflow](.github/workflows/verify.yml) builds the image, checks the health endpoint and runtime user, and runs the browser suite against the container. Docker execution and hosted CI still need their first verified run on a Docker-enabled machine or runner.

## Project structure

- `src/domain/` owns spending calculations and ledger filtering. Amounts use integer cents and dates use ISO calendar days. Weeks are consecutive buckets of up to seven days starting on the first of the month. Comparisons distinguish missing history, a zero baseline, and two months with no spending.
- `src/data/` contains the base fixtures and seed-based variation. Dates, merchants, categories, and IDs stay fixed while amounts vary by profile.
- `src/ui/` contains onboarding, navigation, charts, the ledger, local preferences, and ZAR formatting. The weekly chart uses a bundled, lazy-loaded Apache ECharts implementation and adapts the [Awesome Dashboard Skill](https://github.com/shinwood/awesome-dashboard-skill) click-to-filter pattern.
- `deploy/` contains the production static server and the build step for the versioned service worker.

The app uses sample purchase outflows, makes no external service requests, and has no sign-in or bank connection. See the [product plan](docs/product-plan.md) for acceptance criteria and the [design handoff](docs/design.md) for layouts and interaction details.
