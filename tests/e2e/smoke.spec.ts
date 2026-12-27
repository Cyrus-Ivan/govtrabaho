import {
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  isNarrow,
  test,
  startBlankPds,
  newPds,
  editorUrl,
  openPreview,
  closePreview,
  openMenuTab,
  switchVersion,
} from './fixtures';

test('landing page renders, fits the screen, and is accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('government jobs');
  await expect(page.getByRole('heading', { level: 2, name: 'PDS & WES Builder' })).toBeVisible();
  await expect(
    page.locator('#home').getByText('Not affiliated with the Civil Service Commission'),
  ).toBeInViewport();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  // Landing → documents page → editor.
  await page.getByRole('main').getByRole('link', { name: 'Open PDS Builder' }).first().click();
  await expect(page).toHaveURL(/\/pds$/);
  await newPds(page);
  await expect(page).toHaveURL(editorUrl('personal'));
});

test('start a PDS, autosave in this browser, and restore after reload', async ({ page }) => {
  await startBlankPds(page);
  await expect(page).toHaveURL(editorUrl('personal'));
  await expect(page.getByRole('heading', { level: 1, name: 'Personal information' })).toBeVisible();

  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juan');
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await page.reload();
  await expect(page.getByLabel('Surname')).toHaveValue('Dela Cruz');
  await expect(page.getByLabel('First name')).toHaveValue('Juan');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('navigate between wizard sections at every screen size', async ({ page }) => {
  await startBlankPds(page);
  await expect(page).toHaveURL(editorUrl('personal'));

  const nav = isNarrow(page)
    ? (await page.getByRole('button', { name: /Part 1 of 5: About you/ }).click(),
      page.getByRole('dialog', { name: 'Sections' }))
    : page.getByRole('navigation', { name: 'Sections' });

  // Only the part being worked on is expanded; others open on demand.
  await expect(nav.getByRole('link', { name: 'Family background' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Work experience' })).toHaveCount(0);
  const experience = nav.getByRole('button', { name: /Experience/ });
  await expect(experience).toHaveAttribute('aria-expanded', 'false');
  await experience.click();
  await expect(experience).toHaveAttribute('aria-expanded', 'true');
  await nav.getByRole('link', { name: 'Work experience' }).click();

  await expect(page).toHaveURL(editorUrl('work'));
  await expect(page.getByRole('heading', { level: 1, name: 'Work experience' })).toBeVisible();

  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(page).toHaveURL(editorUrl('voluntary'));
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(editorUrl('work'));
  await expectNoHorizontalScroll(page);
});

test('part progress bars fill as sections are filled in', async ({ page }) => {
  await startBlankPds(page);
  const nav = isNarrow(page)
    ? (await page.getByRole('button', { name: /Part 1 of 5/ }).click(),
      page.getByRole('dialog', { name: 'Sections' }))
    : page.getByRole('navigation', { name: 'Sections' });
  const about = nav.getByRole('progressbar', { name: /About you/ });
  await expect(about).toHaveAttribute('aria-valuenow', '0');
  if (isNarrow(page)) await page.keyboard.press('Escape');

  await page.getByLabel('Surname').fill('Dela Cruz');
  await page.getByLabel('First name').fill('Juan');
  if (isNarrow(page)) await page.getByRole('button', { name: /Part 1 of 5/ }).click();
  // Personal information: 2 of 13 items → 15%; About you averages it with Family (0%) → 8%.
  await expect(about).toHaveAttribute('aria-valuenow', '8');
  await expect(nav.getByRole('progressbar', { name: /Experience/ })).toHaveAttribute(
    'aria-valuenow',
    '0',
  );
  await expectAccessible(page);
});

test('switch the PDS version without losing data', async ({ page }) => {
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Santos');

  await switchVersion(page, /Revised 2017/);
  await expect(page.getByLabel('Surname')).toHaveValue('Santos');
  await openMenuTab(page, 'Version');
  await expect(page.getByRole('menuitemradio', { name: /Revised 2017/ })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.keyboard.press('Escape');
  const preview = await openPreview(page);
  await expect(preview).toHaveAccessibleName(/Revised 2017/);
  await closePreview(page);
});

test('the header: logo and document name, then file status, Export and the menu', async ({
  page,
}) => {
  await startBlankPds(page);
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: 'All documents' })).toBeVisible();
  await expect(header.getByRole('textbox', { name: 'Document name' })).toBeVisible();
  await expect(header.getByRole('button', { name: 'Export', exact: true })).toBeVisible();
  await expect(header.getByRole('button', { name: 'File', exact: true })).toHaveCount(0);

  // The menu's toggles switch what it shows, and the menu stays open.
  await openMenuTab(page, 'File');
  const toggles = page
    .getByRole('menu')
    .getByRole('menuitemradio', { name: /^(File|Version|Settings)$/ });
  await expect(toggles).toHaveText(['File', 'Version', 'Settings']);
  await expect(page.getByRole('menuitem', { name: 'Back up to a file…' })).toBeVisible();
  await page.getByRole('menuitemradio', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Back up to a file…' })).toHaveCount(0);
  await expect(page.getByRole('menuitemradio', { name: 'English' })).toBeChecked();
  await page.getByRole('menuitemradio', { name: 'English' }).click();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

/** Cloudflare Worker Previews (staging) ignore the single-page-app fallback; see public/_redirects. */
const isPreview = /^https:\/\/[^/]+-govtrabaho\.govtrabaho\.workers\.dev/.test(
  process.env.PLAYWRIGHT_BASE_URL ?? '',
);

test('unknown pages show a 404', async ({ page }) => {
  if (!isPreview) {
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }
  await page.goto('/pds/not-a-step');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('privacy page explains data handling', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await expect(page.getByText(/We do not use cookies/)).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('the browser tab names the page, never the applicant', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('GovTrabaho: Free PDS and Work Experience Sheet builder');
  await page.goto('/help');
  await expect(page).toHaveTitle('Help · GovTrabaho');
  await startBlankPds(page);
  await page.getByLabel('Surname').fill('Dela Cruz');
  await expect(page).toHaveTitle('Personal information · GovTrabaho');
  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(page).toHaveTitle('Family background · GovTrabaho');
});
