import type { Page } from '@playwright/test';
import {
  closePreview,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  partProgress,
  startAt,
  test,
} from './fixtures';

async function openEligibility(page: Page) {
  await startAt(page, 3);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Civil service eligibility' }),
  ).toBeVisible();
}

test('fill out Section IV, keep it after reload, and see it in the preview', async ({ page }) => {
  await openEligibility(page);
  await page.getByRole('button', { name: 'Add an eligibility' }).click();
  await expect(page.getByLabel('Eligibility', { exact: true })).toBeFocused();
  await page.keyboard.type('RA 1080 (Board/Bar)');
  await page.getByLabel('Rating').fill('85.50');
  await page.getByLabel('Date of examination or conferment').pressSequentially('15082015');
  await page.getByLabel('Place of examination or conferment').fill('Manila');
  await page.getByLabel('License number').fill('0123456');
  await page.getByLabel('License valid until').pressSequentially('01082027');

  await page.getByRole('button', { name: 'Add an eligibility' }).click();
  await page.keyboard.type('Career Service Professional');
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);

  await page.reload();
  await expect(page.getByLabel('Eligibility', { exact: true })).toHaveCount(2);
  await expect(page.getByLabel('Eligibility', { exact: true }).first()).toHaveValue(
    'RA 1080 (Board/Bar)',
  );
  await expect(page.getByLabel('License valid until').first()).toHaveValue('01/08/2027');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await openPreview(page);
  await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 2 of 4/);
  await expect(preview.locator('[data-value="A5:E5"]')).toHaveText('RA 1080 (Board/Bar)');
  await expect(preview.locator('[data-value="G5:H5"]')).toHaveText('15/08/2015');
  await expect(preview.locator('[data-value="M5"]')).toHaveText('01/08/2027');
  await expect(preview.locator('[data-value="A6:E6"]')).toHaveText('Career Service Professional');
  await expect(preview.locator('[data-value="L6"]')).toHaveText('N/A');
  await closePreview(page);
});

test('not applicable hides the list, prints N/A and completes the section', async ({ page }) => {
  await openEligibility(page);
  await page.getByLabel('Not applicable: I have no civil service eligibility').check();
  await expect(page.getByRole('button', { name: 'Add an eligibility' })).toHaveCount(0);
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);
  // Education 0%, eligibility 100% → Education & eligibility 50%.
  expect(await partProgress(page, 'Education & eligibility', 2)).toBe('50');

  await page.reload();
  await expect(
    page.getByLabel('Not applicable: I have no civil service eligibility'),
  ).toBeChecked();
  const preview = await openPreview(page);
  await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview.locator('[data-value="A5:E5"]')).toHaveText('N/A');
  await expect(preview.locator('[data-value="M5"]')).toHaveText('N/A');
  await expectAccessible(page);
});
