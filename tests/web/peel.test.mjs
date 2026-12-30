import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { launchBrowser, openApp, places, respondWith, search } from './helpers.mjs';

const RESULT = 'peel again lah'; // a button only the result screen has

// Runs in the page before the app: keeps a record of links instead of opening them.
function recordOpenedLinks() {
  window.__opened = [];
  window.open = (url) => {
    window.__opened.push(String(url));
    return null;
  };
}

// Runs in the page: notes every change to the stack until the result shows, so
// no layer can come and go between two looks. Peeled layers are aria-hidden.
function watchPeeling(resultText) {
  return new Promise((resolve) => {
    const seen = [];
    const look = () => {
      const texts = [...document.querySelectorAll('div')].filter((el) => el.children.length === 0);
      const heading = texts.map((el) => el.textContent).find((t) => /^(\d+ layers left|this one\.)$/.test(t));
      if (heading) {
        const names = texts
          .filter((el) => /^Place \d+$/.test(el.textContent) && !el.closest('[aria-hidden="true"]'))
          .map((el) => el.textContent);
        const last = seen.at(-1);
        if (!last || last.heading !== heading || last.names.join() !== names.join()) seen.push({ heading, names });
      }
      if (texts.some((el) => el.textContent === resultText)) resolve(seen);
      else requestAnimationFrame(look);
    };
    look();
  });
}

// The Maps link names the winner, however the result screen happens to look.
async function readWinner(page) {
  await page.getByText('jom, open maps').click();
  return page.evaluate(() => new URL(window.__opened.at(-1)).searchParams.get('query'));
}

async function openReady(browser, count) {
  const page = await openApp(browser, { onSearch: respondWith(places(count)), init: recordOpenedLinks });
  await search(page);
  await page.getByText(count > 1 ? 'start peeling' : 'show me').waitFor();
  return page;
}

function assertPeeledDownTo(winner, seen, count) {
  assert.equal(seen[0].names.length, count, 'every restaurant should start in the stack');
  for (const [i, { heading, names }] of seen.entries()) {
    assert.equal(new Set(names).size, names.length, `repeated: ${names}`);
    assert.equal(heading, names.length > 1 ? `${names.length} layers left` : 'this one.');
    if (i > 0) assert.ok(names.every((name) => seen[i - 1].names.includes(name)), 'a peeled layer came back');
  }
  assert.deepEqual(seen.at(-1).names, [winner], 'the last layer should be the winner');
}

describe('peeling', { concurrency: true }, () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser?.close());

  for (const count of [2, 3, 10]) {
    it(`leaves only the winner out of ${count}, every time`, async () => {
      const page = await openReady(browser, count);
      for (const button of ['start peeling', 'peel again lah']) {
        await page.getByText(button).click();
        const seen = await page.evaluate(watchPeeling, RESULT);
        const winner = await readWinner(page);
        assertPeeledDownTo(winner, seen, count);

        const shown = await page.getByText(/^Place \d+$/).allTextContents();
        assert.ok(shown.includes(winner), 'the result should name the winner');
        assert.equal(new Set(shown).size, shown.length, `repeated on the result: ${shown}`);
        assert.equal(shown.length, Math.min(count, 5), 'the result should show up to two others on each side');
      }
    });
  }

  it('uses as many layers as chosen out of everything in range', async () => {
    let request;
    const page = await openApp(browser, {
      onSearch: (route) => {
        request = route.request().postDataJSON();
        return respondWith(places(20))(route);
      },
    });
    await search(page);
    await page.getByText('found 20 places').waitFor();
    await page.getByText('start peeling').click();
    await page.getByText('10 layers left').waitFor(); // "some", the default
    // Ranked by distance, a bigger radius would return the same closest places.
    assert.equal(request.rankPreference, 'POPULARITY');
    assert.equal(request.maxResultCount, 20);
  });

  it('can be skipped', async () => {
    const page = await openReady(browser, 10);
    await page.getByText('start peeling').click();
    await page.getByText('just tell me').click();
    await page.getByText(RESULT).waitFor({ timeout: 1500 }); // a full peel takes over 4 seconds
    assert.match(await readWinner(page), /^Place \d+$/);
  });

  it('goes straight to the result with one restaurant', async () => {
    const page = await openReady(browser, 1);
    await page.getByText('show me').click();
    await page.getByText(RESULT).waitFor({ timeout: 1500 });
    assert.equal(await readWinner(page), 'Place 1');
  });

  it('goes straight to the result when motion is reduced', async () => {
    const page = await openReady(browser, 10);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByText('start peeling').click();
    await page.getByText(RESULT).waitFor({ timeout: 1500 });
    assert.match(await readWinner(page), /^Place \d+$/);
  });
});
