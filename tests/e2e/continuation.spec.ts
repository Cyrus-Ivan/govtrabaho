import { expect, expectAccessible, openPreview, previewPage, startAt, test } from './fixtures';

test('entries past a page’s rows are printed on a continuation sheet', async ({ page }) => {
  await startAt(page, 5); // Voluntary work
  await expect(page.getByRole('heading', { level: 1, name: 'Voluntary work' })).toBeVisible();
  for (let i = 1; i <= 8; i++) {
    await page.getByRole('button', { name: /^Add (an|another) organization$/ }).click();
    await page
      .getByLabel('Name and address of organization')
      .last()
      .fill(`Organization number ${i}`);
  }
  const third = await openPreview(page, 3);
  await expect(third).toHaveAccessibleName(/Page 3 of 5/);
  await expect(third.locator('[data-value="A12:D12"]')).toHaveText('Organization number 7');

  const sheet = previewPage(page, 5);
  await expect(sheet).toContainText('CONTINUATION SHEET C9');
  await expect(sheet).toContainText('VOLUNTARY WORK');
  await expect(sheet.locator('[data-value="A6:D6"]')).toHaveText('Organization number 8');
  await expectAccessible(page);
});
