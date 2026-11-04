import { test, expect } from '@playwright/test';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
test('plain browser analyzes the shown FEN, retargets, stops, and handles unavailable assets', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', () => { throw new Error('Unexpected dialog'); });
  await page.goto('/#/analyze');
  expect(await page.evaluate(() => Boolean((window as any).go))).toBeFalsy();
  const toggle = page.getByLabel('Position analysis').getByRole('button', { name: 'Analyze', exact: true });
  await toggle.click();
  await expect(page.getByTestId('browser-line')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('svg.arrows').first()).toBeVisible();
  await expect(page.locator('svg line')).toHaveCount(1);
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page.getByLabel('FEN', { exact: true }).fill('3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1');
  await page.getByRole('button', { name: 'Load FEN' }).click();
  await expect(page.getByLabel('Evaluation', { exact: true })).toContainText('−M1', { timeout: 20000 });
  await expect(page.getByLabel('Best line', { exact: true })).toContainText('Rd1#');
  await page.getByRole('button', { name: 'Analysis 1', exact: true }).click();
  await expect(page.getByTestId('browser-line')).toBeVisible({ timeout: 20000 });
  await expect(page.getByLabel('Best line', { exact: true })).not.toContainText('Rd1#');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
  await expect(page.locator('svg line')).toHaveCount(0);
  await page.waitForTimeout(250);
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
  await page.route('**/engine/ngn.wasm', route => route.abort());
  await toggle.click();
  await expect(page.getByRole('alert')).toContainText(/Engine failed/);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});

test('browser supports PGN replay and legal board moves without a backend', async ({ page }) => {
  await page.goto('/#/analyze');
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page.getByLabel('PGN', { exact: true }).fill('[Event "A long browser game between local analysis opponents"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 *');
  await page.getByRole('button', { name: 'Load PGN' }).click();
  await expect(page.locator('.moves button')).toHaveCount(8);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.locator('.under-board code')).toHaveText(START);
  await page.getByRole('button', { name: 'Next move', exact: true }).click();
  await expect(page.locator('.under-board code')).toContainText('4P3');
  await page.getByLabel('Position analysis').getByRole('button', { name: 'Analyze', exact: true }).click();
  await expect(page.getByTestId('browser-line')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Previous move', exact: true }).click();
  await expect(page.locator('.under-board code')).toHaveText(START);
  await expect(page.getByTestId('browser-line')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-square="d2"]').click();
  await expect(page.locator('[data-square="d4"]')).toHaveClass(/legal-target/);
  await page.locator('[data-square="d4"]').click();
  await expect(page.locator('.under-board code')).toContainText('3P4');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PGN', exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pgn$/);
});


test('terminal positions finish without a stale line or endless progress', async ({ page }) => {
  await page.goto('/#/analyze');
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page.getByLabel('FEN', { exact: true }).fill('3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1');
  await page.getByRole('button', { name: 'Load FEN' }).click();
  await page.getByLabel('Position analysis').getByRole('button', { name: 'Analyze', exact: true }).click();
  await expect(page.getByText('No legal moves', { exact: true })).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
});
