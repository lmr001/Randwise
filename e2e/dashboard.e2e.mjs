import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

let processServer;
let browser;
let baseUrl;

before(async () => {
  const deployedUrl = process.env.RANDWISE_BASE_URL;
  if (deployedUrl) {
    baseUrl = new URL(deployedUrl).origin;
  } else {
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
  }
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined });
}, { timeout: 30_000 });

after(async () => {
  await browser?.close();
  if (processServer && processServer.exitCode === null) {
    processServer.kill();
    await once(processServer, 'exit');
  }
});

const displayedCents = text => Number(text.replace(/\D/g, ''));

async function openDashboard(page, hash = '', month = 'October 2026') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(baseUrl + hash);
  await page.getByLabel('Period').selectOption({ label: month });
}

test('optional welcome sorts sample receipts and remembers the visitor name', async () => {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseUrl);
    await page.getByRole('heading', { name: 'Spending overview', level: 1 }).waitFor();
    await page.getByRole('button', { name: 'Personalise demo' }).tap();
    const name = page.getByLabel('What should we call you?');
    await name.fill('  Aisha  ');
    const slips = await page.locator('.startup-slip strong').allTextContents();
    assert.equal(slips.length, 9);
    const expected = slips.reduce((total, amount) => total + displayedCents(amount), 0);
    assert.equal(await page.locator('.sort-success').count(), 0);
    const started = performance.now();
    await page.getByRole('button', { name: 'Continue' }).tap();
    await page.getByText('Organising sample purchases by category.', { exact: true }).waitFor();
    await page.waitForFunction(total => {
      const amounts = [...document.querySelectorAll('.slip-destination strong')];
      return amounts.reduce((sum, amount) => sum + Number(amount.textContent.replace(/\D/g, '')), 0) === total;
    }, expected);
    await page.locator('.sort-success-badge').waitFor({ timeout: 1000 });
    const thumbsUpShown = performance.now();
    await page.getByRole('heading', { name: 'Welcome back, Aisha' }).waitFor();
    const originalSpend = await page.locator('.summary-primary .metric-value').innerText();
    assert.ok(performance.now() - started >= 6400);
    assert.ok(performance.now() - thumbsUpShown >= 1500);
    await page.reload();
    await page.getByRole('heading', { name: 'Welcome back, Aisha' }).waitFor();
    assert.equal(await name.count(), 0);
    assert.equal(await page.locator('.summary-primary .metric-value').innerText(), originalSpend);

    const otherProfile = await browser.newPage();
    try {
      await openDashboard(otherProfile, '', 'November 2026');
      assert.notEqual(await otherProfile.locator('.summary-primary .metric-value').innerText(), originalSpend);
    } finally {
      await otherProfile.close();
    }
  } finally {
    await page.close();
  }
});

test('restart returns to the welcome without changing saved spending or filters', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 750 }, isMobile: true, hasTouch: true });
  try {
    await openDashboard(page, '', 'September 2026');
    await page.getByRole('button', { name: 'Personalise demo' }).tap();
    await page.getByLabel('What should we call you?').fill('Nandi');
    await page.getByRole('button', { name: 'Continue' }).tap();
    await page.getByRole('heading', { name: 'Welcome back, Nandi' }).waitFor();
    const monthlySpend = await page.locator('.summary-primary .metric-value').innerText();
    await page.getByRole('link', { name: 'Transactions', exact: true }).tap();
    await page.getByRole('searchbox', { name: 'Search merchants' }).fill('Checkers');
    await page.getByRole('button', { name: 'Restart welcome' }).tap();
    const name = page.getByLabel('What should we call you?');
    assert.equal(await name.inputValue(), 'Nandi');
    await page.getByRole('contentinfo').getByText('Created by Lance Roberts').waitFor();
    await name.fill('Aisha');
    await page.getByRole('button', { name: 'Continue' }).tap();
    await page.getByRole('heading', { name: 'Welcome back, Aisha' }).waitFor();
    assert.equal(await page.locator('.summary-primary .metric-value').innerText(), monthlySpend);
    await page.getByRole('contentinfo').getByText('© 2026 Randwise').waitFor();
    await page.getByRole('link', { name: 'Transactions', exact: true }).tap();
    assert.equal(await page.getByRole('searchbox', { name: 'Search merchants' }).inputValue(), 'Checkers');
  } finally {
    await page.close();
  }
});

