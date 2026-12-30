import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { launchBrowser, openApp, places, respondWith } from './helpers.mjs';

const NAME = 'Nak Makan Mana';

// The size of a PNG, read from its header. A missing file fails here too, because
// the server answers unknown addresses with the app's page instead of an error.
async function pngSize(page, path) {
  const response = await page.request.get(new URL(path, page.url()).href);
  assert.match(response.headers()['content-type'] ?? '', /image\/png/, `${path} should be a PNG`);
  const file = await response.body();
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`;
}

describe('adding the web app to a Home Screen', { concurrency: true }, () => {
  let browser;
  let page;
  before(async () => {
    browser = await launchBrowser();
    page = await openApp(browser, { onSearch: respondWith(places(6)) });
  });
  after(() => browser?.close());

  const meta = (name) => page.locator(`meta[name="${name}"]`).getAttribute('content');

  it('gives iPhone the name, icon and full-screen mode', async () => {
    assert.equal(await page.title(), NAME);
    assert.equal(await meta('apple-mobile-web-app-title'), NAME);
    assert.equal(await meta('apple-mobile-web-app-capable'), 'yes');
    assert.match(await meta('viewport'), /viewport-fit=cover/);
    const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
    assert.equal(await pngSize(page, icon), '180x180');
  });

  it('has a manifest whose icons exist at the stated sizes', async () => {
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    const manifest = await (await page.request.get(new URL(href, page.url()).href)).json();
    assert.equal(manifest.name, NAME);
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.length > 0);
    for (const icon of manifest.icons) assert.equal(await pngSize(page, icon.src), icon.sizes);
  });
});
