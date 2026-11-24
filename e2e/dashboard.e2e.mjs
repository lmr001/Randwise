import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

let processServer;
let browser;
let baseUrl;

before(async () => {
  processServer = spawn(process.execPath, ['deploy/server.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });

  const [startup] = await Promise.race([
    once(processServer.stdout, 'data'),
    once(processServer, 'exit').then(() => { throw new Error('Build the dashboard before running browser tests.'); }),
  ]);
  const port = String(startup).match(/port (\d+)/)?.[1];
  assert.ok(port, 'Production server should report its assigned port');
  baseUrl = `http://127.0.0.1:${port}`;
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined });
}, { timeout: 30_000 });

after(async () => {
  await browser?.close();
  if (processServer && processServer.exitCode === null) {
    processServer.kill();
    await once(processServer, 'exit');
  }
});

test('production server serves health, document and immutable assets', async () => {
  const health = await fetch(`${baseUrl}/healthz`);
  assert.equal(health.status, 200);
  assert.equal(await health.text(), 'ok');

  const home = await fetch(baseUrl);
  assert.equal(home.status, 200);
  assert.equal(home.headers.get('cache-control'), 'no-cache');
  assert.ok(home.headers.get('content-security-policy').includes("frame-ancestors 'none'"));
  const assetPath = (await home.text()).match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  assert.ok(assetPath);
  const bundle = await fetch(baseUrl + assetPath, { method: 'HEAD' });
  assert.equal(bundle.status, 200);
  assert.match(bundle.headers.get('cache-control'), /immutable/);
  assert.equal((await fetch(`${baseUrl}/missing`)).status, 404);
  assert.equal((await fetch(baseUrl, { method: 'POST' })).status, 405);
});

test('period, chart filter, search, empty state and pagination agree', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(5_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error));
  try {
    await page.goto(baseUrl);
    await page.getByRole('heading', { name: 'Spending overview' }).waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(), 'Skip to main content');
    assert.equal(await page.getByRole('row').count(), 7);
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByText('7–12 of 24').waitFor();
    await page.getByRole('button', { name: 'Previous' }).click();
    await page.getByText('1–6 of 24').waitFor();

    await page.getByRole('button', { name: /^Groceries/ }).focus();
    await page.keyboard.press('Enter');
    await page.getByText('7 of 24 purchases').waitFor();
    assert.equal(await page.getByLabel('Category', { exact: true }).inputValue(), 'Groceries');
    assert.equal(await page.getByRole('button', { name: /^Groceries/ }).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator(':focus').getAttribute('aria-pressed'), 'true');

    const search = page.getByRole('searchbox', { name: 'Search merchants' });
    await search.fill('checkERS');
    await page.getByText('3 of 24 purchases').waitFor();
    assert.equal(await page.getByRole('rowheader', { name: 'Checkers' }).count(), 3);
    await search.fill('no such merchant');
    await page.getByText('No matching purchases').waitFor();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    assert.equal(await search.inputValue(), '');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'search');

    await page.getByLabel('Period').selectOption({ label: 'September 2026' });
    await page.getByText('13 of 13 purchases').waitFor();
    await page.getByText('1–30 September 2026', { exact: true }).waitFor();
    await page.getByText('View weekly totals').click();
    assert.equal(await page.locator('.weekly-details dt').count(), 5);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('widths from 320 to 1440 px fit without horizontal page overflow', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(baseUrl);
    for (const width of [320, 375, 768, 900, 1041, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `width ${width}`);
      await page.getByRole('navigation', { name: 'Dashboard sections' }).getByText('Transactions').click();
      assert.equal(new URL(page.url()).hash, '#transactions');
      await page.getByRole('rowheader', { name: /Checkers/ }).first().waitFor();
    }
  } finally {
    await page.close();
  }
});

test('chart taps and keyboard week controls filter the same ledger', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseUrl);
    const bars = page.locator('.weekly-chart svg path[fill="#7bbad5"]');
    await bars.first().tap();
    await page.getByText('7 of 24 purchases', { exact: true }).waitFor();
    const remove = page.getByRole('button', { name: /Clear week filter/ });
    await remove.tap();
    await page.getByText('24 of 24 purchases', { exact: true }).waitFor();

    await page.getByText('View weekly totals').click();
    const firstWeek = page.locator('.weekly-details button').first();
    await firstWeek.focus();
    await page.keyboard.press('Enter');
    assert.equal(await firstWeek.getAttribute('aria-pressed'), 'true');
    await page.getByLabel('Category', { exact: true }).selectOption('Groceries');
    await page.getByText('2 of 24 purchases', { exact: true }).waitFor();
    await page.getByLabel('Period').selectOption({ label: 'September 2026' });
    await page.getByText('13 of 13 purchases', { exact: true }).waitFor();
    assert.equal(await remove.count(), 0);
    assert.equal(await firstWeek.getAttribute('aria-pressed'), 'false');
  } finally {
    await page.close();
  }
});

test('mobile navigation stays reachable and both destinations clear the header', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseUrl);
    const nav = page.getByRole('navigation', { name: 'Dashboard sections' });
    await page.locator('.weekly-chart svg').waitFor();
    for (const [link, target] of [['Transactions', '#transactions'], ['Overview', '#overview']]) {
      await nav.getByRole('link', { name: link }).tap();
      assert.equal(new URL(page.url()).hash, target);
      assert.equal(await nav.getByRole('link', { name: link }).getAttribute('aria-current'), 'location');
      await page.waitForFunction((selector) => {
        const header = document.querySelector('.workspace-header').getBoundingClientRect();
        const section = document.querySelector(selector).getBoundingClientRect();
        const atPageEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
        return header.top === 0 && section.top >= header.bottom && section.top < window.innerHeight / 2
          && (section.top < header.bottom + 24 || atPageEnd);
      }, target, { timeout: 5_000 });
    }
  } finally {
    await page.close();
  }
});
