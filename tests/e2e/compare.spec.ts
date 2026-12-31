import type { Page } from '@playwright/test';
import { sha256Checksum } from '../../src/session/checksum';
import {
  backUpButton,
  disableNativeFilePickers,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  startBlankPds,
  takeFile,
  test,
  viewportWidth,
} from './fixtures';
import { readFile } from 'node:fs/promises';

/** Compare: files side by side. The people are made up. */
interface Upload {
  name: string;
  mimeType: string;
  buffer: Buffer;
}
type Work = { position: string; agency: string; from: string };

test.beforeEach(({ page }) => disableNativeFilePickers(page));

/** Files of several people, made from one the app saved. */
async function peopleFiles(
  page: Page,
  people: Array<{ surname: string; work?: Work[] }>,
): Promise<Upload[]> {
  await startBlankPds(page);
  await page.getByRole('banner').getByRole('button', { name: 'Back up', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  const saved = await takeFile(page, backUpButton(dialog));
  const json = await readFile(await saved.path(), 'utf8');
  return Promise.all(
    people.map(async ({ surname, work = [] }) => {
      const file = JSON.parse(json);
      file.profile.personal.name = {
        surname,
        firstName: 'Alex',
        middleName: '',
        nameExtension: '',
      };
      file.profile.work.items = work.map((w, i) => ({
        id: `w${i}`,
        from: w.from,
        to: '',
        present: true,
        positionTitle: w.position,
        agency: w.agency,
        monthlySalary: null,
        salaryGradeStep: '',
        appointmentStatus: '',
        governmentService: null,
      }));
      file.checksum = await sha256Checksum({ profile: file.profile, assets: file.assets });
      return upload(`${surname}.govtrabaho`, JSON.stringify(file));
    }),
  );
}

const upload = (name: string, content: string): Upload => ({
  name,
  mimeType: 'application/octet-stream',
  buffer: Buffer.from(content),
});

async function addFiles(page: Page, files: Upload[]) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Add files' }).click(),
  ]);
  expect(chooser.isMultiple()).toBe(true);
  await chooser.setFiles(files);
}

async function showSection(page: Page, name: string) {
  if (viewportWidth(page) < 1024)
    await page.getByRole('combobox', { name: 'Show' }).selectOption({ label: name });
  else
    await page
      .getByRole('group', { name: 'Show' })
      .getByRole('button', { name, exact: true })
      .click();
}

const storedDocuments = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        void indexedDB.databases().then(([db]) => {
          const open = indexedDB.open(db!.name!);
          open.onerror = () => reject(open.error!);
          open.onsuccess = () => {
            const all = open.result.transaction('profiles').objectStore('profiles').getAll();
            all.onsuccess = () => {
              open.result.close();
              resolve(JSON.stringify(all.result));
            };
          };
        });
      }),
  );

test('read one part of the form across several files', async ({ page }) => {
  const files = await peopleFiles(page, [
    {
      surname: 'Santos',
      work: [{ position: 'Records Officer', agency: 'City of Manila', from: '2020-02-01' }],
    },
    {
      surname: 'Aquino',
      work: [{ position: 'Budget Analyst', agency: 'Province of Laguna', from: '2018-05-01' }],
    },
    { surname: 'Reyes' },
  ]);
  await page.goto('/');
  await page.locator('#home').getByRole('link', { name: 'Compare' }).click();
  await expect(page).toHaveURL(/\/compare$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Compare' })).toBeVisible();
  await expect(page).toHaveTitle('Compare · GovTrabaho');
  await expectAccessible(page);

  // A damaged file does not stop the others.
  await addFiles(page, [
    ...files,
    upload('Damaged.govtrabaho', files[0]!.buffer.toString().replace('Santos', 'Santoz')),
  ]);
  const columns = page.getByRole('columnheader');
  await expect(columns).toHaveText([/AQUINO, Alex/, /REYES, Alex/, /SANTOS, Alex/]);
  await expect(page.getByRole('status').filter({ hasText: 'Files' })).toHaveText('Files: 3');
  await expect(page.getByRole('alert')).toContainText('Damaged.govtrabaho: The file is damaged');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await showSection(page, 'Work Experience');
  const work = page.locator('[data-row="work"]').getByRole('cell');
  await expect(work).toHaveText([
    /Budget Analyst.*Province of Laguna.*01\/05\/2018 – Present/,
    /Left blank/,
    /Records Officer.*City of Manila.*01\/02\/2020 – Present/,
  ]);
  await expect(page.locator('[data-row="birth"]')).toHaveCount(0);
  await expectNoHorizontalScroll(page);

  // The same file again is pointed out, not added twice.
  await addFiles(page, [files[0]!]);
  await expect(page.getByRole('alert')).toContainText(
    'Santos.govtrabaho: This file is already here.',
  );
  await page.getByRole('button', { name: 'Remove Reyes.govtrabaho' }).click();
  await expect(columns).toHaveCount(2);
  await addFiles(page, [files[2]!]);
  await expect(columns).toHaveCount(3);

  // Nothing is kept: not in storage, and not after a refresh.
  expect(await storedDocuments(page)).not.toMatch(/Santos|Aquino|Reyes/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'See PDS files side by side' })).toBeVisible();
});

