import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { launchBrowser, openApp, places, respondWith, search } from './helpers.mjs';

const SPINS = 4; // the winner is random, so look at more than one
const SAMPLES_PER_SPIN = 12;
const CENTER_ROW = 2;

// Runs in the page: the restaurants inside the reel's visible area, with the
// row (0 to 4) each one is in. The reel is the clipped box 5 rows of 52 high.
function readReel() {
  const ROW_HEIGHT = 52;
  const reel = [...document.querySelectorAll('div')].find(
    (el) => getComputedStyle(el).overflowY === 'hidden' && Math.round(el.getBoundingClientRect().height) === ROW_HEIGHT * 5
  );
  if (!reel) return [];
  const { top } = reel.getBoundingClientRect();
  return [...reel.querySelectorAll('div')]
    .filter((el) => el.children.length === 0 && /^Place \d+$/.test(el.textContent))
    .map((el) => {
      const box = el.getBoundingClientRect();
      return { name: el.textContent, row: Math.floor((box.top + box.height / 2 - top) / ROW_HEIGHT) };
    })
    .filter(({ row }) => row >= 0 && row < 5);
}

function assertNoRepeats(rows, when) {
  assert.ok(rows.length > 0, `no restaurants visible ${when}`);
  assert.equal(new Set(rows.map((r) => r.name)).size, rows.length, `repeated ${when}: ${JSON.stringify(rows)}`);
}

describe('the reel never shows a restaurant twice', { concurrency: true }, () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser?.close());

  for (const count of [1, 2, 3, 4, 5]) {
    it(`with ${count} found`, async () => {
      const page = await openApp(browser, { onSearch: respondWith(places(count)) });
      await search(page);
      await page.getByText('spin it!').click();

      for (let spin = 0; spin < SPINS; spin++) {
        await page.getByText('settling on your restaurant').waitFor();
        await page.waitForTimeout(400); // let the screen fade in
        for (let i = 0; i < SAMPLES_PER_SPIN; i++) {
          assertNoRepeats(await page.evaluate(readReel), 'while spinning');
          await page.waitForTimeout(110);
        }

        await page.getByText("here's where you're eating!").waitFor({ timeout: 8000 });
        const result = await page.evaluate(readReel);
        assertNoRepeats(result, 'on the result');
        assert.equal(result.length, count, 'every restaurant should have a row');
        assert.ok(result.some(({ row }) => row === CENTER_ROW), 'the winner should be in the center row');
        if (spin < SPINS - 1) await page.getByText('spin again').click();
      }
    });
  }
});
