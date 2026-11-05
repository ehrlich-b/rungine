import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const WHITE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const BLACK = '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1';

test('FEN edits discard completed results and ignore cancelled worker messages', async ({ page }) => {
  await page.addInitScript(() => {
    const workers: any[] = [];
    (window as any).engineWorkers = workers;
    (window as any).Worker = class {
      onmessage: any;
      onerror: any;
      terminated = false;
      constructor() { workers.push(this); }
      postMessage() {}
      terminate() { this.terminated = true; }
    };
  });
  await page.goto('/#/engines');
  const fen = page.getByLabel('Position (FEN)');
  const search = page.getByRole('button', { name: 'Find best move' });
  await fen.fill(WHITE);
  await search.click();
  await fen.fill(BLACK);
  await expect(search).toBeEnabled();
  expect(await page.evaluate(() => (window as any).engineWorkers[0].terminated)).toBeTruthy();
  // Returning to the same FEN must not revive the old request, even while a
  // newer search is running. Deliver already queued messages from that worker.
  await fen.fill(WHITE);
  await search.click();
  await page.evaluate(() => {
    const old = (window as any).engineWorkers[0];
    old.onmessage({ data: 'bestmove d1d8' });
    old.onmessage({ data: 'info string Engine failed' });
    old.onerror();
  });
  await expect(page.getByRole('button', { name: 'Thinking…' })).toBeDisabled();
  await expect(page.getByText('Best move:')).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.evaluate(() => (window as any).engineWorkers[1].onmessage({ data: 'bestmove d1d8' }));
  await expect(page.getByText('Best move: d1d8')).toBeVisible();
  await fen.fill(BLACK);
  await expect(page.getByText('Best move:')).toHaveCount(0);
  await search.click();
  await page.getByRole('button', { name: 'Viewer', exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).engineWorkers[2].terminated)).toBeTruthy();
});

test('editing during WASM loading cancels the old search and searches the shown board', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', () => { throw new Error('Unexpected dialog'); });
  let release!: () => void;
  let requested!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const loading = new Promise<void>(resolve => { requested = resolve; });
  await page.route('**/engine/ngn.wasm', async route => {
    requested();
    await held;
    await route.continue();
  });
  await page.goto('/#/engines');
  const fen = page.getByLabel('Position (FEN)');
  const search = page.getByRole('button', { name: 'Find best move' });
  await fen.fill(WHITE);
  await search.click();
  await loading;
  await fen.fill(BLACK);
  await expect(search).toBeEnabled();
  release();
  await search.click();
  await expect(page.getByText('Best move: d8d1')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('[data-square="d1"] [aria-label="R"]')).toHaveCount(0);
  await expect(page.locator('[data-square="d8"] [aria-label="r"]')).toHaveCount(1);
  const out = process.env.RUNGINE_SCREENSHOTS;
  if (out) {
    mkdirSync(out, { recursive: true });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      await page.screenshot({ path: resolve(out, `engine-${width}.png`), fullPage: true });
    }
  }
  await fen.fill('invalid');
  await expect(page.getByText('Best move:')).toHaveCount(0);
  await search.click();
  await expect(page.getByRole('alert')).toHaveText('Enter a playable FEN.');
  await fen.fill(BLACK);
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(errors).toEqual([]);
});
