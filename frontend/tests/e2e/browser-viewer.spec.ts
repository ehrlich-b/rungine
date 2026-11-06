import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

test('Viewer replays a setup game with escaped player names', async ({ page }) => {
  const pgn = readFileSync(path.resolve('../web/viewer/tests/fixtures/promotion.pgn'), 'utf8')
    .replace('[White "White · Promotion"]', '[White "Player \\"Quoted\\" \\\\ engine"]');
  await page.goto('/#/match');
  await page.getByLabel('PGN', { exact: true }).fill(pgn);
  await page.getByRole('button', { name: 'Load game' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('Move 0 / 4')).toBeVisible();
  const square = (name: string) => page.locator(`[data-square="${name}"]`);
  await expect(square('h2').getByRole('img', { name: 'p', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Move 1 / 4')).toBeVisible();
  await expect(square('h1').getByRole('img', { name: 'q', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(square('h2').getByRole('img', { name: 'p', exact: true })).toBeVisible();
});
