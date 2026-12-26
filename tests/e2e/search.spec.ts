import { expect, expectNoHorizontalScroll, openMenuTab, startBlankPds, test } from './fixtures';

const PAGES = [
  ['/', 'en', 'Apply for government jobs with less hassle'],
  ['/help', 'en', 'Help'],
  ['/about', 'en', 'About GovTrabaho'],
  ['/privacy', 'en', 'Privacy'],
  ['/fil', 'fil', 'Mag-apply sa trabaho sa gobyerno nang mas madali'],
  ['/fil/help', 'fil', 'Tulong'],
] as const;

test.describe('without JavaScript, as many search engines see it', () => {
  test.use({ javaScriptEnabled: false });

  for (const [path, lang, heading] of PAGES)
    test(`${path} has its text and its own address`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      expect(new URL(canonical!).pathname).toBe(path);
      await expect(page.locator('link[hreflang]')).toHaveCount(3);
    });
});

test('a Filipino address shows Filipino, keeps it, and leaves for English', async ({ page }) => {
  await page.goto('/fil/help');
  await expect(page.getByRole('heading', { level: 1, name: 'Tulong' })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1, name: /Tungkol/ })).toBeVisible();

  await page.goto('/fil/help');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('menuitem', { name: 'Wika' }).click();
  await page.getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/help$/);
  await expect(page).not.toHaveURL(/\/fil\//);
  await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
});

test('nothing wrong shows before the app has started', async ({ page }) => {
  await startBlankPds(page);
  const editor = page.url();
  await openMenuTab(page, 'Settings');
  await page.getByRole('menuitemradio', { name: 'Dark' }).click();
  await openMenuTab(page, 'Settings').catch(() => undefined);
  await page.getByRole('menuitemradio', { name: 'Filipino' }).click();

  // Hold the app back, to see what the visitor sees in the meantime.
  await page.route('**/assets/index-*.js', (route) => route.abort());
  await page.goto('/help');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('#root')).toBeHidden();
  await page.goto(editor);
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden();
});
