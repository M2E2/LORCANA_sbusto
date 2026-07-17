// Headless-browser smoke test for the run skill. Drives the real app
// against the live Lorcast API: open a pack end-to-end, add it to the
// collection, and check the collection view reflects it. Screenshots
// go to scripts/.smoke-screenshots/ (gitignored).
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCREENSHOT_DIR = path.join(__dirname, '.smoke-screenshots');
const BASE_URL = process.env.SMOKE_URL ?? 'http://localhost:5173';

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
});
page.on('requestfailed', (req) => {
  errors.push(`requestfailed: ${req.url()} - ${req.failure()?.errorText}`);
});

async function shot(name) {
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${name}.png`), fullPage: true });
  console.log(`screenshot: ${name}`);
}

try {
  console.log(`nav to ${BASE_URL} ...`);
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

  console.log('waiting for market to load sets...');
  await page.waitForSelector('.pack-card', { timeout: 20000 });
  await shot('01-market');

  const firstBuyBtn = page.locator('.buy-btn').first();
  const setName = await page.locator('.pack-card').first().locator('.pack-name').innerText();
  console.log(`opening pack for set: ${setName}`);
  await firstBuyBtn.click();

  await page.waitForSelector('.opening-overlay', { timeout: 20000 });
  await page.waitForSelector('.reveal-stage img', { timeout: 20000 });
  await shot('02-pack-opening-card1');

  for (let i = 0; i < 12; i++) {
    const revealBtn = page.locator('.reveal-stage');
    if ((await revealBtn.count()) === 0) break;
    await revealBtn.click();
    await page.waitForTimeout(150);
  }
  await page.waitForSelector('.pack-summary', { timeout: 10000 });
  await shot('03-pack-summary');

  await page.locator('.pack-summary .buy-btn').click();
  await page.waitForTimeout(300);

  await page.locator('.nav-btn:has-text("Collezione")').click();
  await page.waitForSelector('.collection-grid', { timeout: 20000 });
  await shot('04-collection');

  const ownedCount = await page.locator('.coll-card:not(.missing)').count();
  console.log(`owned (non-missing) cards visible in collection grid: ${ownedCount}`);
  if (ownedCount < 12) {
    throw new Error(`expected >=12 owned cards visible, got ${ownedCount}`);
  }

  if (errors.length) {
    console.error('errors captured:', JSON.stringify(errors, null, 2));
    process.exitCode = 1;
  } else {
    console.log('OK: no console/page/request errors');
  }
} catch (e) {
  console.error('SMOKE TEST FAILED:', e);
  await shot('99-failure');
  if (errors.length) console.log('errors captured at failure:', JSON.stringify(errors, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
