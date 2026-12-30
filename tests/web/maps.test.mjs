import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { launchBrowser, openApp, place, respondWith, search } from './helpers.mjs';

// Runs in the page: records links instead of opening them.
function recordOpenedLinks() {
  window.__opened = [];
  window.open = (url) => {
    window.__opened.push(String(url));
    return null;
  };
}

describe('open in maps links to the exact branch', { concurrency: true }, () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser?.close());

  const cases = [
    { name: "McDonald's", id: 'ChIJN1t_tDeuEmsRUsoyG83frY4' },
    { name: 'Café & Roti #1 / 50% + more?', id: 'ChIJ-test_ID=&x+1' },
    { name: '海底捞火锅', id: 'ChIJzz_-9' },
  ];
  for (const { name, id } of cases) {
    it(name, async () => {
      const page = await openApp(browser, {
        onSearch: respondWith([place(1, { id, displayName: { text: name } })]),
        init: recordOpenedLinks,
      });
      await search(page);
      await page.getByText('spin it!').click();
      await page.getByText('jom, open maps').click({ timeout: 10000 });

      const opened = await page.evaluate(() => window.__opened);
      assert.equal(opened.length, 1);
      const url = new URL(opened[0]);
      assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/search/');
      assert.deepEqual(Object.fromEntries(url.searchParams), { api: '1', query: name, query_place_id: id });
      assert.equal(url.hash, '');
    });
  }
});
