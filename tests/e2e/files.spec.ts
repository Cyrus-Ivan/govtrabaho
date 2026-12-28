import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import type { Browser, Page } from '@playwright/test';
import {
  disableNativeFilePickers,
  expect,
  expectAccessible,
  test,
  startBlankPds,
  editorUrl,
} from './fixtures';

/**
 * Save and open `.govtrabaho` files. The File System Access API and Web Share are removed so the
 * universal download/upload path is exercised on every screen size.
 */
/** A second "device": a fresh browser context with its own storage. */
async function otherDevice(browser: Browser) {
  const context = await browser.newContext();
  await context.route('https://static.cloudflareinsights.com/**', (r) => r.fulfill({ body: '' }));
  const page = await context.newPage();
  await disableNativeFilePickers(page);
  return { context, page };
}

test.beforeEach(async ({ page }) => {
  await disableNativeFilePickers(page);
});

/** The Save button in the editor header (opens the Save dialog). */
const saveButton = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: 'Back up', exact: true });

/** On some systems the tests' Safari engine writes the spaces of a downloaded file's name as underscores. */
const withSpaces = (page: Page, name: string) =>
  page.context().browser()?.browserType().name() === 'webkit' ? name.replaceAll('_', ' ') : name;

async function setSurname(page: Page, surname: string) {
  await page.getByLabel('Surname').fill(surname);
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');
}

async function startPds(page: Page, surname: string) {
  await startBlankPds(page);
  await expect(page).toHaveURL(editorUrl('personal'));
  await setSurname(page, surname);
}

/** Save through the dialog and return the downloaded file's contents. */
async function saveFile(
  page: Page,
  opts: { passphrase?: string } = {},
): Promise<{ name: string; content: string }> {
  await saveButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog.getByText('What is a .govtrabaho file?')).toBeVisible();
  if (opts.passphrase) {
    await dialog.getByLabel('Protect with a passphrase').check();
    await dialog.getByLabel('Passphrase', { exact: true }).fill(opts.passphrase);
    await dialog.getByLabel('Confirm passphrase').fill(opts.passphrase);
  }
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download file' }).click(),
  ]);
  await expect(dialog).toBeHidden();
  const path = await download.path();
  return { name: download.suggestedFilename(), content: await readFile(path, 'utf8') };
}

async function openFile(page: Page, file: { name: string; content: string }) {
  await page.goto('/pds');
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Open .govtrabaho file' }).click(),
  ]);
  await chooser.setFiles({
    name: file.name,
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(file.content),
  });
}

test('save to a file, start over, and open the file again', async ({ page }) => {
  await startPds(page, 'Dela Cruz');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('No backup yet');

  const first = await saveFile(page);
  expect(first.name).toBe('PDS_DELA-CRUZ.govtrabaho');
  const json = JSON.parse(first.content);
  expect(json.format).toBe('govtrabaho');
  expect(json.profile.personal.name.surname).toBe('Dela Cruz');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backed up');
  await expect(page.getByTestId('file-status')).toHaveAccessibleDescription(
    /PDS_DELA-CRUZ\.govtrabaho/,
  );

  await setSurname(page, 'Dela Cruz Jr');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backup is old');
  const second = await saveFile(page);
  expect(second.name).toBe('PDS_DELA-CRUZ.govtrabaho');
  expect(JSON.parse(second.content).profile.personal.name.surname).toBe('Dela Cruz Jr');

  await startPds(page, 'Someone Else');
  await openFile(page, second);
  await expect(page).toHaveURL(editorUrl('personal'));
  await expect(page.getByLabel('Surname')).toHaveValue('Dela Cruz Jr');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backed up');
});

