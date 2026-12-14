import type { Locator, Page } from '@playwright/test';
import { expect, expectAccessible, expectNoHorizontalScroll, test } from './fixtures';

const width = (page: Page) => page.viewportSize()?.width ?? 0;

/**
 * Opens the preview the way each screen size shows it (plan §6.3): a tab on phones, a slide-over
 * from 640 to 1279 px, and a side panel from 1280 px. Returns the preview's page element.
 */
async function openPreview(page: Page): Promise<Locator> {
  if (width(page) < 640) {
    await page.getByRole('tab', { name: 'Preview' }).click();
  } else if (width(page) < 1280) {
    await page.getByRole('button', { name: 'Preview' }).click();
  }
  const preview = page.getByTestId('preview-page').filter({ visible: true });
  await expect(preview).toBeVisible();
  return preview;
}

async function closePreview(page: Page) {
  if (width(page) < 640) await page.getByRole('tab', { name: 'Form' }).click();
  else if (width(page) < 1280) await page.keyboard.press('Escape');
}

test('the preview shows the official form with the answers filled in', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('Date of birth').pressSequentially('07031990');
  await page.getByRole('radio', { name: 'Female' }).check();

  const preview = await openPreview(page);
  await expect(preview).toHaveAccessibleName(/Page 1 of 4 of CS Form No\. 212, Revised 2026/);
  await expect(preview).toContainText('PERSONAL DATA SHEET');
  await expect(preview.locator('[data-value="D10:N10"]')).toHaveText('Dela Cruz');
  await expect(preview.locator('[data-value="D13:F14"]')).toHaveText('07/03/1990');
  await expect(preview.locator('[data-checked="Female"]')).toHaveCount(1);
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 2 of 4/);
  await expect(preview).toContainText('CIVIL SERVICE ELIGIBILITY');
});

test('the preview follows the form version and new answers', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByLabel('Date of birth').pressSequentially('07031990');

  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2017/ }).click();
  let preview = await openPreview(page);
  await expect(preview).toHaveAccessibleName(/Revised 2017/);
  await expect(preview.locator('[data-value="D13:F14"]')).toHaveText('03/07/1990');
  await closePreview(page);

  await page.getByLabel('Surname').fill('Santos');
  preview = await openPreview(page);
  await expect(preview.locator('[data-value="D10:N10"]')).toHaveText('Santos');
});
