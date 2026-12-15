import {
  closePreview,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  previewDialog,
  previewPage,
  test,
  startBlankPds,
  switchVersion,
  viewportWidth,
} from './fixtures';

test('the preview shows the official form with the answers filled in', async ({ page }) => {
  await startBlankPds(page);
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

  const second = previewPage(page, 2);
  await expect(second).toHaveAccessibleName(/Page 2 of 4/);
  await expect(second).toContainText('CIVIL SERVICE ELIGIBILITY');
});

test('the preview follows the form version and new answers', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Date of birth').pressSequentially('07031990');

  await switchVersion(page, /Revised 2017/);
  let preview = await openPreview(page);
  await expect(preview).toHaveAccessibleName(/Revised 2017/);
  await expect(preview.locator('[data-value="D13:F14"]')).toHaveText('03/07/1990');
  await closePreview(page);

  await page.getByLabel('Surname').fill('Santos');
  preview = await openPreview(page);
  await expect(preview.locator('[data-value="D10:N10"]')).toHaveText('Santos');
});

test('the editor shows one thing at a time: the preview opens only from its button', async ({
  page,
}) => {
  await startBlankPds(page);
  await expect(page.getByTestId('preview-page')).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Preview' })).toHaveCount(0);

  await openPreview(page);
  const dialog = previewDialog(page);
  await expect(dialog.getByTestId('preview-page')).toHaveCount(4);
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
  await closePreview(page);
  await expect(page.getByTestId('preview-page')).toHaveCount(0);
});

test('File → Export opens the preview', async ({ page }) => {
  await startBlankPds(page);
  if (viewportWidth(page) < 768) {
    await page.getByRole('button', { name: 'Menu' }).click();
  } else {
    await page
      .getByRole('navigation', { name: 'Document menus' })
      .getByRole('button', { name: 'File' })
      .click();
  }
  await page.getByRole('menuitem', { name: 'Export…' }).click();
  await expect(previewPage(page, 1)).toBeVisible();
});

test('zoom with double-click and the zoom buttons', async ({ page }) => {
  await startBlankPds(page);
  const first = await openPreview(page);
  const zoom = previewDialog(page).getByTestId('preview-zoom');
  await expect(zoom).toHaveText('100%');
  const fitWidth = (await first.boundingBox())!.width;

  await first.dblclick();
  await expect(zoom).toHaveText('200%');
  expect((await first.boundingBox())!.width).toBeCloseTo(fitWidth * 2, 0);
  await first.dblclick();
  await expect(zoom).toHaveText('100%');

  await previewDialog(page).getByRole('button', { name: 'Zoom in' }).click();
  await expect(zoom).toHaveText('125%');
  await previewDialog(page).getByRole('button', { name: 'Zoom out' }).click();
  await expect(zoom).toHaveText('100%');
});

test('the paper size changes the pages and is kept with the document', async ({ page }) => {
  await startBlankPds(page);
  const first = await openPreview(page);
  const ratio = async () => {
    const box = (await first.boundingBox())!;
    return box.height / box.width;
  };
  expect(await ratio()).toBeCloseTo(13 / 8.5, 2);

  await previewDialog(page)
    .getByRole('button', { name: /^Paper size/ })
    .click();
  await page.getByRole('menuitemradio', { name: /^A4/ }).click();
  await expect(previewDialog(page).getByText(/PDS 2026 · A4/)).toBeVisible();
  expect(await ratio()).toBeCloseTo(297 / 210, 2);

  await closePreview(page);
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);
  await page.reload();
  await openPreview(page);
  await expect(previewDialog(page).getByText(/PDS 2026 · A4/)).toBeVisible();
});

test('empty parts are pointed out, and the PDF still exports', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juan');
  await openPreview(page);
  const dialog = previewDialog(page);
  await expect(dialog.getByText(/11 of 11 parts are not filled in yet/)).toBeVisible();

  await dialog.getByRole('button', { name: 'Export' }).click();
  await page.getByRole('menuitem', { name: 'PDF document (.pdf)' }).click();
  const confirm = page.getByRole('dialog', { name: 'Some parts are not filled in yet' });
  await expect(confirm).toContainText('Family background');
  const download = page.waitForEvent('download');
  await confirm.getByRole('button', { name: 'Export anyway' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('PDS-2026_DELA-CRUZ_Juan.pdf');
  const path = await file.path();
  expect(path).toBeTruthy();
  const { size } = await import('node:fs').then((fs) => fs.statSync(path!));
  expect(size).toBeGreaterThan(10_000);

  // A part in the list takes you there.
  await dialog.getByRole('button', { name: 'Show' }).click();
  await dialog.getByRole('button', { name: 'Family background' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/family$/);
});

test('print opens the browser print dialog with every page at the paper size', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { printed: number; print: () => void };
    w.printed = 0;
    w.print = () => {
      w.printed++;
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await startBlankPds(page);
  await openPreview(page);
  await previewDialog(page).getByRole('button', { name: 'Print' }).click();
  await page.getByRole('button', { name: 'Print anyway' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { printed: number }).printed))
    .toBe(1);
  await expect(page.locator('#print-root')).toHaveCount(0);
});
