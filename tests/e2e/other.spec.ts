import type { Page } from '@playwright/test';
import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  startAt,
  test,
} from './fixtures';

async function openOther(page: Page) {
  await startAt(page, 7);
  await expect(page.getByRole('heading', { level: 1, name: 'Other information' })).toBeVisible();
}

/** An item's text field (the card's buttons carry the same name in their labels). */
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });

/** Pages forward in the preview to page 3 (sheet C3). */
async function previewPage3(page: Page) {
  const preview = await openPreview(page);
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 3 of 4/);
  return preview;
}

test('fill out Section VIII, keep it after reload, and see it in the preview', async ({ page }) => {
  await openOther(page);
  await page.getByRole('button', { name: 'Add a skill or hobby' }).click();
  await expect(field(page, 'Skill or hobby 1')).toBeFocused();
  await page.keyboard.type('Public speaking');
  await page.getByRole('button', { name: 'Add a skill or hobby' }).click();
  await field(page, 'Skill or hobby 2').fill('Playing the guitar');
  await page.getByRole('button', { name: 'Move Skill or hobby 2 up' }).click();
  await expect(field(page, 'Skill or hobby 1')).toHaveValue('Playing the guitar');

  await page.getByRole('button', { name: 'Add a recognition' }).click();
  await field(page, 'Recognition 1').fill(
    'Outstanding Barangay Health Worker, Department of Health, 2022',
  );
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);

  await page.reload();
  await expect(field(page, 'Skill or hobby 1')).toHaveValue('Playing the guitar');
  await expect(field(page, 'Skill or hobby 2')).toHaveValue('Public speaking');
  await expect(field(page, 'Recognition 1')).toHaveValue(/Outstanding Barangay/);
  await expect(page.getByText('No memberships added.')).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A42:B42"]')).toHaveText('Playing the guitar');
  await expect(preview.locator('[data-value="A43:B43"]')).toHaveText('Public speaking');
  await expect(preview.locator('[data-value="C42:H42"]')).toHaveText(/Outstanding Barangay/);
  await expect(preview.locator('[data-value="I42:K42"]')).toHaveText('N/A');
});

test('abbreviated memberships are flagged and items can be removed', async ({ page }) => {
  await openOther(page);
  await page.getByRole('button', { name: 'Add a membership' }).click();
  await page.keyboard.type('GSIS');
  await page.keyboard.press('Tab');
  await expect(page.getByText(/GSIS → Government Service Insurance System/)).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Remove Membership 1' }).click();
  await expect(page.getByText('No memberships added.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add a membership' })).toBeFocused();
});