test('November highlights Black Friday and opens its six purchases on a phone', async () => {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  try {
    await openDashboard(page, '', 'November 2026');
    const event = page.getByRole('region', { name: 'Black Friday spending' });
    const eventTotal = displayedCents(await event.locator('.event-total').innerText());
    await event.getByRole('link', { name: 'View Black Friday purchases' }).tap();
    await page.getByRole('heading', { name: 'Transactions', level: 1 }).waitFor();
    await page.getByText('Black Friday · 27 Nov', { exact: true }).waitFor();
    await page.getByText('6 of 26 purchases', { exact: true }).waitFor();
    assert.equal(await page.getByRole('rowheader').count(), 6);
    const amounts = await page.locator('#transactions tbody .amount').allTextContents();
    assert.equal(amounts.reduce((total, amount) => total + displayedCents(amount), 0), eventTotal);
    await page.getByRole('button', { name: 'Clear filters' }).tap();
    await page.getByText('26 of 26 purchases', { exact: true }).waitFor();
    await page.getByLabel('Period').selectOption({ label: 'October 2026' });
    await page.getByRole('link', { name: 'Overview', exact: true }).tap();
    assert.equal(await event.count(), 0);
  } finally {
    await page.close();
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
  const html = await home.text();
  assert.match(html, /<title>Spending overview \| Randwise<\/title>/);
  const assetPath = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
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
    await openDashboard(page);
    await page.reload();
    await page.getByRole('heading', { name: 'Spending overview', level: 1 }).waitFor();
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
    await page.getByText('Spending for 1–30 September 2026', { exact: true }).waitFor();
    await page.getByText('View weekly totals').click();
    assert.equal(await page.locator('.weekly-details').getByRole('button').count(), 5);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('widths from 320 to 1440 px fit without horizontal page overflow', async () => {
  const page = await browser.newPage();
  try {
    await openDashboard(page);
    for (const width of [320, 375, 768, 900, 1041, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `width ${width}`);
      await page.getByRole('navigation', { name: 'Dashboard sections' }).getByRole('link', { name: 'Transactions' }).click();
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
    await openDashboard(page);
    const bars = page.locator('.weekly-chart svg path[fill="#2563eb"]');
    await bars.first().tap();
    const breakdown = page.getByRole('region', { name: 'Weekly spending breakdown' });
    await breakdown.getByText('Groceries', { exact: true }).waitFor();
    const amounts = (await breakdown.locator('dd').allTextContents()).map(displayedCents);
    const weekTotal = amounts.pop();
    assert.equal(amounts.reduce((total, amount) => total + amount, 0), weekTotal);
    const remove = page.getByRole('button', { name: /Clear week filter/ });
    const nav = page.getByRole('navigation', { name: 'Dashboard sections' });
    await page.getByRole('link', { name: 'View filtered transactions (7)' }).tap();
    await page.getByText('7 of 24 purchases', { exact: true }).waitFor();
    await nav.getByRole('link', { name: 'Overview' }).tap();
    await remove.tap();

    await page.getByText('View weekly totals').click();
    const firstWeek = page.locator('.weekly-details button').first();
    assert.match(await firstWeek.innerText(), /^1–7 Oct/);
    assert.equal(displayedCents(await firstWeek.locator('.week-amount').innerText()), weekTotal);
    await firstWeek.focus();
    await page.keyboard.press('Enter');
    assert.equal(await firstWeek.getAttribute('aria-pressed'), 'true');
    await nav.getByRole('link', { name: 'Transactions' }).tap();
    await page.getByLabel('Category', { exact: true }).selectOption('Groceries');
    await page.getByText('2 of 24 purchases', { exact: true }).waitFor();
    await page.getByLabel('Period').selectOption({ label: 'September 2026' });
    await page.getByText('13 of 13 purchases', { exact: true }).waitFor();
    await nav.getByRole('link', { name: 'Overview' }).tap();
    assert.equal(await remove.count(), 0);
    assert.equal(await firstWeek.getAttribute('aria-pressed'), 'false');
  } finally {
    await page.close();
  }
});

test('mobile dock floats centrally with reachable targets and an expanded active destination', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 750 }, isMobile: true, hasTouch: true });
  try {
    await openDashboard(page);
    const dock = page.locator('.app-dock');
    await dock.waitFor();
    for (const width of [320, 375, 390, 430, 640]) {
      await page.setViewportSize({ width, height: 750 });
      for (const name of ['Transactions', 'Overview']) {
        await dock.getByRole('link', { name }).tap();
        const { bar, links } = await dock.evaluate(nav => ({
          bar: nav.getBoundingClientRect().toJSON(),
          links: Array.from(nav.querySelectorAll('a'), link => ({
            bounds: link.getBoundingClientRect().toJSON(),
            active: link.hasAttribute('aria-current'),
            labelVisible: link.querySelector('span').checkVisibility(),
          })),
        }));
        const current = links.find(link => link.active);
        const inactive = links.find(link => !link.active);
        assert.ok(Math.abs(bar.left - (width - bar.right)) < 1, `centered dock at ${width}px`);
        assert.ok(bar.bottom <= 738, 'dock floats above the viewport edge');
        assert.ok(current.bounds.width > inactive.bounds.width);
        assert.equal(current.labelVisible, true);
        assert.equal(inactive.labelVisible, false);
        for (const { bounds } of links) {
          assert.ok(bounds.width >= 44 && bounds.height >= 44);
        }
      }
    }
  } finally {
    await page.close();
  }
});

