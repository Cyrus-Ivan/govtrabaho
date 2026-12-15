import type { Page } from '@playwright/test';
import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  startAt,
  test,
} from './fixtures';

const reference = (page: Page, n: number) =>
  page.getByRole('region', { name: `Reference ${n}`, exact: true });

/** Today in dd/mm/yyyy, the 2026 form's order. */
function today() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

test('fill in references and ID, keep them after reload, and see the date on every page', async ({
  page,
}) => {
  await startAt(page, 9);
  await expect(page.getByRole('heading', { level: 1, name: 'References and ID' })).toBeVisible();

  const people = [
    ['Maria L. Santos', 'Quezon City', '0917 123 4567'],
    ['Jose P. Rizal', 'Calamba, Laguna', 'jose@example.com'],
    ['Ana B. Reyes', 'Pasig City', '(02) 8123 4567'],
  ];
  for (const [i, [name, address, contact]] of people.entries()) {
    const card = reference(page, i + 1);
    await card.getByLabel('Name').fill(name!);
    await card.getByLabel('Office / residential address').fill(address!);
    await card.getByLabel('Contact no. and/or e-mail').fill(contact!);
  }
  await page.getByRole('combobox', { name: 'Government-issued ID' }).fill('Passport');
  await page.getByLabel('ID/License/Passport no.').fill('P1234567A');
  await page.getByLabel('Date of issuance').pressSequentially('15012020');
  await page.getByLabel('Place of issuance').fill('DFA Manila');
  await page.getByRole('button', { name: 'Use today' }).click();
  await expect(page.getByRole('textbox', { name: 'Date accomplished' })).toHaveValue(today());
  await expect(page.getByRole('status').first()).toContainText(/Saved in this browser/);

  await page.reload();
  await expect(reference(page, 3).getByLabel('Name')).toHaveValue('Ana B. Reyes');
  await expect(page.getByLabel('Date of issuance')).toHaveValue('15/01/2020');
  await expect(page.getByRole('textbox', { name: 'Date accomplished' })).toHaveValue(today());
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  const preview = await openPreview(page);
  const dateCells = ['L60:N60', 'J47:M47', 'I50:K50'];
  for (const ref of dateCells) {
    await expect(preview.locator(`[data-value="${ref}"]`)).toHaveText(today());
    await page.getByRole('button', { name: 'Next page' }).filter({ visible: true }).click();
  }
  await expect(preview).toHaveAccessibleName(/Page 4 of 4/);
  await expect(preview.locator('[data-value="F64:I64"]')).toHaveText(today());
  await expect(preview.locator('[data-value="A52:E52"]')).toHaveText('Maria L. Santos');
  await expect(preview.locator('[data-value="G53:I53"]')).toHaveText('jose@example.com');
  await expect(preview.locator('[data-value="D61"]')).toHaveText('Passport');
  await expect(preview.locator('[data-value="D64:D65"]')).toHaveText('15/01/2020, DFA Manila');
});

test('a contact that is not a phone number or e-mail is flagged', async ({ page }) => {
  await startAt(page, 9);
  const contact = reference(page, 1).getByLabel('Contact no. and/or e-mail');
  await contact.fill('call me');
  await contact.blur();
  await expect(
    reference(page, 1).getByText(/Use a phone number or an e-mail address/),
  ).toBeVisible();
  await expectAccessible(page);
});
