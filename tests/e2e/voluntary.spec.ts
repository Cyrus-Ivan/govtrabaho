import type { Page } from '@playwright/test';
import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  startAt,
  test,
} from './fixtures';

async function openVoluntary(page: Page) {
  await startAt(page, 5);
  await expect(page.getByRole('heading', { level: 1, name: 'Voluntary work' })).toBeVisible();
}

async function addEntry(
  page: Page,
  e: { organization: string; from: string; to: string; hours: string; position: string },
) {
  await page.getByRole('button', { name: /^Add (an|another) organization$/ }).click();
  const card = page.getByRole('listitem').last();
  await card.getByLabel('Name and address of organization').fill(e.organization);
  await card.getByLabel('From', { exact: true }).pressSequentially(e.from);
  await card.getByLabel('To', { exact: true }).pressSequentially(e.to);
  await card.getByLabel('Number of hours').fill(e.hours);
  await card.getByLabel('Position / nature of work').fill(e.position);
}

/** Pages forward in the preview to page 3 (sheet C3). */
async function previewPage3(page: Page) {
  const preview = await openPreview(page);
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 3 of 4/);
  return preview;
}

test('fill out Section VI, keep it after reload, and see it in the preview', async ({ page }) => {
  await openVoluntary(page);
  await addEntry(page, {
    organization: 'Philippine Red Cross, Bonifacio Drive, Manila',
    from: '07032020',
    to: '08032020',
    hours: '12.5',
    position: 'Relief volunteer',
  });
  await addEntry(page, {
    organization: 'Gawad Kalinga, Quezon City',
    from: '01062021',
    to: '30062021',
    hours: '40',
    position: 'House builder',
  });
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);

  await page.reload();
  await expect(page.getByLabel('Name and address of organization')).toHaveCount(2);
  await expect(page.getByLabel('Number of hours').first()).toHaveValue('12.5');
  await expect(page.getByLabel('From', { exact: true }).nth(1)).toHaveValue('01/06/2021');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A6:D6"]')).toHaveText(
    'Philippine Red Cross, Bonifacio Drive, Manila',
  );
  await expect(preview.locator('[data-value="E6"]')).toHaveText('07/03/2020');
  await expect(preview.locator('[data-value="G7"]')).toHaveText('40');
  await expect(preview.locator('[data-value="H7:K7"]')).toHaveText('House builder');
});

test('not applicable prints N/A and warns about abbreviations', async ({ page }) => {
  await openVoluntary(page);
  await addEntry(page, {
    organization: 'DSWD',
    from: '07032020',
    to: '01012020',
    hours: '8',
    position: 'Volunteer',
  });
  await page.getByLabel('Number of hours').click();
  await expect(page.getByText(/Department of Social Welfare and Development/)).toBeVisible();
  await expect(page.getByText('This date is before the start date.')).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel(/I have no voluntary work to list/).check();
  await expect(page.getByLabel('Name and address of organization')).toHaveCount(0);
  const preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A6:D6"]')).toHaveText('N/A');
});