test('mobile dock switches screens and desktop keeps both sections available', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await openDashboard(page);
    const nav = page.getByRole('navigation', { name: 'Dashboard sections' });
    const overview = page.locator('#overview');
    const transactions = page.locator('#transactions');
    await overview.waitFor();
    await page.getByRole('heading', { name: 'Spending overview', level: 1 }).waitFor();
    await transactions.waitFor({ state: 'hidden' });
    await nav.getByRole('link', { name: 'Transactions' }).tap();
    await transactions.waitFor();
    await overview.waitFor({ state: 'hidden' });
    assert.equal(new URL(page.url()).hash, '#transactions');
    assert.equal(await nav.getByRole('link', { name: 'Transactions' }).getAttribute('aria-current'), 'location');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'transactions');
    await page.getByRole('heading', { name: 'Transactions', level: 1 }).waitFor();
    assert.equal(await nav.evaluate(el => getComputedStyle(el).position), 'fixed');
    await page.reload();
    await transactions.waitFor();
    await page.getByRole('heading', { name: 'Transactions', level: 1 }).waitFor();
    await nav.getByRole('link', { name: 'Overview' }).tap();
    await overview.waitFor();
    await transactions.waitFor({ state: 'hidden' });

    await page.setViewportSize({ width: 1440, height: 900 });
    await overview.waitFor();
    await transactions.waitFor();
    await page.locator('.web-nav').getByRole('link', { name: 'Overview' }).waitFor();
    await page.locator('.app-dock').waitFor({ state: 'hidden' });
  } finally {
    await page.close();
  }
});

test('the dashboard names the comparison month and explains missing history', async () => {
  const page = await browser.newPage();
  try {
    await openDashboard(page);
    await page.getByText('vs September 2026', { exact: true }).waitFor({ timeout: 5_000 });
    await page.getByLabel('Period').selectOption({ label: 'August 2026' });
    await page.getByText('No data for the previous month').waitFor({ timeout: 5_000 });
  } finally {
    await page.close();
  }
});

