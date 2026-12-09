import { expect, test } from '@playwright/test';

const lessons = [
  ['quadrics', 'Quadric surfaces'],
  ['conics-cone', 'Conics from a cone'],
  ['diagonalize-conic', 'Diagonalize a conic'],
  ['homogeneous-coordinates', 'Homogeneous coordinates'],
  ['projective-plane', 'The projective plane'],
  ['cross-ratio', 'The cross-ratio'],
  ['projective-conic', 'One conic, three affine views'],
  ['hyperbolic-models', 'Three models, one hyperbolic plane'],
  ['hyperbolic-distance', 'Distance, midpoints, and circles'],
  ['hyperbolic-isometries', 'Elliptic, parabolic, hyperbolic'],
  ['hyperbolic-lines', 'A world without the parallel postulate'],
] as const;

const videoRoutes = [
  'homogeneous-coordinates',
  'projective-plane',
  'cross-ratio',
  'projective-conic',
  'hyperbolic-models',
  'hyperbolic-distance',
  'hyperbolic-isometries',
  'hyperbolic-lines',
] as const;

for (const [route, title] of lessons) {
  test(`${title} renders on a fresh load`, async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    await page.goto(`/#/lesson/${route}`);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByText('Try this', { exact: true })).toBeVisible();
    await expect(page.getByTestId('exercise-set')).toBeVisible();
    await expect(page.getByTestId('exercise-set').locator('fieldset')).toHaveCount(2);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
}

test('home lists ten core lessons in order plus the optional hyperbolic foundation', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByText(/Ten core lessons and one optional foundation/)).toBeVisible();
  for (const [route] of lessons) {
    await expect(page.locator(`a[href="#/lesson/${route}"]`).last()).toBeVisible();
  }
  const projective = page.getByTestId('track-projective').getByTestId('core-lessons').getByRole('link');
  await expect(projective).toHaveCount(4);
  for (const [index, route] of ['homogeneous-coordinates', 'projective-plane', 'cross-ratio', 'projective-conic'].entries()) {
    await expect(projective.nth(index)).toHaveAttribute('href', `#/lesson/${route}`);
  }
  const hyperbolic = page.getByTestId('track-hyperbolic');
  const hyperbolicCore = hyperbolic.getByTestId('core-lessons').getByRole('link');
  await expect(hyperbolicCore).toHaveCount(3);
  for (const [index, route] of ['hyperbolic-models', 'hyperbolic-distance', 'hyperbolic-isometries'].entries()) {
    await expect(hyperbolicCore.nth(index)).toHaveAttribute('href', `#/lesson/${route}`);
  }
  await expect(hyperbolic.getByText('Optional foundation', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: /Diagonalize a conic Rotate axes/ }).click();
  await expect(page).toHaveURL(/diagonalize-conic/);
  await expect(page.getByRole('heading', { level: 1, name: 'Diagonalize a conic' })).toBeVisible();
  await page.getByRole('link', { name: '← All tracks' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Abstract geometry,');
  for (const [route, title] of lessons.filter(([route]) => route.startsWith('hyperbolic'))) {
    await page.goto(`/#/lesson/${route}`);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  expect(pageErrors).toEqual([]);
});

test('diagonalize button eliminates the cross term', async ({ page }) => {
  await page.goto('/#/lesson/diagonalize-conic');
  await expect(page.getByTestId('rotated-xy')).toContainText('1.600');
  await page.getByRole('button', { name: 'Diagonalize', exact: true }).click();
  await expect(page.getByTestId('rotated-xy')).toContainText('0.000');
});

test('parallel vertical lines share [0:1:0] and P is draggable', async ({ page }) => {
  await page.goto('/#/lesson/homogeneous-coordinates');
  const angle = page.locator('input[type="range"]').first();
  await angle.focus();
  await angle.press('End');
  await expect(page.getByTestId('infinity-point')).toContainText('[0.00 : 1.00 : 0]');
  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Canvas has no bounding box');
  const scale = Math.min(box.width / 11, (box.height - 88) / 7);
  const x = box.x + box.width / 2 + 1.4 * scale;
  const y = box.y + (box.height - 88) / 2 - scale;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 65, y + 35, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByTestId('same-point')).not.toContainText('[1.40 : 1.00 : 1]');
});

test('changing infinity switches the affine conic type', async ({ page }) => {
  await page.goto('/#/lesson/projective-conic');
  await expect(page.getByTestId('affine-type')).toContainText('ellipse');
  await page.getByRole('button', { name: 'Tangent → parabola' }).click();
  await expect(page.getByTestId('affine-type')).toContainText('parabola');
  await page.getByRole('button', { name: 'Two intersections → hyperbola' }).click();
  await expect(page.getByTestId('affine-type')).toContainText('hyperbola');
});

