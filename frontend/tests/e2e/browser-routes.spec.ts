import { test, expect } from '@playwright/test';

test('browser routes provide viewer, engine and tournaments', async ({ page }) => {
  await page.goto('/#/match');
  await expect(page.getByRole('heading', { name: 'Viewer' })).toBeVisible();
  await page.getByLabel('PGN', { exact: true }).fill('[Event "Example"]\n\n1. e4 e5 2. Nf3 *');
  await page.getByRole('button', { name: 'Load game' }).click();
  await expect(page.getByText('Move 0 / 3')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Move 1 / 3')).toBeVisible();
  await page.getByRole('button', { name: 'Engine', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Engine', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Find best move' }).click();
  await expect(page.getByText('Best move:')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'Tournaments', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tournaments' })).toBeVisible();
  await page.goto('/#/engines');
  await expect(page.getByRole('heading', { name: 'Engine', exact: true })).toBeVisible();
});


test('engine reports a missing Wasm asset without a best move', async ({ page }) => {
  await page.route('**/engine/ngn.wasm', route => route.abort());
  await page.goto('/#/engines');
  await page.getByRole('button', { name: 'Find best move' }).click();
  await expect(page.getByRole('alert')).toHaveText('Engine failed. Try again.', { timeout: 30000 });
  await expect(page.getByRole('button', { name: 'Find best move' })).toBeEnabled();
  await expect(page.getByText('Best move:')).toHaveCount(0);
});
