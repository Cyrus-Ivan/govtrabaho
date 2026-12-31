import type { Page } from '@playwright/test';
import { expect, expectAccessible, expectNoHorizontalScroll, isNarrow, test } from './fixtures';

/** Use a header link: in the bar from 1024px, otherwise from the menu. */
async function headerLink(page: Page, name: string) {
  if (isNarrow(page)) {
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('menuitem', { name }).click();
  } else {
    await page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name }).click();
  }
}

/** The section sits right under the sticky header. */
async function expectSectionAtTop(page: Page, id: string) {
  // Coming from another page, the landing page is not there yet.
  await expect(page.locator(`#${id}`)).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate((id) => {
        const header = document.querySelector('header')!.getBoundingClientRect().bottom;
        return Math.round(document.getElementById(id)!.getBoundingClientRect().top - header);
      }, id),
    )
    .toBe(0);
}

test('the first section fills the screen, and header links scroll to their sections', async ({
  page,
}) => {
  await page.goto('/');
  const viewport = page.viewportSize()!.height;
  const home = await page.locator('#home').boundingBox();
  expect(Math.round(home!.y + home!.height)).toBe(viewport);

  for (const [name, id] of [
    ['PDS & WES Builder', 'builder'],
    ['Compare', 'compare'],
    ['Help', 'help'],
    ['About', 'about'],
    ['Privacy', 'privacy'],
  ] as const) {
    await headerLink(page, name);
    await expectSectionAtTop(page, id);
  }

  // The logo and name go back to the first section.
  await page.getByRole('banner').getByRole('link', { name: 'GovTrabaho' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('Compare opens from the landing page, not from the builder', async ({ page }) => {
  for (const [section, name] of [
    ['#home', 'Compare'],
    ['#compare', 'Open Compare'],
  ] as const) {
    await page.goto('/');
    await page.locator(section).getByRole('link', { name }).click();
    await expect(page).toHaveURL(/\/compare$/);
    await expect(page.getByRole('button', { name: 'Add files' })).toBeVisible();
  }
  await page.goto('/pds');
  await expect(page.getByRole('button', { name: 'New PDS' })).toBeVisible();
  await expect(page.getByRole('link', { name: /compare/i })).toHaveCount(0);
});

test('the hero shows its artwork on wide screens only, and phones do not download it', async ({
  page,
}) => {
  const images: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.webp')) images.push(r.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  const form = page.locator('#home picture').first();
  if (isNarrow(page)) {
    await expect(form).toBeHidden();
    expect(images).toEqual([]);
  } else {
    await expect(form).toBeVisible();
    expect(new Set(images).size).toBe(2);
  }
  await expectNoHorizontalScroll(page);
});

test('the page stops where the reader scrolls to', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no mouse wheel');
  await page.goto('/');
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 150);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(150);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(150);
});

test('help page lists all topics and leads back to the help section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'See all help topics' }).click();
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
  await page.getByText('Do I need an account?').click();
  await expect(page.getByText('There is no sign-up and no login.')).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/#help$/);
  await expectSectionAtTop(page, 'help');
});

test('about and privacy pages have the site header and a way back', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1, name: 'About GovTrabaho' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Source code on GitHub/ })).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Site' }).or(page.getByRole('button', { name: 'Menu' })),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expectSectionAtTop(page, 'about');

  await page.goto('/privacy');
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expectSectionAtTop(page, 'privacy');
});

test('settings in the site header; the notice strip only on the landing page', async ({ page }) => {
  await page.goto('/');
  const notice = page.getByText('Free and open-source · Your data stays in your browser');
  await expect(notice).toBeVisible();

  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('menuitemradio')).toHaveText(['English', 'Filipino']);
  await page.getByRole('menuitemradio', { name: 'English' }).click();
  await expectAccessible(page);

  await page.goto('/help');
  await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test('a menu tapped before the app has started opens when it is ready', async ({ page }) => {
  for (const [path, menu, item] of [
    ['/', 'settings', 'English'],
    ['/fil/help', 'settings', 'English'],
    ...(isNarrow(page) ? [['/fil/about', 'site', 'Privacy']] : []),
  ]) {
    // Hold the app back until the tap.
    let start = () => {};
    const tapped = new Promise<void>((resolve) => (start = resolve));
    await page.route('**/assets/index-*.js', async (route) => {
      await tapped;
      await route.continue();
    });
    await page.goto(path, { waitUntil: 'commit' });
    await expect(page.getByRole('banner').getByRole('button')).toHaveCount(0);
    await page.locator(`[data-menu=${menu}]`).click();
    start();
    await expect(page.getByRole('menu').getByText(item, { exact: true })).toBeVisible();
    await page.unroute('**/assets/index-*.js');
  }

  // Only that once: a menu closed by the visitor stays closed.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test.describe('on a device in dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('the site stays light, also for visitors who once chose dark', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('govtrabaho:prefs:v1', JSON.stringify({ theme: 'dark' })),
    );
    const expectLight = async () => {
      await expect(page.locator('html')).not.toHaveClass(/dark/);
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(247, 247, 248)');
    };
    // Before the app starts, then with it.
    await page.route('**/assets/index-*.js', (route) => route.abort());
    await page.goto('/');
    await expectLight();
    await page.unroute('**/assets/index-*.js');
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    await expectLight();
  });
});
