import type { Page } from '@playwright/test';
import { expect, expectAccessible, expectNoHorizontalScroll, test } from './fixtures';

const width = (page: Page) => page.viewportSize()?.width ?? 0;

async function openEducation(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my PDS' }).click();
  await page.getByRole('button', { name: 'Save & continue' }).click();
  await page.getByRole('button', { name: 'Save & continue' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Educational background' }),
  ).toBeVisible();
}

async function addSchool(
  page: Page,
  level: string,
  school: {
    name: string;
    course: string;
    from: string;
    to: string;
    graduated?: string;
    units?: string;
  },
) {
  const region = page.getByRole('region', { name: level, exact: true });
  await region
    .getByRole('button', { name: new RegExp(`^Add (another )?${level.toLowerCase()}`) })
    .click();
  const card = region.getByRole('listitem').last();
  await card.getByLabel('Name of school').fill(school.name);
  await card.getByLabel('Basic education, degree or course').fill(school.course);
  await card.getByLabel('Attended from (year)').fill(school.from);
  await card.getByLabel('Attended to (year)').fill(school.to);
  if (school.graduated) await card.getByLabel('Year graduated').fill(school.graduated);
  if (school.units) await card.getByLabel('Highest level or units earned').fill(school.units);
}

test('fill out Section III, keep it after reload, and see it in the preview', async ({ page }) => {
  await openEducation(page);
  await addSchool(page, 'Elementary', {
    name: 'Rizal Elementary School',
    course: 'PRIMARY EDUCATION',
    from: '1996',
    to: '2002',
    graduated: '2002',
  });
  await addSchool(page, 'Secondary', {
    name: 'Manila Science High School',
    course: 'HIGH SCHOOL',
    from: '2002',
    to: '2006',
    graduated: '2006',
  });
  await addSchool(page, 'College', {
    name: 'University of the Philippines Diliman',
    course: 'BACHELOR OF SCIENCE IN PSYCHOLOGY',
    from: '2006',
    to: '2008',
    units: '72 units',
  });
  await expect(page.getByRole('status').first()).toContainText(/Saved on this device/);

  await page.reload();
  const college = page.getByRole('region', { name: 'College', exact: true });
  await expect(college.getByLabel('Highest level or units earned')).toHaveValue('72 units');
  await expect(
    page.getByRole('region', { name: 'Elementary', exact: true }).getByLabel('Year graduated'),
  ).toHaveValue('2002');
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  if (width(page) < 640) await page.getByRole('tab', { name: 'Preview' }).click();
  else if (width(page) < 1280) await page.getByRole('button', { name: 'Preview' }).click();
  const preview = page.getByTestId('preview-page').filter({ visible: true });
  await expect(preview.locator('[data-value="D54:F54"]')).toHaveText('Rizal Elementary School');
  await expect(preview.locator('[data-value="L57"]')).toHaveText('72 units');
  await expect(preview.locator('[data-value="D56:F56"]')).toHaveText('N/A');
});

test('a second school for a level is noted as going to a continuation sheet', async ({ page }) => {
  await openEducation(page);
  await addSchool(page, 'College', {
    name: 'School A',
    course: 'AB ECONOMICS',
    from: '2006',
    to: '2008',
    units: '36 units',
  });
  await addSchool(page, 'College', {
    name: 'School B',
    course: 'AB ECONOMICS',
    from: '2008',
    to: '2011',
    graduated: '2011',
  });
  const college = page.getByRole('region', { name: 'College', exact: true });
  await expect(college.getByText(/continuation sheet \(C6\)/)).toBeVisible();
  await expectAccessible(page);
});
