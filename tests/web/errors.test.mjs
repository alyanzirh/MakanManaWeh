import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, describe, it } from 'node:test';
import { CORS, launchBrowser, openApp, places, respondWith, search } from './helpers.mjs';

// Longer than the app's own limits (12 s for location, 15 s for the search).
const WAIT_MS = 25000;

const SEARCH_FAILED = "that didn't work";
const NO_LOCATION = "can't find your location";
const TIMED_OUT = 'the restaurant search took too long. check your connection and try again.';

// These run in the page. Setting window.__fixed ends the simulated problem.
function locationNeverAnswers() {
  const original = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
  navigator.geolocation.getCurrentPosition = (...args) => {
    if (window.__fixed) original(...args);
  };
}
function locationFails() {
  const original = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
  navigator.geolocation.getCurrentPosition = (success, error, options) =>
    window.__fixed ? original(success, error, options) : error({ code: 2, message: 'raw browser error' });
}
// Allowed when the app opens, denied by the time it asks for a position. Setting
// window.__permission simulates the user changing it in the browser.
function permissionRevoked() {
  let calls = 0;
  navigator.permissions.query = async () => ({
    state: window.__permission ?? (calls++ === 0 ? 'granted' : 'denied'),
  });
}
function sendSearchesTo(url) {
  const original = window.fetch;
  window.fetch = (input, options) =>
    original(!window.__fixed && String(input).includes('places.googleapis.com') ? url : input, options);
}

describe('when something fails', { concurrency: true }, () => {
  let browser;
  let stallingServer;

  before(async () => {
    browser = await launchBrowser();
    // Sends its headers, then never finishes the body.
    stallingServer = createServer((request, response) => {
      response.writeHead(200, { ...CORS, 'content-type': 'application/json' });
      if (request.method === 'OPTIONS') response.end();
      else response.write('{"places":[');
    });
    await new Promise((resolve) => stallingServer.listen(0, resolve));
  });
  after(async () => {
    await browser?.close();
    stallingServer?.closeAllConnections();
    stallingServer?.close();
  });

  // Expects the given text, then checks "try again" repeats the same search and works.
  async function showsErrorThenRecovers({ fail, expected, ...options }) {
    let fixed = false;
    const searches = [];
    const page = await openApp(browser, {
      ...options,
      onSearch: (route) => {
        searches.push(route.request().postData());
        return fixed || !fail ? respondWith(places(6))(route) : fail(route);
      },
    });
    await search(page);
    for (const text of expected) await page.getByText(text).waitFor({ timeout: WAIT_MS });

    fixed = true;
    await page.evaluate(() => {
      window.__fixed = true;
    });
    await page.getByText('try again', { exact: true }).click();
    await page.getByText('found 6 places').waitFor({ timeout: 8000 });
    assert.equal(new Set(searches).size, 1, 'the retry should use the same filters');
  }

  it('says the search is unreachable', () =>
    showsErrorThenRecovers({
      fail: (route) => route.abort(),
      expected: [SEARCH_FAILED, "we can't reach the restaurant search. check your connection and try again."],
    }));

  it('says the search took too long when there is no answer', () =>
    showsErrorThenRecovers({ fail: () => {}, expected: [SEARCH_FAILED, TIMED_OUT] }));

  it('says the search took too long when the answer stalls midway', () =>
    showsErrorThenRecovers({
      init: sendSearchesTo,
      initArg: `http://localhost:${stallingServer.address().port}/`,
      expected: [SEARCH_FAILED, TIMED_OUT],
    }));

  it('says the search is busy', () =>
    showsErrorThenRecovers({
      fail: (route) => route.fulfill({ status: 429, headers: CORS, json: {} }),
      expected: [SEARCH_FAILED, 'the restaurant search is busy right now. try again in a bit.'],
    }));

  it('gives up on a location that never arrives', () =>
    showsErrorThenRecovers({ init: locationNeverAnswers, expected: [NO_LOCATION] }));

  it('reports a location failure', () =>
    showsErrorThenRecovers({ init: locationFails, expected: [NO_LOCATION] }));

  it('keeps the zero-results screen for a search that finds nothing', async () => {
    const page = await openApp(browser, { onSearch: respondWith([]) });
    await search(page);
    for (const text of ['no layers. just plate.', 'okay, go further', 'change my answers']) {
      await page.getByText(text).waitFor();
    }
  });

  it('looks further when nothing is found, up to the 10 km limit', async () => {
    const radiuses = [];
    const page = await openApp(browser, {
      onSearch: (route) => {
        radiuses.push(route.request().postDataJSON().locationRestriction.circle.radius);
        return respondWith([])(route);
      },
    });
    await search(page);
    await page.getByText('nothing within 5 km').waitFor();
    await page.getByText('okay, go further').click();
    await page.getByText('nothing within 8 km').waitFor();
    await page.getByText('okay, go further').click();
    await page.getByText("nothing within 10 km, and that's as far as we go.").waitFor();
    assert.equal(await page.getByText('okay, go further').count(), 0, 'there is no further to go');
    assert.deepEqual(radiuses, [5000, 8000, 10000]);
  });

  async function openWithLocationDenied() {
    const page = await openApp(browser, { onSearch: respondWith(places(6)), init: permissionRevoked });
    await search(page);
    await page.getByText("eh, can't see you.").waitFor();
    return page;
  }

  it('explains denied location in browser terms and can ask again', async () => {
    const page = await openWithLocationDenied();
    await page.getByText("open your browser's settings for this site").waitFor();
    assert.equal(await page.getByText('open settings').count(), 0, 'browsers have no settings page to open');

    // Still blocked: stays on this screen.
    await page.getByText('try again', { exact: true }).click();
    await page.getByText("eh, can't see you.").waitFor();

    // Unblocked, so the browser is allowed to ask again.
    await page.evaluate(() => {
      window.__permission = 'prompt';
    });
    await page.getByText('try again', { exact: true }).click();
    await page.getByText('found 6 places').waitFor({ timeout: 8000 });
  });

  it('notices when denied location is allowed', async () => {
    const page = await openWithLocationDenied();
    await page.evaluate(() => {
      window.__permission = 'granted';
    });
    await page.getByText('ha! there you are.').waitFor({ timeout: 8000 });
    await page.getByText("let's eat").click();
    await page.getByText('found 6 places').waitFor({ timeout: 8000 });
  });
});