test('harmonic preset has cross-ratio minus one', async ({ page }) => {
  await page.goto('/#/lesson/cross-ratio');
  await page.getByRole('button', { name: 'Harmonic preset' }).click();
  await expect(page.getByText('-1.000000', { exact: true }).first()).toBeVisible();
});

test('exercises reveal answers and explain both incorrect and correct choices', async ({ page }) => {
  await page.goto('/#/lesson/diagonalize-conic');
  const exercise = page.getByTestId('exercise-eigenvalues');
  await exercise.getByRole('radio', { name: 'B. 3 and 3' }).check();
  await expect(page.getByTestId('answer-eigenvalues')).toContainText('The correct answer is A');
  await expect(page.getByTestId('answer-eigenvalues')).toContainText('trace is 6');
  await exercise.getByRole('radio', { name: 'A. 2 and 4' }).check();
  await expect(page.getByTestId('answer-eigenvalues')).toContainText('Correct.');
  await page.getByTestId('exercise-rotation-invariants').getByRole('radio', { name: 'B. The trace and determinant of its matrix' }).check();
  await expect(page.getByTestId('answer-rotation-invariants')).toContainText('similarity transformation');
});

test('ruled quadrics expose both straight-line families', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/#/lesson/quadrics');
  await page.getByRole('button', { name: 'Hyperboloid I', exact: true }).click();
  await page.getByRole('button', { name: 'Show both ruling families', exact: true }).click();
  await expect(page.getByTestId('ruling-note')).toContainText('two straight-line families');
  await page.getByRole('button', { name: 'Hyperbolic paraboloid', exact: true }).click();
  await expect(page.getByTestId('ruling-note')).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('projective plane construction identifies antipodes and twists the strip', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/#/lesson/projective-plane');
  await page.getByRole('button', { name: 'Build RP²', exact: true }).click();
  await expect(page.getByTestId('quotient-rule')).toContainText('x ∼ −x');
  await page.getByRole('button', { name: '2 · Disk', exact: true }).click();
  await expect(page.getByTestId('quotient-rule')).toContainText('u ∼ −u');
  await page.getByRole('button', { name: '3 · Möbius band', exact: true }).click();
  await expect(page.getByTestId('quotient-rule')).toContainText('(0,t) ∼ (π,−t)');
  await page.locator('input[type="range"]').focus();
  await page.locator('input[type="range"]').press('End');
  await expect(page.getByTestId('construction-note')).toContainText('half-twist');
  expect(pageErrors).toEqual([]);
});

test('hyperbolic diameter moves through all three line relations', async ({ page }) => {
  await page.goto('/#/lesson/hyperbolic-lines');
  await expect(page.getByTestId('line-relation')).toContainText('intersecting');
  await page.getByRole('button', { name: 'Limiting · 60°' }).click();
  await expect(page.getByTestId('line-relation')).toContainText('asymptotic');
  await page.getByRole('button', { name: 'Ultraparallel · 90°' }).click();
  await expect(page.getByTestId('line-relation')).toContainText('ultraparallel');
});

test('the same point converts among all three hyperbolic models', async ({ page }) => {
  await page.goto('/#/lesson/hyperbolic-models');
  await expect(page.getByTestId('poincare-point')).toContainText('(0.250, 0.350)');
  await page.getByRole('button', { name: 'Klein disk', exact: true }).click();
  await expect(page.getByTestId('klein-point')).toContainText('(0.422, 0.591)');
  await page.getByRole('button', { name: 'Upper half-plane', exact: true }).click();
  await expect(page.getByTestId('poincare-point')).toContainText('(0.250, 0.350)');
  await page.getByRole('button', { name: 'Poincaré disk', exact: true }).click();
  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Canvas has no bounding box');
  const scale = Math.min(box.width * 0.4, box.height * 0.4);
  const x = box.x + box.width / 2 + 0.25 * scale;
  const y = box.y + box.height / 2 - 8 - 0.35 * scale;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 45, y - 25, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByTestId('poincare-point')).not.toContainText('(0.250, 0.350)');
});

test('hyperbolic distance gives a geometric-mean midpoint and two circle centers', async ({ page }) => {
  await page.goto('/#/lesson/hyperbolic-distance');
  await expect(page.getByTestId('distance-value')).toContainText('1.3863');
  await expect(page.getByTestId('midpoint-value')).toContainText('1.0000');
  await page.getByRole('button', { name: 'Hyperbolic circle', exact: true }).click();
  await expect(page.getByTestId('euclidean-center')).toContainText('1.1465');
});

