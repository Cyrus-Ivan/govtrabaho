import { devices } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  backUpButton,
  expect,
  expectAccessible,
  openPreview,
  previewDialog,
  readyDialog,
  startBlankPds,
  test,
} from './fixtures';

/**
 * iPhones allow a download or the share sheet only shortly after a tap, and making a file can take
 * longer. So the file is made first and a dialog hands it over.
 */
test.use({ userAgent: devices['iPhone 13'].userAgent });

type Shares = { shares: Array<{ names: string[]; keys: string[] }>; answer: string };

/** A share sheet that records what it gets, and answers as told. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Shares;
    w.shares = [];
    w.answer = 'AbortError';
    Object.assign(navigator, {
      canShare: () => true,
      share: (data: ShareData) => {
        w.shares.push({ names: data.files!.map((f) => f.name), keys: Object.keys(data) });
        return w.answer ? Promise.reject(new DOMException('', w.answer)) : Promise.resolve();
      },
    });
  });
});

const answerWith = (page: Page, answer: string) =>
  page.evaluate((a) => void ((window as unknown as Shares).answer = a), answer);

async function exportPdf(page: Page) {
  await previewDialog(page).getByRole('button', { name: 'Export' }).click();
  await page.getByRole('menuitem', { name: 'PDS - PDF document (.pdf)' }).click();
  await page.getByRole('button', { name: 'Export anyway' }).click();
  await expect(readyDialog(page)).toBeVisible();
}

test('a PDF can be shared or downloaded once it is made', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');
  await openPreview(page);
  await exportPdf(page);
  const ready = readyDialog(page);
  await expect(ready).toContainText('PDS-2026_SANTOS.pdf');
  await expectAccessible(page);

  // Closing the share sheet leaves the file there for another try.
  await ready.getByRole('button', { name: 'Share / Save to…' }).click();
  await expect(ready).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as Shares).shares)).toEqual([
    { names: ['PDS-2026_SANTOS.pdf'], keys: ['files'] },
  ]);

  // Where sharing is refused, downloading is left.
  await answerWith(page, 'NotAllowedError');
  await ready.getByRole('button', { name: 'Share / Save to…' }).click();
  await expect(ready).toContainText('Sharing did not work');
  await expect(ready.getByRole('button', { name: 'Share / Save to…' })).toHaveCount(0);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    ready.getByRole('link', { name: 'Download file' }).click(),
  ]);
  expect(file.suggestedFilename()).toBe('PDS-2026_SANTOS.pdf');
  await expect(ready).toContainText('Files app');
  await ready.getByRole('button', { name: 'Done' }).click();
  await expect(ready).toHaveCount(0);

  await exportPdf(page);
  await answerWith(page, '');
  await ready.getByRole('button', { name: 'Share / Save to…' }).click();
  await expect(ready).toHaveCount(0);
  await expect(previewDialog(page).getByRole('button', { name: 'Export' })).toBeEnabled();
});

test('a backup counts only once the file was taken', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');
  const status = page.getByTestId('file-status');
  const backUp = async () => {
    await page.getByRole('banner').getByRole('button', { name: 'Back up', exact: true }).click();
    await backUpButton(page.getByRole('dialog', { name: 'Back up your PDS' })).click();
    await expect(readyDialog(page)).toBeVisible();
  };
  await backUp();
  await readyDialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(readyDialog(page)).toHaveCount(0);
  await expect(status).toHaveAccessibleName('No backup yet');

  await backUp();
  await answerWith(page, '');
  await readyDialog(page).getByRole('button', { name: 'Share / Save to…' }).click();
  await expect(status).toHaveAccessibleName('Backed up');
});