test('a file from another device opens as-is', async ({ page, browser }) => {
  await startPds(page, 'Santos');
  const file = await saveFile(page);

  const { context: other, page: otherPage } = await otherDevice(browser);
  await openFile(otherPage, file);
  await expect(otherPage.getByLabel('Surname')).toHaveValue('Santos');
  await expect(otherPage.getByTestId('file-status')).toHaveAccessibleName('Backed up');
  await expect(otherPage.getByTestId('file-status')).toHaveAccessibleDescription(
    /PDS_SANTOS\.govtrabaho/,
  );
  await other.close();
});

test('passphrase-protected files ask for the passphrase', async ({ page, browser }) => {
  await startPds(page, 'Reyes');
  const file = await saveFile(page, { passphrase: 'tama-ang-passphrase' });
  expect(file.content).not.toContain('Reyes');

  const { context: other, page: p } = await otherDevice(browser);
  await openFile(p, file);
  const dialog = p.getByRole('dialog', { name: 'This file is protected' });
  await dialog.getByLabel('Passphrase').fill('mali');
  await dialog.getByRole('button', { name: 'Open' }).click();
  await expect(dialog.getByText('Wrong passphrase. Try again.')).toBeVisible();
  await dialog.getByLabel('Passphrase').fill('tama-ang-passphrase');
  await dialog.getByRole('button', { name: 'Open' }).click();
  await expect(p.getByLabel('Surname')).toHaveValue('Reyes');
  await other.close();
});

test('files that are not GovTrabaho files show a clear error', async ({ page }) => {
  await openFile(page, { name: 'notes.govtrabaho', content: 'hello world' });
  const dialog = page.getByRole('dialog', { name: 'Could not open this file' });
  await expect(dialog).toContainText('This is not a GovTrabaho file');
  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await expect(dialog).toBeHidden();
});

test('opening an older file asks what to do with newer changes in this browser', async ({
  page,
}) => {
  await startPds(page, 'Garcia');
  const file = await saveFile(page);
  await setSurname(page, 'Garcia-Lim');

  // Keep this browser's version.
  await openFile(page, file);
  let dialog = page.getByRole('dialog', { name: 'This browser has other changes' });
  await dialog.getByRole('button', { name: /Keep this browser’s version/ }).click();
  await expect(page.getByLabel('Surname')).toHaveValue('Garcia-Lim');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backup is old');

  // Open as a separate copy.
  await openFile(page, file);
  dialog = page.getByRole('dialog', { name: 'This browser has other changes' });
  await dialog.getByRole('button', { name: /Open as a separate copy/ }).click();
  await expect(page.getByLabel('Surname')).toHaveValue('Garcia');

  // The original is still here; switching back and using the file replaces it.
  await openFile(page, file);
  dialog = page.getByRole('dialog', { name: 'This browser has other changes' });
  await dialog.getByRole('button', { name: /Use the file/ }).click();
  await expect(page.getByLabel('Surname')).toHaveValue('Garcia');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backed up');
});

test('drag and drop a file anywhere to open it', async ({ page, browser }) => {
  await startPds(page, 'Bautista');
  const file = await saveFile(page);

  const { context: other, page: p } = await otherDevice(browser);
  await p.goto('/pds');
  // The app has started, so it is listening for files.
  await expect(p.getByRole('button', { name: 'New PDS' })).toBeVisible();
  await p.evaluate(({ name, content }) => {
    const dt = new DataTransfer();
    dt.items.add(new File([content], name));
    for (const type of ['dragenter', 'dragover', 'drop']) {
      window.dispatchEvent(
        new DragEvent(type, { dataTransfer: dt, bubbles: true, cancelable: true }),
      );
    }
  }, file);
  await expect(p.getByLabel('Surname')).toHaveValue('Bautista');
  await other.close();
});

