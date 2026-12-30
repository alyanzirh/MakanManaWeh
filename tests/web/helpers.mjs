import { chromium } from 'playwright-core';

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:8081';
// Uses a browser that is already installed, so nothing extra is downloaded.
const CHANNEL = process.env.TEST_BROWSER ?? (process.platform === 'win32' ? 'msedge' : 'chrome');

export const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

export const launchBrowser = () => chromium.launch({ channel: CHANNEL });

export function place(number, overrides = {}) {
  return {
    id: `place-${number}`,
    displayName: { text: `Place ${number}` },
    location: { latitude: 3.14 + number / 1000, longitude: 101.7 },
    businessStatus: 'OPERATIONAL',
    primaryTypeDisplayName: { text: 'Cafe' },
    ...overrides,
  };
}

export const places = (count) => Array.from({ length: count }, (_, i) => place(i + 1));

export const respondWith = (list) => (route) => route.fulfill({ status: 200, headers: CORS, json: { places: list } });

// Opens the app with location allowed and every Places request answered by
// onSearch, so a test never reaches Google. init runs in the page before the app.
export async function openApp(browser, { onSearch, init, initArg }) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 780 },
    geolocation: { latitude: 3.14, longitude: 101.7 },
    permissions: ['geolocation'],
  });
  const page = await context.newPage();
  if (init) await page.addInitScript(init, initArg);
  await page.route('**/places.googleapis.com/**', (route) =>
    route.request().method() === 'OPTIONS' ? route.fulfill({ status: 204, headers: CORS }) : onSearch(route)
  );
  await page.goto(BASE_URL, { timeout: 60000 });
  return page;
}

export async function search(page) {
  await page.getByText('find restaurants').click({ timeout: 30000 });
}
