import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser, openApp, places, respondWith, search } from './helpers.mjs';

// Runs in the page before the app: a browser that hasn't asked about location
// yet, and says yes when it does. Counts how often the app asks.
function permissionNotAskedYet() {
  let state = 'prompt';
  window.__locationRequests = 0;
  const query = navigator.permissions.query.bind(navigator.permissions);
  navigator.permissions.query = async (descriptor) =>
    descriptor.name === 'geolocation' ? { state, addEventListener() {}, removeEventListener() {} } : query(descriptor);
  const getCurrentPosition = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
  navigator.geolocation.getCurrentPosition = (...args) => {
    window.__locationRequests++;
    state = 'granted';
    getCurrentPosition(...args);
  };
}

const locationRequests = (page) => page.evaluate(() => window.__locationRequests);

describe('asking for location', { concurrency: true }, () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser?.close());

  async function openOnPermission() {
    const page = await openApp(browser, { onSearch: respondWith(places(6)), init: permissionNotAskedYet });
    await page.getByText('maybe later').waitFor({ timeout: 30000 });
    assert.equal(await locationRequests(page), 0, 'nothing should ask before a choice is made');
    return page;
  }

  it('asks as soon as you continue', async () => {
    const page = await openOnPermission();
    await page.getByText('continue', { exact: true }).click();
    await page.getByText('find my food').waitFor();
    assert.ok((await locationRequests(page)) > 0);
    await search(page);
    await page.getByText('found 6 places').waitFor({ timeout: 8000 });
  });

  it('waits until you search if you choose maybe later', async () => {
    const page = await openOnPermission();
    await page.getByText('maybe later').click();
    await page.getByText('find my food').waitFor();
    assert.equal(await locationRequests(page), 0, 'looking at Setup should not ask');
    await search(page);
    await page.getByText('found 6 places').waitFor({ timeout: 8000 });
    assert.ok((await locationRequests(page)) > 0);
  });
});