test('isometry controls expose fixed points and translation length', async ({ page }) => {
  await page.goto('/#/lesson/hyperbolic-isometries');
  await expect(page.getByTestId('isometry-fixed')).toContainText('i only');
  await page.getByRole('button', { name: 'Parabolic · translate' }).click();
  await expect(page.getByTestId('isometry-fixed')).toContainText('∞ only');
  await page.getByRole('button', { name: 'Hyperbolic · dilate' }).click();
  await expect(page.getByTestId('isometry-fixed')).toContainText('0 and ∞');
  await expect(page.getByTestId('translation-length')).toContainText('0.6931');
});

test('all eight video lessons bundle MP4 media and default Chinese subtitles', async ({ page }) => {
  for (const route of videoRoutes) {
    await page.goto(`/#/lesson/${route}`);
    const video = page.getByTestId(`video-${route}`);
    await expect(video).toBeVisible();
    await expect(video.locator('track[kind="subtitles"][srclang="zh-Hans"][default]')).toHaveCount(1);
    await page.getByText('Read the bilingual transcript / 阅读双语字幕').click();
    await expect(page.locator('details p').last()).toBeVisible();
    const response = await page.request.get(`/videos/${route}.zh.vtt`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('WEBVTT');
    const videoResponse = await page.request.get(`/videos/${route}.mp4`);
    expect(videoResponse.status()).toBe(200);
    expect(videoResponse.headers()['content-type']).toContain('video/mp4');
  }
});

test('all narrations play for 2–3 minutes and activate Chinese subtitle cues', async ({ page }) => {
  for (const route of videoRoutes) {
    await page.goto(`/#/lesson/${route}`);
    const video = page.getByTestId(`video-${route}`);
    await video.evaluate(async (element: HTMLVideoElement) => {
      element.muted = true;
      await element.play();
    });
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.3);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.textTracks[0].activeCues?.length ?? 0)).toBeGreaterThan(0);
    expect(await video.evaluate((element: HTMLVideoElement) => element.textTracks[0].mode)).toBe('showing');
    expect(await video.evaluate((element: HTMLVideoElement) => element.duration)).toBeGreaterThanOrEqual(120);
    expect(await video.evaluate((element: HTMLVideoElement) => element.duration)).toBeLessThanOrEqual(180);
    await video.evaluate((element: HTMLVideoElement) => element.pause());
  }
});

test('all video lessons fit a narrow mobile viewport', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of videoRoutes) {
    await page.goto(`/#/lesson/${route}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const canvas = page.locator('canvas');
    const canvasBox = await canvas.boundingBox();
    if (!canvasBox) throw new Error('Canvas has no bounding box');
    expect(canvasBox.x).toBeGreaterThanOrEqual(0);
    expect(canvasBox.x + canvasBox.width).toBeLessThanOrEqual(391);
    const video = page.getByTestId(`video-${route}`);
    const videoBox = await video.boundingBox();
    if (!videoBox) throw new Error('Video has no bounding box');
    expect(videoBox.x).toBeGreaterThanOrEqual(0);
    expect(videoBox.x + videoBox.width).toBeLessThanOrEqual(391);
    await page.getByText('Read the bilingual transcript / 阅读双语字幕').click();
    await expect(page.locator('details p').last()).toBeVisible();
    await page.getByTestId('exercise-set').locator('input[type="radio"]').first().check();
    await expect(page.getByTestId('exercise-set').locator('[data-testid^="answer-"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`${route}-mobile.png`), fullPage: true });
  }
});

test('documentation screenshots @screenshots', async ({ page }) => {
  const shots = [
    ['/', 'home'],
    ['/#/lesson/diagonalize-conic', 'diagonalize-conic'],
    ['/#/lesson/homogeneous-coordinates', 'homogeneous-coordinates'],
    ['/#/lesson/projective-plane', 'projective-plane'],
    ['/#/lesson/cross-ratio', 'cross-ratio'],
    ['/#/lesson/projective-conic', 'projective-conic'],
    ['/#/lesson/hyperbolic-lines', 'hyperbolic-lines'],
    ['/#/lesson/hyperbolic-models', 'hyperbolic-models'],
    ['/#/lesson/hyperbolic-distance', 'hyperbolic-distance'],
    ['/#/lesson/hyperbolic-isometries', 'hyperbolic-isometries'],
  ] as const;
  for (const [route, name] of shots) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
  }
});