test('Home Screen metadata is served and preferences survive an offline relaunch', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const manifestResponse = await fetch(`${baseUrl}/randwise.webmanifest`);
    assert.match(manifestResponse.headers.get('content-type'), /^application\/manifest\+json/);
    const manifest = await manifestResponse.json();
    assert.equal(manifest.short_name, 'Randwise');
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.start_url, '/');
    for (const { src } of [...manifest.icons, { src: '/randwise-180.png' }]) {
      const icon = await fetch(baseUrl + src);
      assert.equal(icon.status, 200);
      assert.equal(icon.headers.get('content-type'), 'image/png');
    }

    const page = await context.newPage();
    await openDashboard(page, '#transactions');
    await page.getByLabel('Period').selectOption({ label: 'September 2026' });
    await page.getByLabel('Category', { exact: true }).selectOption('Groceries');
    await page.getByRole('searchbox').fill('Checkers');
    await page.getByText('1 of 13 purchases', { exact: true }).waitFor();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), undefined, { timeout: 10_000 });

    await context.setOffline(true);
    await page.close();
    const offline = await context.newPage();
    await offline.goto(`${baseUrl}/#transactions`);
    await offline.getByText('1 of 13 purchases', { exact: true }).waitFor({ timeout: 5_000 });
    assert.equal(await offline.getByLabel('Category', { exact: true }).inputValue(), 'Groceries');
    assert.equal(await offline.getByRole('searchbox').inputValue(), 'Checkers');
    await offline.getByRole('navigation', { name: 'Dashboard sections' }).getByRole('link', { name: 'Overview' }).tap();
    await offline.locator('.weekly-chart svg').waitFor({ timeout: 5_000 });
  } finally {
    await context.close();
  }
});

test('the demo opens directly and the optional welcome can be skipped', async () => {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseUrl);
    await page.getByRole('heading', { name: 'Spending overview' }).waitFor();
    await page.getByRole('link', { name: 'View Black Friday purchases' }).tap();
    await page.getByText('6 of 26 purchases', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Personalise demo' }).tap();
    await page.getByRole('button', { name: 'Back to demo' }).tap();
    await page.getByRole('heading', { name: 'Spending overview' }).waitFor();
    await page.getByRole('button', { name: 'Personalise demo' }).tap();
    await page.getByLabel('What should we call you?').fill('Lance');
    await page.getByRole('button', { name: 'Continue' }).tap();
    await page.getByRole('button', { name: 'Skip animation' }).tap();
    await page.getByRole('heading', { name: 'Welcome back, Lance' }).waitFor();
  } finally {
    await page.close();
  }
});

test('renaming the stored settings preserves the selected month and merchant', async () => {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true });
  try {
    await page.addInitScript(() => {
      localStorage.setItem('previous.preferences.v1', JSON.stringify({ period: '2026-09', search: 'Checkers' }));
    });
    await page.goto(baseUrl + '#transactions');
    await page.getByText('1 of 13 purchases', { exact: true }).waitFor();
    assert.equal(await page.getByLabel('Period').locator('option:checked').innerText(), 'September 2026');
    assert.equal(await page.getByRole('searchbox').inputValue(), 'Checkers');
    assert.ok(await page.evaluate(() => localStorage.getItem('randwise.preferences.v1')));
  } finally {
    await page.close();
  }
});

test('a failed chart download leaves weekly controls and the ledger usable and reload recovers', async () => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    const blockChart = /\/assets\/WeeklyChart-[^/]+\.js$/;
    await page.route(blockChart, route => route.abort('failed'));
    await openDashboard(page);
    await page.getByText('The chart couldn’t load.', { exact: false }).waitFor();
    await page.getByText('Total spent', { exact: true }).waitFor();
    const monthlyTotal = page.locator('.summary-primary .metric-value');
    const originalTotal = await monthlyTotal.innerText();
    assert.ok(displayedCents(originalTotal) > 0);
    await page.getByText('View weekly totals').click();
    await page.locator('.weekly-details').getByRole('button', { name: /^1–7 Oct/ }).click();
    await page.getByText('7 of 24 purchases', { exact: true }).waitFor();
    await page.getByRole('region', { name: 'Weekly spending breakdown' }).waitFor();
    await page.getByRole('rowheader', { name: /Checkers/ }).first().waitFor();
    assert.equal(await monthlyTotal.innerText(), originalTotal);

    await page.unroute(blockChart);
    await page.getByRole('button', { name: 'Reload Randwise' }).click();
    await page.locator('.weekly-chart svg').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Reload Randwise' }).count(), 0);
    assert.equal(await monthlyTotal.innerText(), originalTotal);
    await page.getByText('7 of 24 purchases', { exact: true }).waitFor();
  } finally {
    await context.close();
  }
});

