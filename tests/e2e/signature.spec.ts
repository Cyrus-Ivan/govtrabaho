import { readFile } from 'node:fs/promises';
import type { Locator, Page } from '@playwright/test';
import {
  closePreview,
  expect,
  expectAccessible,
  expectNoHorizontalScroll,
  openPreview,
  previewDialog,
  startAt,
  takeFile,
  test,
} from './fixtures';

/** A small landscape PNG "photo" drawn in the browser (so the test needs no image files). */
async function generatedPng(page: Page): Promise<Buffer> {
  const b64 = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 360;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#3b6';
    ctx.beginPath();
    ctx.ellipse(240, 150, 70, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#246';
    ctx.fillRect(140, 250, 200, 110);
    return c.toDataURL('image/png').split(',')[1]!;
  });
  return Buffer.from(b64, 'base64');
}

async function expectLoaded(img: Locator) {
  await expect(img).toBeVisible();
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
    .toBe(true);
}

/** Opens the preview on page 4 and checks the photo and signature are drawn there. */
async function expectImagesOnPage4(page: Page) {
  const preview = await openPreview(page, 4);
  await expectLoaded(preview.locator('img[data-image="photo"]'));
  await expectLoaded(preview.locator('img[data-image="F60:I62"]'));
  await closePreview(page);
}

test('add a cropped photo and a drawn e-signature, see them on page 4, and keep them after reload', async ({
  page,
}) => {
  await startAt(page, 10);
  await expect(page.getByRole('heading', { level: 1, name: 'Photo and Signature' })).toBeVisible();
  // Camera: never opened in tests; the button is there (live camera or the capture input).
  await expect(page.getByRole('button', { name: 'Take a photo' })).toBeVisible();

  // Photo: upload, move and zoom in the crop frame, save.
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Upload a photo' }).click();
  await (
    await chooser
  ).setFiles({ name: 'me.png', mimeType: 'image/png', buffer: await generatedPng(page) });
  const frame = page.getByRole('group', { name: /Photo crop frame/ });
  await expect(frame).toBeVisible();
  const zoom = page.getByRole('slider', { name: 'Zoom' });
  await expect(zoom).toBeEnabled();
  await frame.focus();
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await page.keyboard.press('ArrowLeft');
  expect(Number(await zoom.inputValue())).toBeGreaterThan(1.1);
  const fb = (await frame.boundingBox())!;
  await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2);
  await page.mouse.down();
  await page.mouse.move(fb.x + fb.width / 2 + 20, fb.y + fb.height / 2 + 10, { steps: 4 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Use this photo' }).click();
  await expect(page.getByText('Photo saved.')).toBeAttached();
  await expectLoaded(page.getByRole('img', { name: 'Your ID photo' }));

  // Signature: draw with the mouse, save.
  const pad = page.getByTestId('signature-pad');
  await pad.scrollIntoViewIfNeeded();
  const pb = (await pad.boundingBox())!;
  await page.mouse.move(pb.x + 30, pb.y + 110);
  await page.mouse.down();
  for (const [dx, dy] of [
    [50, 60],
    [90, 120],
    [130, 70],
    [170, 130],
    [210, 90],
  ] as const)
    await page.mouse.move(pb.x + dx, pb.y + dy, { steps: 5 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Save signature' }).click();
  await expect(page.getByText('Signature saved.')).toBeAttached();
  await expectLoaded(page.getByRole('img', { name: 'Your signature' }));
  await expect(page.getByRole('button', { name: 'Remove photo' })).toBeVisible();

  await expectImagesOnPage4(page);

  await page.reload();
  await expectLoaded(page.getByRole('img', { name: 'Your ID photo' }));
  await expectLoaded(page.getByRole('img', { name: 'Your signature' }));
  await expectImagesOnPage4(page);

  await expectNoHorizontalScroll(page);
  await expectAccessible(page);

  // Every export can read the pictures under the live site's security policy.
  await openPreview(page, 4);
  for (const [option, pictures] of [
    ['PDS - PDF document (.pdf)', /\/Subtype\s*\/Image/],
    ['PDS - Official Excel workbook (.xlsx)', /xl\/media\//],
    ['WES - Word document (.docx)', /word\/media\//],
  ] as const) {
    await previewDialog(page).getByRole('button', { name: 'Export' }).click();
    await page.getByRole('menuitem', { name: option }).click();
    const file = await takeFile(page, page.getByRole('button', { name: 'Export anyway' }));
    expect(await readFile(await file.path(), 'latin1')).toMatch(pictures);
  }
});

test('the signature pad is labelled and offers upload as the keyboard alternative', async ({
  page,
}) => {
  await startAt(page, 10);
  await expect(page.getByRole('img', { name: 'Signature pad' })).toBeVisible();
  await expect(page.getByText(/Using a keyboard\? Upload a picture/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save signature' })).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Upload a picture of your signature' }),
  ).toBeEnabled();
  await expectNoHorizontalScroll(page);
  await expectAccessible(page);
});

test('a drawn signature is kept when leaving the section without pressing Save signature', async ({
  page,
}) => {
  await startAt(page, 10);
  const draw = async () => {
    const pad = page.getByTestId('signature-pad');
    await pad.scrollIntoViewIfNeeded();
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + 90);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, box.y + 50, { steps: 8 });
    await page.mouse.up();
  };
  const next = page.getByRole('button', { name: /Save & continue|Go to review/ });
  const image = page.getByRole('img', { name: 'Your signature' });

  await draw();
  await next.click();
  await page.goBack();
  await expectLoaded(image);
  const first = await image.getAttribute('src');

  // Cancel really cancels: the first signature stays.
  await page.getByRole('button', { name: 'Replace signature' }).click();
  await draw();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(image).toHaveAttribute('src', first!);
});
