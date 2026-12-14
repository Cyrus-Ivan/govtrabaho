import type { Page } from '@playwright/test';
import {
  closePreview,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  startAt,
  test,
} from './fixtures';

async function openWork(page: Page) {
  await startAt(page, 4);
  await expect(page.getByRole('heading', { level: 1, name: 'Work experience' })).toBeVisible();
}

async function nextPreviewPage(page: Page, preview: ReturnType<Page['locator']>) {
  await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 2 of 4/);
}

test('fill out Section V, keep it after reload, and see it in the preview', async ({ page }) => {
  await openWork(page);

  // An older private job first, then the current one; sorting puts the current job on top.
  await page.getByRole('button', { name: 'Add a job' }).click();
  await expect(page.getByLabel('From')).toBeFocused();
  await page.keyboard.type('03062019');
  let card = page.getByRole('listitem').last();
  await card.getByLabel('To', { exact: true }).pressSequentially('31012023');
  await card.getByLabel('Position title').fill('Sales Associate');
  await card.getByLabel('Department, agency, office or company').fill('SM Supermalls');
  await card.getByLabel('Monthly salary').fill('15000');
  await card.getByLabel('Status of appointment').fill('Contractual');
  await card.getByRole('radio', { name: 'No' }).check();

  await page.getByRole('button', { name: 'Add a job' }).click();
  card = page.getByRole('listitem').last();
  await card.getByLabel('From').pressSequentially('01022023');
  await card.getByLabel(/Currently working here/).check();
  await expect(card.getByLabel('To', { exact: true })).toHaveCount(0);
  await card.getByLabel('Position title').fill('Administrative Officer II');
  await card.getByLabel('Department, agency, office or company').fill('Department of Education');
  await card.getByLabel('Monthly salary').fill('21,877');
  await card.getByLabel('Salary/job/pay grade and step').fill('11-1');
  await card.getByLabel('Status of appointment').fill('Permanent');
  await card.getByRole('radio', { name: 'Yes' }).check();

  await page.getByRole('button', { name: 'Sort by date (newest first)' }).click();
  await expect(page.getByLabel('Position title').first()).toHaveValue('Administrative Officer II');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await page.reload();
  await expect(page.getByLabel('Position title')).toHaveCount(2);
  await expect(page.getByLabel('Monthly salary').first()).toHaveValue('21,877.00');
  await expect(page.getByLabel(/Currently working here/).first()).toBeChecked();
  await expect(page.getByLabel('From').last()).toHaveValue('03/06/2019');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await openPreview(page);
  await nextPreviewPage(page, preview);
  await expect(preview.locator('[data-value="A18:B18"]')).toHaveText('01/02/2023');
  await expect(preview.locator('[data-value="C18"]')).toHaveText('PRESENT');
  await expect(preview.locator('[data-value="D18:F18"]')).toHaveText('Administrative Officer II');
  await expect(preview.locator('[data-value="J18"]')).toHaveText('21,877.00');
  await expect(preview.locator('[data-value="K18"]')).toHaveText('11-1');
  await expect(preview.locator('[data-value="M18"]')).toHaveText('Y');
  await expect(preview.locator('[data-value="C19"]')).toHaveText('31/01/2023');
  await expect(preview.locator('[data-value="K19"]')).toHaveText('N/A');
  await expect(preview.locator('[data-value="M19"]')).toHaveText('N');
  await closePreview(page);
});

test('the 2025 form hides the salary fields and prints status and service in J and K', async ({
  page,
}) => {
  await openWork(page);
  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2025/ }).click();
  await expect(page.getByText(/2025 form has no monthly salary/)).toBeVisible();

  await page.getByRole('button', { name: 'Add a job' }).click();
  await expect(page.getByLabel('Monthly salary')).toHaveCount(0);
  await expect(page.getByLabel('Salary/job/pay grade and step')).toHaveCount(0);
  await page.getByLabel('From').pressSequentially('01022023');
  await page.getByLabel(/Currently working here/).check();
  await page.getByLabel('Position title').fill('Administrative Officer II');
  await page.getByLabel('Department, agency, office or company').fill('Department of Education');
  await page.getByLabel('Status of appointment').fill('Permanent');
  await page.getByRole('radio', { name: 'Yes' }).check();
  await expectAccessible(page);

  const preview = await openPreview(page);
  await nextPreviewPage(page, preview);
  await expect(preview).toHaveAccessibleName(/Revised 2025/);
  await expect(preview.locator('[data-value="J18"]')).toHaveText('Permanent');
  await expect(preview.locator('[data-value="K18"]')).toHaveText('Y');
});

test('not applicable hides the list and prints N/A', async ({ page }) => {
  await openWork(page);
  await page.getByLabel('Not applicable: I have no work experience').check();
  await expect(page.getByRole('button', { name: 'Add a job' })).toHaveCount(0);
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  await page.reload();
  await expect(page.getByLabel('Not applicable: I have no work experience')).toBeChecked();
  const preview = await openPreview(page);
  await nextPreviewPage(page, preview);
  await expect(preview.locator('[data-value="D18:F18"]')).toHaveText('N/A');
  await expectAccessible(page);
});