test('keyboard shortcut opens Save, and the dialog is accessible', async ({ page }) => {
  await startPds(page, 'Mendoza');
  await page.keyboard.press('ControlOrMeta+s');
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('File name')).toHaveValue('PDS_MENDOZA');

  await dialog.getByLabel('Protect with a passphrase').check();
  await dialog.getByLabel('Passphrase', { exact: true }).fill('short');
  await dialog.getByRole('button', { name: 'Download file' }).click();
  await expect(dialog.getByText('Use at least 8 characters.')).toBeVisible();

  const results = await new AxeBuilder({ page }).include('[role="dialog"]').analyze();
  expect(
    results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('a gentle reminder appears after a few minutes of unsaved changes', async ({ page }) => {
  await page.clock.install();
  await startPds(page, 'Aquino');
  const banner = page.getByRole('complementary', { name: 'Back up your PDS' });
  await expect(banner).toHaveCount(0);
  await page.clock.fastForward('03:20');
  await expect(banner).toBeVisible();
  await banner.getByRole('button', { name: 'Dismiss' }).click();
  await expect(banner).toHaveCount(0);
});

test('the document name is the file name, for .govtrabaho files and PDFs', async ({ page }) => {
  await startPds(page, 'Dela Cruz');
  const title = page.getByRole('textbox', { name: 'Document name' });
  await title.fill('PDS for DOH');
  await title.press('Enter');
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');

  const saved = await saveFile(page);
  expect(withSpaces(page, saved.name)).toBe('PDS for DOH.govtrabaho');
  expect(JSON.parse(saved.content).profile.meta.label).toBe('PDS for DOH');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backed up');
  await expect(page.getByTestId('file-status')).toHaveAccessibleDescription(
    /PDS for DOH\.govtrabaho/,
  );

  // Saving under another name renames the document.
  await saveButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog.getByLabel('File name')).toHaveValue('PDS for DOH');
  // Only the name is edited: the extension is fixed, and typing it is ignored.
  await expect(dialog.getByText('.govtrabaho', { exact: true })).toBeVisible();
  await dialog.getByLabel('File name').fill('PDS for DOH v2.govtrabaho');
  await expect(dialog.getByLabel('File name')).toHaveValue('PDS for DOH v2');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download file' }).click(),
  ]);
  expect(withSpaces(page, download.suggestedFilename())).toBe('PDS for DOH v2.govtrabaho');
  await expect(title).toHaveValue('PDS for DOH v2');
  await expect(page.getByTestId('file-status')).toHaveAccessibleName('Backed up');
  await expect(page.getByTestId('file-status')).toHaveAccessibleDescription(
    /PDS for DOH v2\.govtrabaho/,
  );

  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  await page
    .getByRole('dialog', { name: /Form preview/ })
    .getByRole('button', { name: 'Export' })
    .click();
  await page.getByRole('menuitem', { name: 'PDS - PDF document (.pdf)' }).click();
  const pdf = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export anyway' }).click();
  expect(withSpaces(page, (await pdf).suggestedFilename())).toBe('PDS for DOH v2.pdf');
});

test('opening a file names the document after it', async ({ page, browser }) => {
  await startPds(page, 'Garcia');
  const file = await saveFile(page);
  expect(file.name).toBe('PDS_GARCIA.govtrabaho');

  const { context: other, page: otherPage } = await otherDevice(browser);
  await openFile(otherPage, { name: 'My PDS v2.govtrabaho', content: file.content });
  await expect(otherPage.getByLabel('Surname')).toHaveValue('Garcia');
  await expect(otherPage.getByRole('textbox', { name: 'Document name' })).toHaveValue('My PDS v2');
  await expect(otherPage.getByTestId('file-status')).toHaveAccessibleName('Backed up');
  await expect(otherPage.getByTestId('file-status')).toHaveAccessibleDescription(
    /My PDS v2\.govtrabaho/,
  );
  await other.close();
});

