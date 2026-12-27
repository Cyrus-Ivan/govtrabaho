import { readFileSync } from 'node:fs';
import JSZip from 'jszip';
import {
  editorUrl,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  newPds,
  previewDialog,
  previewPage,
  startBlankPds,
  test,
} from './fixtures';

test('the review lists what is left, links to it, and leads to the forms', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Date of birth').pressSequentially('07032999');
  await page.getByLabel('Surname').click();
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);
  await page.goto(page.url().replace(/[^/]+$/, 'review'));

  await expect(page.getByRole('heading', { level: 1, name: 'Review and export' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parts not filled in yet' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Fix these before you submit/ })).toBeVisible();
  await expect(
    page.getByText(/requires this version to be accomplished in MS Excel/),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Open the PDS' }).click();
  await expect(previewPage(page, 1)).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Go to Personal information' }).first().click();
  await expect(page).toHaveURL(editorUrl('personal'));
});

test('the version is chosen at the start and can be changed on the review', async ({ page }) => {
  await page.goto('/pds');
  await newPds(page, /^Revised 2017/);
  await expect(page).toHaveURL(editorUrl('personal'));
  await expect(page.getByRole('heading', { level: 1, name: 'Personal information' })).toBeVisible();
  await page.goto(page.url().replace(/[^/]+$/, 'review'));

  const version = page.getByRole('group', { name: 'Form version' });
  await expect(version.getByRole('radio', { name: /^Revised 2017/ })).toBeChecked();
  await version.getByRole('radio', { name: /^Revised 2026/ }).check();
  await expect(
    page.getByText(/requires this version to be accomplished in MS Excel/),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('no section is left as a placeholder', async ({ page }) => {
  await startBlankPds(page);
  for (const step of ['wes', 'review']) {
    await page.goto(page.url().replace(/[^/]+$/, step));
    await expect(page.getByText(/being built|coming soon/i)).toHaveCount(0);
  }
});

test('the official Excel workbook downloads with the answers and ticks', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juana');
  await page.getByRole('radio', { name: 'Female' }).check();
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  const dialog = previewDialog(page);
  await dialog.getByRole('button', { name: 'Export' }).click();
  const menu = (await page.getByRole('menu').boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole('menuitem', { name: 'Official Excel workbook (.xlsx)' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export anyway' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('PDS-2026_DELA-CRUZ_Juana.xlsx');

  const zip = await JSZip.loadAsync(readFileSync((await file.path())!));
  const c1 = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
  expect(c1).toMatch(/<c r="D10"[^>]*t="inlineStr"[^>]*><is><t[^>]*>Dela Cruz/);
  const vml = await zip.file('xl/drawings/vmlDrawing1.vml')!.async('string');
  expect(vml).toContain('<x:Checked>1</x:Checked>');
});

test('PDS and WES export together in one PDF', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  const dialog = previewDialog(page);
  await expect(previewPage(page, 1)).toBeVisible();
  await dialog.getByRole('button', { name: 'Export' }).click();
  await page.getByRole('menuitem', { name: 'PDS and WES - PDF document (.pdf)' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export anyway' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('PDS-WES-2026_DELA-CRUZ.pdf');
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.load(readFileSync((await file.path())!));
  expect(pdf.getPageCount()).toBe(5);
});
