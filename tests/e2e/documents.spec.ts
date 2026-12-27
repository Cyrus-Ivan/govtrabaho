import type { Page } from '@playwright/test';
import {
  disableNativeFilePickers,
  editorUrl,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  startBlankPds,
  test,
} from './fixtures';

/** The documents page lists documents as links named after them. */
const recent = (page: Page) => page.getByRole('list', { name: /Recent documents|Results for/ });

async function newPdsWithSurname(page: Page, surname: string) {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill(surname);
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');
}

test('documents page lists, searches, renames, copies and removes documents', async ({ page }) => {
  await page.goto('/pds');
  await expect(page.getByText('No documents in this browser yet')).toBeVisible();
  await expectAccessible(page);

  await newPdsWithSurname(page, 'Dela Cruz');
  await newPdsWithSurname(page, 'Santos');

  // The logo goes back to all documents.
  await page.getByRole('link', { name: 'All documents' }).first().click();
  await expect(page).toHaveURL(/\/pds$/);
  await expect(recent(page).getByRole('link', { name: /Dela Cruz/ })).toBeVisible();
  await expect(recent(page).getByRole('link', { name: /Santos/ })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  // Search.
  const search = page.getByRole('searchbox', { name: 'Search documents' });
  await search.fill('santos');
  // The name searched for stays out of the URL.
  await expect(page).toHaveURL(/\/pds$/);
  await expect(recent(page).getByRole('link')).toHaveCount(1);
  await search.fill('');
  await expect(recent(page).getByRole('link')).toHaveCount(2);
  await page.goto('/pds');

  // Rename from the list.
  await page.getByRole('button', { name: /More actions for Santos/ }).click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const name = page.getByRole('textbox', { name: 'Document name' });
  // Typing works at once, with the old name selected.
  await expect(name).toBeFocused();
  await page.keyboard.type('For DepEd', { delay: 30 });
  await page.keyboard.press('Enter');
  await expect(recent(page).getByRole('link', { name: 'For DepEd' })).toBeVisible();

  // Make a copy.
  await page.getByRole('button', { name: /More actions for For DepEd/ }).click();
  await page.getByRole('menuitem', { name: 'Make a copy' }).click();
  await expect(recent(page).getByRole('link', { name: 'For DepEd (copy)' })).toBeVisible();

  // Remove.
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: /More actions for For DepEd \(copy\)/ }).click();
  await page.getByRole('menuitem', { name: 'Remove from this browser' }).click();
  await expect(recent(page).getByRole('link', { name: 'For DepEd (copy)' })).toHaveCount(0);
  await expect(recent(page).getByRole('link')).toHaveCount(2);

  // Open a document from the list.
  await recent(page)
    .getByRole('link', { name: /Dela Cruz/ })
    .click();
  await expect(page).toHaveURL(editorUrl('personal'));
  await expect(page.getByLabel('Surname')).toHaveValue('Dela Cruz');
});

test('rename a document from the editor title', async ({ page }) => {
  await newPdsWithSurname(page, 'Reyes');
  const title = page.getByRole('textbox', { name: 'Document name' });
  await expect(title).toHaveAttribute('placeholder', 'Reyes');
  await title.fill('PDS for DOH');
  await title.press('Enter');
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Document name' })).toHaveValue('PDS for DOH');
  await page.goto('/pds');
  await expect(recent(page).getByRole('link', { name: 'PDS for DOH' })).toBeVisible();
});

test('download a document as a .govtrabaho file from the list', async ({ page }) => {
  await disableNativeFilePickers(page);
  await newPdsWithSurname(page, 'Aquino');
  await page.goto('/pds');
  const row = recent(page).getByRole('listitem').filter({ hasText: 'Aquino' });
  await expect(row).toContainText('No backup file yet');

  await page.getByRole('button', { name: /More actions for Aquino/ }).click();
  await page.getByRole('menuitem', { name: 'Back up to a file…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await expect(dialog.getByLabel('File name')).toHaveValue('PDS_AQUINO');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download file' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('PDS_AQUINO.govtrabaho');
  await expect(dialog).toBeHidden();
  await expect(row).toContainText('Backed up in PDS_AQUINO.govtrabaho');
});

test('old links and unknown documents', async ({ page }) => {
  // No document yet: an old /pds/<step> link goes to the documents page.
  await page.goto('/pds/personal');
  await expect(page).toHaveURL(/\/pds$/);
  await expect(page.getByRole('button', { name: 'New PDS' })).toBeVisible();

  await newPdsWithSurname(page, 'Garcia');
  const url = page.url();
  await page.goto('/pds/family');
  await expect(page).toHaveURL(url.replace(/personal$/, 'family'));

  await page.goto('/pds/d/00000000-0000-4000-8000-000000000000/personal');
  await expect(page.getByRole('heading', { name: 'Document not found' })).toBeVisible();
  await page.getByRole('link', { name: 'All documents' }).last().click();
  await expect(page).toHaveURL(/\/pds$/);
});

test('on a shared computer, the document can be erased from the review step', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');
  await expect(page.getByRole('status').first()).toContainText('Saved on this device');
  await page.goto(page.url().replace(/personal$/, 'review'));

  // Nothing is in a file yet, so the question says the work would be lost.
  let question = '';
  page.once('dialog', (d) => {
    question = d.message();
    void d.accept();
  });
  await page.getByRole('button', { name: 'Finish and erase from this computer' }).click();
  await expect(page).toHaveURL(/\/pds$/);
  expect(question).toContain('they are lost');
  await expect(page.getByText('No documents in this browser yet')).toBeVisible();
  await page.reload();
  await expect(page.getByText('No documents in this browser yet')).toBeVisible();
});
