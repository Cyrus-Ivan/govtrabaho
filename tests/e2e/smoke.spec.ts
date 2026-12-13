import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const isNarrow = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious,
    JSON.stringify(
      serious.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      null,
      2,
    ),
  ).toEqual([]);
}

test('landing page renders, fits the screen, and is accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Fill out your PDS');
  await expect(
    page.getByText('Not affiliated with the Civil Service Commission').first(),
  ).toBeAttached();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('start a PDS, autosave to this device, and restore after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await expect(page).toHaveURL(/\/pds\/personal$/);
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
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await expect(page).toHaveURL(/\/pds\/personal$/);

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

  await expect(page).toHaveURL(/\/pds\/work$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Work experience' })).toBeVisible();

  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(page).toHaveURL(/\/pds\/voluntary$/);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/pds\/work$/);
  await expectNoHorizontalScroll(page);
});

test('part progress bars fill as sections are filled in', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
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
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByLabel('Surname').fill('Santos');

  await page.getByRole('button', { name: /Form version/ }).click();
  await page.getByRole('menuitemradio', { name: /Revised 2017/ }).click();
  await expect(
    page.getByRole('button', { name: /Form version: CS Form No\. 212, Revised 2017/ }),
  ).toBeVisible();
  await expect(page.getByLabel('Surname')).toHaveValue('Santos');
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
