import type { Page } from '@playwright/test';
import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  previewPage,
  startAt,
  test,
} from './fixtures';

const item = (page: Page, n: number) => page.getByRole('region', { name: new RegExp(`^${n}\\. `) });
const answer = (page: Page, question: RegExp, choice: 'Yes' | 'No') =>
  page.getByRole('group', { name: question }).getByRole('radio', { name: choice }).check();

test('answer items 34–40, keep them after reload, and see them on page 4', async ({ page }) => {
  test.slow(); // Twelve questions, a reload and four preview pages.
  await startAt(page, 8);
  await expect(page.getByRole('heading', { level: 1, name: 'Questions 34 to 40' })).toBeVisible();

  await answer(page, /within the third degree/, 'No');
  await answer(page, /within the fourth degree/, 'Yes');
  await item(page, 34).getByLabel('If YES, give details').fill('Cousin, Municipal Mayor');
  await answer(page, /found guilty of any administrative offense/, 'No');
  await answer(page, /criminally charged/, 'Yes');
  const cases = item(page, 35);
  await cases.getByLabel('If YES, give details').fill('Crim. Case No. 123');
  await cases.getByLabel('Date filed').pressSequentially('15012020');
  await cases.getByLabel('Status of case/s').fill('Dismissed');
  await answer(page, /convicted of any crime/, 'No');
  await answer(page, /separated from the service/, 'Yes');
  await item(page, 37).getByLabel('If YES, give details').fill('Resigned, ABC Corp., 2019');
  await answer(page, /candidate in a national or local election/, 'No');
  await answer(page, /resigned from the government service/, 'No');
  await answer(page, /immigrant or permanent resident/, 'Yes');
  await item(page, 39)
    .getByLabel(/country/)
    .selectOption('Canada');
  await answer(page, /indigenous group/, 'No');
  await answer(page, /person with disability/, 'Yes');
  await item(page, 40).getByLabel('If YES, please specify ID No.').fill('PWD-123');
  await answer(page, /solo parent/, 'No');
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);

  await page.reload();
  await expect(
    page.getByRole('group', { name: /criminally charged/ }).getByRole('radio', { name: 'Yes' }),
  ).toBeChecked();
  await expect(item(page, 34).getByLabel('If YES, give details')).toHaveValue(
    'Cousin, Municipal Mayor',
  );
  await expect(item(page, 35).getByLabel('Date filed')).toHaveValue('15/01/2020');
  await expect(item(page, 39).getByLabel(/country/)).toHaveValue('Canada');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await openPreview(page, 4);
  await expect(preview).toHaveAccessibleName(/Page 4 of 4/);
  await expect(preview.locator('[data-value="I11:L11"]')).toHaveText('Cousin, Municipal Mayor');
  await expect(preview.locator('[data-value="J20:L20"]')).toHaveText('15/01/2020');
  await expect(preview.locator('[data-value="J21:L21"]')).toHaveText('Dismissed');
  await expect(preview.locator('[data-value="I39:L39"]')).toHaveText('Canada');
  await expect(preview.locator('[data-value="L46"]')).toHaveText('PWD-123');
  await expect(preview.locator('[data-checked="YES"]')).toHaveCount(5);
  await expect(preview.locator('[data-checked="NO"]')).toHaveCount(7);
});

test('a Yes answer asks for its details', async ({ page }) => {
  await startAt(page, 8);
  await answer(page, /convicted of any crime/, 'Yes');
  const details = item(page, 36).getByLabel('If YES, give details');
  await details.focus();
  await details.blur();
  await expect(item(page, 36).getByText('You answered Yes. Give the details.')).toBeVisible();
  await answer(page, /convicted of any crime/, 'No');
  await expect(details).toHaveCount(0);
  await expectAccessible(page);
});

test('a long answer stays inside its space, with the rest on an attached sheet', async ({
  page,
}) => {
  await startAt(page, 8);
  await answer(page, /convicted of any crime/, 'Yes');
  const details = Array.from({ length: 60 }, (_, i) => `detail${i}`).join(' ');
  await item(page, 36).getByLabel('If YES, give details').fill(details);

  const fourth = await openPreview(page, 4);
  const cut = fourth.locator('[data-value="I25:L25"]');
  await expect(cut).toContainText('see attached sheet, no. 1');
  // The text's own box, as the browser drew it, against the cell it is in.
  const over = await cut.evaluate((el) => {
    const text = el.getBoundingClientRect();
    const cell = el.parentElement!.parentElement!.getBoundingClientRect();
    return Math.max(text.right - cell.right, cell.left - text.left, text.bottom - cell.bottom);
  });
  expect(over).toBeLessThanOrEqual(1);
  await expect(page.getByText(/too long for its space/)).toBeVisible();
  await expect(previewPage(page, 5)).toContainText('detail59');
});
