import type { Page } from '@playwright/test';
import {
  closePreview,
  editorUrl,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  previewDialog,
  startBlankPds,
  test,
} from './fixtures';

const goToStep = async (page: Page, step: string) => {
  const url = page.url().replace(/[^/]+$/, step);
  await page.goto(url);
  await expect(page).toHaveURL(editorUrl(step));
};

async function addJob(page: Page, title: string, agency: string, from: string) {
  await page.getByRole('button', { name: /^Add (a|another) job$/ }).click();
  const card = page.getByRole('listitem').last();
  await card.getByLabel('From', { exact: true }).pressSequentially(from);
  await card.getByLabel(/Currently working here/).check();
  await card.getByLabel('Position title').fill(title);
  await card.getByLabel('Department, agency, office or company').fill(agency);
}

test('build the Work Experience Sheet from the PDS jobs and export it', async ({ page }) => {
  // The longest test: every step from a job to three files.
  test.slow();
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juana');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await goToStep(page, 'wes');
  await expect(page.getByText(/Add your jobs in Work experience first/)).toBeVisible();
  await page.getByRole('link', { name: 'Go to Work experience' }).click();
  await expect(page).toHaveURL(editorUrl('work'));

  await addJob(page, 'Administrative Officer V', 'Department of Education', '01032021');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  await goToStep(page, 'wes');

  await page.getByLabel('Position applied for').fill('Supervising Administrative Officer');
  await expect(page.getByRole('heading', { name: 'Administrative Officer V' })).toBeVisible();
  await expect(page.getByText(/1 March 2021 – Present/)).toBeVisible();
  await page.getByRole('checkbox', { name: 'Include this job on the sheet' }).check();
  await page.getByLabel('Name of office or unit').fill('Human Resource Management Division');
  await page.getByLabel('Immediate supervisor').fill('Maria Santos');
  await page.getByLabel('Location of the agency or organization').fill('Pasig City');
  await page.getByRole('button', { name: 'Add a duty' }).click();
  await page
    .getByRole('textbox', { name: 'Duty 1' })
    .fill('Process appointments and personnel actions.');
  await page.getByRole('button', { name: 'Add an accomplishment' }).click();
  await page
    .getByRole('textbox', { name: 'Accomplishment 1' })
    .fill('Cleared a backlog of 1,200 records.');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Duty 1' })).toHaveValue(
    'Process appointments and personnel actions.',
  );

  await page.getByRole('button', { name: 'See the Work Experience Sheet' }).click();
  const dialog = previewDialog(page);
  const sheet = dialog.getByRole('img', { name: /^Page 1 of 1 of Work Experience Sheet/ });
  await expect(sheet).toContainText('WORK EXPERIENCE SHEET');
  await expect(sheet).toContainText('1 March 2021 – Present');
  await expect(sheet).toContainText('Department of Education, Pasig City');
  await expect(sheet).toContainText('Process appointments and personnel actions.');
  await expect(sheet).toContainText('JUANA DELA CRUZ');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await dialog.getByRole('button', { name: 'Export' }).click();
  const pdf = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'WES - PDF document (.pdf)', exact: true }).click();
  expect((await pdf).suggestedFilename()).toBe('WES-2025_DELA-CRUZ_Juana.pdf');

  await dialog.getByRole('button', { name: 'Export' }).click();
  const word = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Word document (.docx)' }).click();
  expect((await word).suggestedFilename()).toBe('WES-2025_DELA-CRUZ_Juana.docx');
  await closePreview(page);
});

test('every PDF option exports its own form, whichever form is on screen', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  const dialog = previewDialog(page);
  await expect(dialog.getByText(/PDS 2026/)).toBeVisible();

  const exportAs = async (option: string, warnsAbout: string, fileName: string) => {
    await dialog.getByRole('button', { name: 'Export' }).click();
    await page.getByRole('menuitem', { name: option, exact: true }).click();
    const confirm = page.getByRole('dialog', { name: 'Some parts are not filled in yet' });
    await expect(confirm).toContainText(warnsAbout);
    const download = page.waitForEvent('download');
    await confirm.getByRole('button', { name: 'Export anyway' }).click();
    expect((await download).suggestedFilename()).toBe(fileName);
  };

  // The PDS is on screen, but the warning and the file follow the option.
  await exportAs('WES - PDF document (.pdf)', 'Work Experience Sheet', 'WES-2025_DELA-CRUZ.pdf');
  await exportAs('PDS - PDF document (.pdf)', 'Family background', 'PDS-2026_DELA-CRUZ.pdf');
  await exportAs(
    'PDS and WES - PDF document (.pdf)',
    'Work Experience Sheet',
    'PDS-WES-2026_DELA-CRUZ.pdf',
  );
});

test('a date can be picked from the calendar beside its input', async ({ page }) => {
  await startBlankPds(page);
  const field = page.getByLabel('Date of birth');
  const row = field.locator('..');
  const button = row.getByRole('button', { name: 'Open calendar' });
  await expect(button).toBeVisible();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await button.click();
  expect(errors).toEqual([]);
  await page.keyboard.press('Escape');

  await row.getByTestId('date-picker').fill('1990-03-07');
  await expect(field).toHaveValue('07/03/1990');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});
