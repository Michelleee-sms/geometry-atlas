import { expect, test } from '@playwright/test';

const lessons = [
  ['quadrics', 'Quadric surfaces'],
  ['conics-cone', 'Conics from a cone'],
  ['diagonalize-conic', 'Diagonalize a conic'],
  ['homogeneous-coordinates', 'Homogeneous coordinates'],
  ['cross-ratio', 'The cross-ratio'],
  ['projective-conic', 'One conic, three affine views'],
  ['projective-plane', 'The projective plane'],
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

test('home lists all seven lessons and supports client-side navigation', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByText('Seven hands-on lessons across two geometries.')).toBeVisible();
  for (const [, title] of lessons) {
    await expect(page.getByRole('link', { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })).toBeVisible();
  }
  await page.getByRole('link', { name: /Diagonalize a conic Rotate axes/ }).click();
  await expect(page).toHaveURL(/diagonalize-conic/);
  await expect(page.getByRole('heading', { level: 1, name: 'Diagonalize a conic' })).toBeVisible();
  await page.getByRole('link', { name: '← All tracks' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Abstract geometry,');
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

test('documentation screenshots @screenshots', async ({ page }) => {
  const shots = [
    ['/', 'home'],
    ['/#/lesson/diagonalize-conic', 'diagonalize-conic'],
    ['/#/lesson/homogeneous-coordinates', 'homogeneous-coordinates'],
    ['/#/lesson/projective-conic', 'projective-conic'],
  ] as const;
  for (const [route, name] of shots) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
  }
});