test('a failed update keeps the current release; upgrade and rollback keep their matching assets', async () => {
  const worker = await (await fetch(baseUrl + '/service-worker.js')).text();
  const home = await (await fetch(baseUrl + '/')).text();
  let release = 'a';
  let interrupt = false;
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, baseUrl).pathname;
    const marker = `/assets/release-${release}.js`;
    if (path === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html' });
      response.end(home.replace('<title>', `<title>Release ${release.toUpperCase()} | `));
    } else if (path === '/service-worker.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-cache' });
      const namespace = release === 'a' ? 'previous-brand-shell' : 'randwise-shell';
      response.end(worker.replace(/"cacheName":"[^"]+"/, `"cacheName":"${namespace}-release-${release}"`)
        .replace('"urls":["/"', `"urls":["/","${marker}"`));
    } else if (path.startsWith('/assets/release-')) {
      response.writeHead(path === marker && !interrupt ? 200 : 404, { 'Content-Type': 'text/javascript' });
      response.end(path === marker && !interrupt ? `/* release ${release} */` : '');
    } else {
      try {
        const upstream = await fetch(baseUrl + path);
        response.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('Content-Type') ?? 'text/plain' });
        response.end(Buffer.from(await upstream.arrayBuffer()));
      } catch {
        response.writeHead(502).end();
      }
    }
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const rolloutUrl = `http://127.0.0.1:${server.address().port}/`;
  const context = await browser.newContext();
  try {
    const first = await context.newPage();
    await first.goto(rolloutUrl);
    await first.getByRole('heading', { name: 'Spending overview' }).waitFor();
    await first.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await first.getByLabel('Period').selectOption({ label: 'October 2026' });

    release = 'b';
    interrupt = true;
    const failedState = await first.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      const failure = new Promise(resolve => registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'redundant' || worker.state === 'installed') resolve(worker.state);
        });
      }, { once: true }));
      await registration.update();
      return failure;
    });
    assert.equal(failedState, 'redundant');
    await first.reload();
    assert.match(await first.title(), /^Release A/);

    interrupt = false;
    await first.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    const update = first.getByRole('button', { name: 'Reload to update' });
    await update.waitFor();
    const second = await context.newPage();
    await second.goto(rolloutUrl);
    assert.match(await second.title(), /^Release A/);
    await update.click();
    await first.waitForFunction(() => document.title.startsWith('Release B'));
    await first.getByText('Spending for 1–31 October 2026', { exact: true }).waitFor();
    assert.equal(await second.evaluate(() => fetch('/assets/release-a.js').then(res => res.text())), '/* release a */');

    await context.setOffline(true);
    await first.reload();
    assert.match(await first.title(), /^Release B/);
    await first.locator('.weekly-chart svg').waitFor();
    await context.setOffline(false);

    release = 'a';
    await first.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await update.click();
    await first.waitForFunction(() => document.title.startsWith('Release A'));
    await first.locator('.weekly-chart svg').waitFor();

    release = 'c';
    await first.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await update.click();
    await first.waitForFunction(() => document.title.startsWith('Release C'));
    assert.equal(await second.evaluate(() => fetch('/assets/release-a.js').then(res => res.text())), '/* release a */');
    assert.equal(await second.evaluate(() => fetch('/assets/release-b.js').then(res => res.status)), 404);
  } finally {
    await context.close();
    await new Promise(resolve => server.close(resolve));
  }
});
