import { expect, test } from './fixtures';

test('leaving a page that is still loading goes where the visitor chose', async ({ page }) => {
  for (const wait of [0, 25, 50, 100, 150, 200]) {
    await page.goto('/pds', { waitUntil: 'commit' });
    await page.waitForTimeout(wait);
    await page.goto('/help');
    await expect(page).toHaveURL(/\/help$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
    // Each round as a new visit: recovery reloads only once in a while.
    await page.evaluate(() => sessionStorage.clear());
  }
});
