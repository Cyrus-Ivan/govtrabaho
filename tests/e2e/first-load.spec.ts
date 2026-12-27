import { gzipSync } from 'node:zlib';
import { expect, startBlankPds, test } from './fixtures';

test('a first visit downloads only what the page needs', async ({ page }) => {
  const scripts: Array<Promise<{ url: string; size: number }>> = [];
  // A file still arriving when the test ends has no body; the entry files are checked below.
  page.on('response', (r) => {
    if (/\/assets\/.*\.(js|css)$/.test(r.url()))
      scripts.push(
        r.body().then(
          (b) => ({ url: r.url(), size: gzipSync(b).length }),
          () => ({ url: r.url(), size: NaN }),
        ),
      );
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // The entry files, before anything loaded on demand.
  const entry = await page.evaluate(() =>
    [...document.querySelectorAll('head > script[src], head > link[rel=stylesheet]')].map(
      (e) => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href,
    ),
  );
  const loaded = await Promise.all(scripts);
  const first = loaded.filter((f) => entry.includes(f.url));
  expect(first.length).toBeGreaterThanOrEqual(2);
  expect(first.reduce((sum, f) => sum + f.size, 0)).toBeLessThan(150_000);
  expect(loaded.filter((f) => /\/(profiles|fil)-/.test(f.url))).toEqual([]);
});

test('a returning visitor can continue from the landing page', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');
  await page.goto('/');
  await page.getByRole('link', { name: /^Continue: Dela Cruz/ }).click();
  await expect(page.getByLabel('Surname')).toHaveValue('Dela Cruz');
});