test('the names and the items stay in view while scrolling', async ({ page }) => {
  const files = await peopleFiles(
    page,
    ['Abad', 'Bello', 'Cruz', 'Diaz', 'Evangelista', 'Flores', 'Garcia', 'Herrera'].map(
      (surname) => ({ surname }),
    ),
  );
  await page.goto('/compare');
  await addFiles(page, files);
  const table = page.getByRole('region', { name: 'Files side by side' });
  const last = page.getByRole('columnheader', { name: /HERRERA/ });
  await expect(last).toBeAttached();
  await table.evaluate((el) => el.scrollTo(el.scrollWidth, el.scrollHeight));
  const box = (await table.boundingBox())!;
  const name = (await last.boundingBox())!;
  expect(Math.abs(name.y - box.y)).toBeLessThan(3);
  expect(name.x + name.width).toBeLessThanOrEqual(box.x + box.width + 1);
  const item = page
    .locator('[data-row="target"] th')
    .filter({ visible: true })
    .getByText('Position applied for');
  const label = (await item.boundingBox())!;
  expect(label.x).toBeGreaterThanOrEqual(box.x);
  expect(label.x).toBeLessThan(box.x + 40);
  await expectNoHorizontalScroll(page);
});

test('dropped files join the page instead of opening in the editor', async ({ page }) => {
  const files = await peopleFiles(page, [{ surname: 'Santos' }, { surname: 'Reyes' }]);
  await page.goto('/compare');
  await expect(page.getByRole('button', { name: 'Add files' })).toBeVisible();
  const data = await page.evaluateHandle(
    (list) => {
      const transfer = new DataTransfer();
      for (const f of list) transfer.items.add(new File([f.text], f.name));
      return transfer;
    },
    files.map((f) => ({ name: f.name, text: f.buffer.toString() })),
  );
  await page.dispatchEvent('body', 'dragenter', { dataTransfer: data });
  await expect(page.getByTestId('drop-overlay')).toContainText('to compare them');
  await page.dispatchEvent('body', 'drop', { dataTransfer: data });
  await expect(page.getByRole('columnheader')).toHaveCount(2);
  await expect(page).toHaveURL(/\/compare$/);
});

test('a protected file asks for its passphrase, and stops asking after leaving', async ({
  page,
}) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');
  await page.getByRole('banner').getByRole('button', { name: 'Back up', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await dialog.getByLabel('Protect with a passphrase').check();
  await dialog.getByLabel('Passphrase', { exact: true }).fill('correct horse');
  await dialog.getByLabel('Confirm passphrase').fill('correct horse');
  const saved = await takeFile(page, backUpButton(dialog));
  const content = await readFile(await saved.path(), 'utf8');

  await page.goto('/');
  await page.locator('#home').getByRole('link', { name: 'Compare' }).click();
  await addFiles(page, [upload('One.govtrabaho', content)]);
  const question = page.getByRole('dialog', { name: 'This file is protected' });
  await question.getByLabel('Passphrase').fill('wrong');
  await question.getByRole('button', { name: 'Open' }).click();
  await expect(question).toContainText('Wrong passphrase');
  await question.getByLabel('Passphrase').fill('correct horse');
  await question.getByRole('button', { name: 'Open' }).click();
  await expect(page.getByRole('columnheader')).toHaveText([/SANTOS/]);

  await addFiles(page, [upload('Two.govtrabaho', content), upload('Three.govtrabaho', content)]);
  await expect(question).toContainText('Two.govtrabaho');
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
  await expect(question).toHaveCount(0);
});

test("versions of one person's PDS can be told apart", async ({ page }) => {
  const [old, current] = await peopleFiles(page, [
    { surname: 'Santos' },
    {
      surname: 'Santos',
      work: [{ position: 'Records Officer', agency: 'City of Manila', from: '2020-02-01' }],
    },
  ]);
  await page.goto('/compare');
  await addFiles(page, [
    { ...current!, name: 'PDS v10.govtrabaho' },
    { ...old!, name: 'PDS v2.govtrabaho' },
  ]);
  const columns = page.getByRole('columnheader');
  await expect(columns).toHaveText([/SANTOS, Alex.*PDS v2$/, /SANTOS, Alex.*PDS v10$/]);
  await page.getByRole('button', { name: 'Remove PDS v2.govtrabaho' }).click();
  await expect(columns).toHaveText([/PDS v10$/]);

  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/#compare$/);
});

test('several files from the browser’s own picker, with a protected one first', async ({
  page,
}) => {
  const files = await peopleFiles(page, [{ surname: 'Santos' }, { surname: 'Reyes' }]);
  await page.getByRole('banner').getByRole('button', { name: 'Back up', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Back up your PDS' });
  await dialog.getByLabel('Protect with a passphrase').check();
  await dialog.getByLabel('Passphrase', { exact: true }).fill('correct horse');
  await dialog.getByLabel('Confirm passphrase').fill('correct horse');
  const saved = await takeFile(page, backUpButton(dialog));
  const locked = upload('Abad.govtrabaho', await readFile(await saved.path(), 'utf8'));

  // Chrome and Edge on a computer have a picker of their own; it is stubbed here.
  await page.addInitScript(
    (list) =>
      Object.assign(window, {
        showSaveFilePicker: () => undefined,
        showOpenFilePicker: ({ multiple }: { multiple: boolean }) =>
          Promise.resolve(
            (multiple ? list : list.slice(0, 1)).map((f) => ({
              getFile: () => Promise.resolve(new File([f.text], f.name)),
            })),
          ),
      }),
    [locked, ...files].map((f) => ({ name: f.name, text: f.buffer.toString() })),
  );
  await page.goto('/compare');
  await page.getByRole('button', { name: 'Add files' }).click();
  // The others are there while the question about the protected file is open.
  const question = page.getByRole('dialog', { name: 'This file is protected' });
  await expect(question).toContainText('Abad.govtrabaho');
  await expect(page.locator('thead th')).toHaveText([/REYES/, /SANTOS/]);
  await question.getByLabel('Passphrase').fill('correct horse');
  await question.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('thead th')).toHaveCount(3);
});
