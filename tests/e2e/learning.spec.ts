import type { Page } from '@playwright/test';
import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  startAt,
  test,
} from './fixtures';

async function openLearning(page: Page) {
  await startAt(page, 6);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Learning and development' }),
  ).toBeVisible();
}

async function addTraining(
  page: Page,
  e: { title: string; from: string; to: string; hours: string; type: string; sponsor: string },
) {
  await page.getByRole('button', { name: /^Add (a|another) training$/ }).click();
  const card = page.getByRole('listitem').last();
  await card.getByLabel('Title of L&D intervention / training program').fill(e.title);
  await card.getByLabel('From', { exact: true }).pressSequentially(e.from);
  await card.getByLabel('To', { exact: true }).pressSequentially(e.to);
  await card.getByLabel('Number of hours').fill(e.hours);
  await card.getByLabel('Type of L&D').fill(e.type);
  await card.getByLabel('Conducted / sponsored by').fill(e.sponsor);
}

/** Pages forward in the preview to page 3 (sheet C3). */
async function previewPage3(page: Page) {
  const preview = await openPreview(page);
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  await expect(preview).toHaveAccessibleName(/Page 3 of 4/);
  return preview;
}

test('fill out Section VII, sort it, keep it after reload, and see it in the preview', async ({
  page,
}) => {
  await openLearning(page);
  await addTraining(page, {
    title: 'Basic Course on Records Management',
    from: '01052019',
    to: '03052019',
    hours: '24',
    type: 'Technical',
    sponsor: 'Civil Service Commission',
  });
  await addTraining(page, {
    title: 'Leadership and Management Program',
    from: '10022024',
    to: '14022024',
    hours: '40',
    type: 'Managerial',
    sponsor: 'Development Academy of the Philippines',
  });
  await page.getByRole('button', { name: 'Sort by date, newest first' }).click();
  await expect(page.getByLabel('Title of L&D intervention / training program').first()).toHaveValue(
    'Leadership and Management Program',
  );
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await page.reload();
  await expect(page.getByLabel('Title of L&D intervention / training program')).toHaveCount(2);
  await expect(page.getByLabel('Type of L&D').first()).toHaveValue('Managerial');
  await expect(page.getByLabel('From', { exact: true }).nth(1)).toHaveValue('01/05/2019');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A18:D18"]')).toHaveText(
    'Leadership and Management Program',
  );
  await expect(preview.locator('[data-value="E18"]')).toHaveText('10/02/2024');
  await expect(preview.locator('[data-value="H19"]')).toHaveText('Technical');
  await expect(preview.locator('[data-value="I19:K19"]')).toHaveText('Civil Service Commission');
});

test('the 2017 form starts one row lower; not applicable prints N/A', async ({ page }) => {
  await openLearning(page);
  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2017/ }).click();
  await addTraining(page, {
    title: 'Orientation by DILG',
    from: '05012024',
    to: '05022024',
    hours: '8',
    type: 'Foundation',
    sponsor: 'CSC',
  });
  await page.getByLabel('Title of L&D intervention / training program').click();
  await expect(page.getByText(/CSC → Civil Service Commission/)).toBeVisible();
  await expectAccessible(page);

  let preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A19:D19"]')).toHaveText('Orientation by DILG');
  await expect(preview.locator('[data-value="E19"]')).toHaveText('05/01/2024');
  await page.reload();

  await page.getByLabel(/I have no trainings to list/).check();
  await expect(page.getByLabel('Title of L&D intervention / training program')).toHaveCount(0);
  preview = await previewPage3(page);
  await expect(preview.locator('[data-value="A19:D19"]')).toHaveText('N/A');
});
