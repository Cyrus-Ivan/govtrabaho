import { expect, previewDialog, startBlankPds, test } from './fixtures';

/** After a release, the files an open page has not loaded yet are gone. */
test('a page opened before a release reloads itself and keeps what was typed', async ({ page }) => {
  await startBlankPds(page);
  let missing = true;
  await page.route('**/assets/PreviewModal-*.js', (route) =>
    missing ? route.fulfill({ status: 404, body: '' }) : route.continue(),
  );
  await page.getByLabel('Surname').fill('Santos');
  const reloaded = page.waitForEvent('load');
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  await reloaded;
  await expect(page.getByLabel('Surname')).toHaveValue('Santos');

  // Still missing after the reload: a page that explains, not a crash or a reload loop.
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'This page could not be shown' })).toBeVisible();

  missing = false;
  await page.getByRole('button', { name: 'Reload the page' }).click();
  await expect(page.getByLabel('Surname')).toHaveValue('Santos');
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  await expect(previewDialog(page)).toBeVisible();
});
