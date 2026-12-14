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

async function openFamily(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Family background' })).toBeVisible();
}

test('fill out Section II with children, keep it after reload, and complete its progress', async ({
  page,
}) => {
  await openFamily(page);
  await page.getByLabel('Not applicable: I do not have a spouse').check();

  await page.getByRole('button', { name: 'Add a child' }).click();
  await expect(page.getByLabel('Full name')).toBeFocused();
  await page.keyboard.type('Ana Dela Cruz');
  await page.getByLabel('Date of birth').pressSequentially('01022018');
  await page.getByRole('button', { name: 'Add a child' }).click();
  await page.getByLabel('Full name').nth(1).fill('Ben Dela Cruz');
  await page.getByLabel('Date of birth').nth(1).pressSequentially('15082012');
  await page.getByRole('button', { name: 'Sort by date of birth' }).click();
  await expect(page.getByLabel('Full name').first()).toHaveValue('Ben Dela Cruz');

  const father = page.getByRole('region', { name: /Father/ });
  await father.getByLabel('Surname').fill('Dela Cruz');
  await father.getByLabel('First name').fill('Pedro');
  const mother = page.getByRole('region', { name: /Mother/ });
  await mother.getByLabel('Surname').fill('Reyes');
  await mother.getByLabel('First name').fill('Rosa');
  await expect(mother.getByLabel(/Name extension/)).toHaveCount(0);

  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  // Family complete (100%), Personal empty (0%) → About you 50%.
  expect(await aboutYouProgress(page)).toBe('50');

  await page.reload();
  await expect(page.getByLabel('Full name')).toHaveCount(2);
  await expect(page.getByLabel('Full name').first()).toHaveValue('Ben Dela Cruz');
  await expect(page.getByLabel('Date of birth').first()).toHaveValue('15/08/2012');
  await expect(page.getByLabel('Occupation')).toHaveCount(0);
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('children can be reordered and removed with the keyboard', async ({ page }) => {
  await openFamily(page);
  for (const name of ['First', 'Second']) {
    await page.getByRole('button', { name: 'Add a child' }).click();
    await page.keyboard.type(name);
  }
  await page.getByRole('button', { name: 'Move Child 2 up' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Full name').first()).toHaveValue('Second');
  await expect(page.getByRole('button', { name: 'Move Child 1 down' })).toBeFocused();

  await page.getByRole('button', { name: 'Remove Child 1' }).click();
  await expect(page.getByLabel('Full name')).toHaveCount(1);
  await expect(page.getByLabel('Full name')).toHaveValue('First');
  await expectAccessible(page);
});
