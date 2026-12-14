import type { Page } from '@playwright/test';
import { expect, expectAccessible, expectNoHorizontalScroll, test } from './fixtures';

const isNarrow = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

async function aboutYouProgress(page: Page): Promise<string | null> {
  if (isNarrow(page)) await page.getByRole('button', { name: /Part 1 of 5/ }).click();
  const nav = isNarrow(page)
    ? page.getByRole('dialog', { name: 'Sections' })
    : page.getByRole('navigation', { name: 'Sections' });
  const value = await nav
    .getByRole('progressbar', { name: /About you/ })
    .getAttribute('aria-valuenow');
  if (isNarrow(page)) await page.keyboard.press('Escape');
  return value;
}

/** Fills every item the form needs in Section I (PDS 2026). */
async function fillSection(page: Page) {
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juan');
  await page.getByLabel('Middle name').fill('Santos');
  await page.getByLabel('Date of birth').pressSequentially('07031990');
  await page.getByLabel('Place of birth').fill('Quezon City, Metro Manila');
  await page.getByRole('radio', { name: 'Male', exact: true }).check();
  await page.getByRole('radio', { name: 'Single' }).check();
  await page.getByRole('textbox', { name: 'Height' }).fill('1.65');
  await page.getByRole('textbox', { name: 'Weight' }).fill('58');
  await page.getByRole('combobox', { name: 'Blood type' }).selectOption('O+');
  await page.getByLabel('PhilSys Number (PSN)').fill('1234-5678-9012-3456');
  await page.getByRole('radio', { name: 'Filipino' }).check();
  const barangays = page.getByLabel('Barangay');
  await barangays.first().fill('Bagong Pag-asa');
  await page.getByLabel('City/Municipality').first().fill('Quezon City');
  await page.getByLabel('Province').first().fill('Metro Manila');
  await page.getByLabel('ZIP code').first().fill('1105');
  await page.getByLabel('Same as my residential address').check();
  await page.getByLabel('Mobile no.').fill('09171234567');
}

test('fill out all of Section I, keep it after reload, and complete its progress', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await expect(page).toHaveURL(/\/pds\/personal$/);

  await fillSection(page);
  await expect(page.getByLabel('Date of birth')).toHaveValue('07/03/1990');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  // Personal information is complete (100%); About you averages it with Family (0%).
  expect(await aboutYouProgress(page)).toBe('50');

  await page.reload();
  await expect(page.getByLabel('Date of birth')).toHaveValue('07/03/1990');
  await expect(page.getByRole('radio', { name: 'Male', exact: true })).toBeChecked();
  await expect(page.getByRole('combobox', { name: 'Blood type' })).toHaveValue('O+');
  await expect(page.getByLabel('Barangay')).toHaveCount(1);
  await expect(page.getByLabel('Mobile no.')).toHaveValue('09171234567');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('dual citizenship and problems in the answers are explained', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();

  await page.getByRole('radio', { name: 'Dual citizenship' }).check();
  await page.getByRole('radio', { name: 'By birth' }).check();
  await page.getByLabel(/^Country/).selectOption('Japan');

  await page.getByLabel('Mobile no.').fill('12345');
  await page.getByLabel('Mobile no.').blur();
  await expect(page.getByText('Use 11 digits starting with 09')).toBeVisible();
  await page.getByLabel('Date of birth').pressSequentially('31041990');
  await page.getByLabel('Date of birth').blur();
  await expect(page.getByText(/not a valid date/)).toBeVisible();
  await expectAccessible(page);
});

test('switching to PDS 2017 changes date order and ID fields, keeping the data', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByLabel('Date of birth').pressSequentially('07031990');
  await page.getByLabel('PhilSys Number (PSN)').fill('1234567890123456');

  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2017/ }).click();
  await expect(page.getByLabel('Date of birth')).toHaveValue('03/07/1990');
  await expect(page.getByLabel('GSIS ID no.')).toBeVisible();
  await expect(page.getByLabel('SSS no.')).toBeVisible();
  await expect(page.getByLabel('PhilSys Number (PSN)')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Sex', exact: true })).toBeVisible();

  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2026/ }).click();
  await expect(page.getByLabel('Date of birth')).toHaveValue('07/03/1990');
  await expect(page.getByLabel('PhilSys Number (PSN)')).toHaveValue('1234567890123456');
});
