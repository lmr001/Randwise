import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const viewport = { width: 393, height: 852 };
const network = {
  offline: false,
  latency: 150,
  downloadThroughput: 1_600_000 / 8,
  uploadThroughput: 750_000 / 8,
};
const cpuThrottle = 4;
const sampleCount = 5;
const assetSelectors = {
  'overview-ready': '#overview .event-link[href="#transactions"]',
  'chart-ready': '.weekly-chart svg',
};

const server = spawn(process.execPath, ['deploy/server.mjs'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const [startup] = await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw new Error('Run npm run build before measuring.'); }),
  ]);
  const port = String(startup).match(/port (\d+)/)?.[1];
  if (!port) throw new Error('Production server did not report a port.');
  const url = `http://127.0.0.1:${port}/`;
  const samples = [];
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined });

  for (let index = 0; index < sampleCount; index++) {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    try {
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', network);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottle });
      await page.addInitScript(selectors => {
        localStorage.setItem('randwise.dataset-seed.v1', '20261127');
        const pending = new Map(Object.entries(selectors));
        const observer = new MutationObserver(() => {
          for (const [name, selector] of pending) {
            if (!document.querySelector(selector)) continue;
            pending.delete(name);
            requestAnimationFrame(() => requestAnimationFrame(() => performance.mark(name)));
          }
          if (pending.size === 0) observer.disconnect();
        });
        observer.observe(document, { childList: true, subtree: true });
      }, assetSelectors);

      await page.goto(url, { waitUntil: 'commit' });
      await page.waitForFunction(() => performance.getEntriesByName('chart-ready').length > 0);
      samples.push(await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource');
        const chart = resources.find(item => /\/assets\/WeeklyChart-.+\.js$/.test(item.name));
        if (!chart) throw new Error('No chart bundle in resource timings.');
        return {
          overviewReadyMs: Math.round(performance.getEntriesByName('overview-ready')[0].startTime),
          chartReadyMs: Math.round(performance.getEntriesByName('chart-ready')[0].startTime),
          chartFetchMs: Math.round(chart.responseEnd - chart.startTime),
          chartPayloadBytes: chart.encodedBodySize,
          chartTransferBytes: chart.transferSize,
          chartAsset: chart.name,
        };
      }));
    } finally {
      await context.close();
    }
  }

  const { chartAsset, chartPayloadBytes, chartTransferBytes } = samples[0];
  const chartResponse = await fetch(chartAsset);
  if (!chartResponse.ok) throw new Error('Could not measure the chart bundle gzip size.');
  const chartGzipBytes = gzipSync(Buffer.from(await chartResponse.arrayBuffer())).length;
  const medians = Object.fromEntries(['overviewReadyMs', 'chartReadyMs', 'chartFetchMs'].map(key => [
    key,
    samples.map(sample => sample[key]).sort((a, b) => a - b)[Math.floor(sampleCount / 2)],
  ]));

  console.log(JSON.stringify({
    chromium: browser.version(),
    host: `${process.platform}/${process.arch}`,
    viewport,
    network,
    cpuThrottle,
    medians,
    chartPayloadBytes,
    chartTransferBytes,
    chartGzipBytes,
    samples: samples.map(({ chartAsset: _url, ...sample }) => sample),
  }, null, 2));
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