test('the backup state follows the changes, and every save makes a new file', async ({ page }) => {
  await startPds(page, 'Lopez');
  const status = page.getByTestId('file-status');
  await expect(status).toHaveAccessibleName('No backup yet');
  await expect(status).toHaveAccessibleDescription(/only in this browser/);

  // The explanation shows on keyboard focus and hides with Escape.
  const tip = page.getByRole('tooltip').filter({ hasText: 'only in this browser' });
  await status.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();

  const first = await saveFile(page);
  await expect(status).toHaveAccessibleName('Backed up');
  await expect(status).toHaveAccessibleDescription(new RegExp(`Backed up in ${first.name}`));

  await setSurname(page, 'Lopez-Reyes');
  await expect(status).toHaveAccessibleName('Backup is old');
  await expect(status).toHaveAccessibleDescription(/Back up again to include them/);

  // Ctrl/⌘+S always opens the Save dialog and writes a new file.
  await page.keyboard.press('ControlOrMeta+s');
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog).toContainText('A backup you can open on any device.');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download file' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(first.name);
  await expect(status).toHaveAccessibleName('Backed up');
});

test('saving from Export also updates the file state', async ({ page }) => {
  await startPds(page, 'Ramos');
  const status = page.getByTestId('file-status');
  await expect(status).toHaveAccessibleName('No backup yet');
  await page.getByRole('banner').getByRole('button', { name: 'Export', exact: true }).click();
  const preview = page.getByRole('dialog', { name: /Form preview/ });
  await preview.getByRole('button', { name: 'Export' }).click();
  await page.getByRole('menuitem', { name: 'Backup file (.govtrabaho)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog.getByLabel('Protect with a passphrase')).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download file' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('PDS_RAMOS.govtrabaho');
  await expect(dialog).toBeHidden();
  await expect(status).toHaveAttribute('data-state', 'saved');
  await page.keyboard.press('Escape');
  await expect(preview).toBeHidden();
  await expect(status).toHaveAccessibleName('Backed up');
});

test('the backup dialog makes downloading the main action', async ({ page }) => {
  // A computer browser that can choose a location; the picker is stubbed and the user cancels it.
  await page.addInitScript(() => {
    const w = window as unknown as {
      pickerCalls: number;
      showSaveFilePicker: () => void;
      showOpenFilePicker: () => void;
    };
    w.pickerCalls = 0;
    w.showOpenFilePicker = () => undefined;
    w.showSaveFilePicker = () => {
      w.pickerCalls++;
      throw new DOMException('Cancelled', 'AbortError');
    };
  });
  await startPds(page, 'Dela Cruz');
  await saveButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });

  const actions = dialog.locator('form').getByRole('button');
  await expect(actions).toHaveText(['Cancel', 'Choose where to save', 'Download file']);
  const download = dialog.getByRole('button', { name: 'Download file' });
  const choose = dialog.getByRole('button', { name: 'Choose where to save' });
  await expect(download).toHaveClass(/\bbg-brand\b/);
  expect(await choose.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    'rgba(0, 0, 0, 0)',
  );
  await expectAccessible(page);

  await choose.click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { pickerCalls: number }).pickerCalls))
    .toBe(1);
  await expect(dialog).toBeVisible();

  const file = page.waitForEvent('download');
  await dialog.getByLabel('File name').press('Enter');
  expect((await file).suggestedFilename()).toMatch(/\.govtrabaho$/);
  await expect(dialog).toBeHidden();
});

test('opening its file from the "not found" page brings the document back', async ({
  page,
  browser,
}) => {
  await startPds(page, 'Santos');
  const url = page.url();
  const saved = await saveFile(page);
  const device = await otherDevice(browser);
  await device.page.goto(url);
  await expect(device.page.getByRole('heading', { name: /not found/i })).toBeVisible();
  const chooser = device.page.waitForEvent('filechooser');
  await device.page.keyboard.press('ControlOrMeta+o');
  await (
    await chooser
  ).setFiles({
    name: saved.name,
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(saved.content),
  });
  await expect(device.page.getByLabel('Surname')).toHaveValue('Santos');
  await device.context.close();
});
