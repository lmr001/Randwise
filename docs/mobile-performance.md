# Mobile performance baseline

Measured on 1 December 2026 from production source at `e3d7453`. The November overview was usable at a median of **2.35 s**. The weekly chart appeared at **5.17 s** and transferred **497,636 bytes** according to Chromium.

## Test setup

- Headless Chromium 158.0.8127.37 on an Intel Mac, with a 393 × 852 CSS-pixel mobile viewport, touch enabled, and 4× CPU slowdown.
- 150 ms simulated latency, 1.6 Mbps downstream, and 0.75 Mbps upstream using the Chromium DevTools Protocol.
- Five independent cold navigations to the local production server. Each had a fresh browser context, browser cache disabled, service workers blocked, and a fixed fixture seed. This isolates the network-first application load from offline installation and cache reuse.
- **Overview ready** measures from navigation start to the second animation frame after the Black Friday link is inserted. It is a readiness proxy for reaching the purchase drill-down. **Chart ready** uses the same method for the chart SVG. **Chart fetch** uses the resource timing entry for the chart bundle.

| Cold run | Overview ready | Chart ready | Chart fetch |
| --- | ---: | ---: | ---: |
| 1 | 2,385 ms | 5,187 ms | 2,655 ms |
| 2 | 2,376 ms | 5,185 ms | 2,655 ms |
| 3 | 2,328 ms | 5,152 ms | 2,655 ms |
| 4 | 2,342 ms | 5,155 ms | 2,654 ms |
| 5 | 2,345 ms | 5,165 ms | 2,653 ms |
| **Median** | **2,345 ms** | **5,165 ms** | **2,655 ms** |

The chart payload was **497,336 bytes**. Gzipping the same file locally produced **167,635 bytes**, about **66% smaller**. That is a compression estimate. The measured server response was uncompressed. The timings describe the stated emulation profile and exclude real-device, TLS, CDN, and offline-install costs.

## Reproduce the run

```sh
npm ci
npm run build
npx playwright install chromium
node scripts/measure-demo.mjs
```

Set `PLAYWRIGHT_CHROME_EXECUTABLE` to use an installed Chromium browser. The script reports browser version, profile, all five samples, medians, transfer sizes, and the local gzip estimate.

## When to change the chart

Use provisional targets of **2.5 s** for Overview and **4.0 s** for the chart on this profile. The baseline meets the Overview target and misses the chart target. Measure production HTTP compression under the same conditions first. If a compressed ECharts build still misses the chart target, prototype a small SVG renderer. Change libraries only if that prototype meets both targets, improves median chart readiness by at least **750 ms** compared with compressed ECharts, and passes the existing keyboard, touch, filtering, recovery, and offline checks. See the [decision record](adr/0001-keep-chart-independent-of-core-demo.md).
