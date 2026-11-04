import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';
import { readFile } from 'node:fs/promises';

test('browser workers play two legal games and replay their PGNs', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('/#/tournaments');
  await page.getByLabel('Name', { exact: true }).first().fill('Engine \"Quoted\" \\\\ test');
  await page.getByLabel('Time per move (ms)').nth(1).fill('10');
  await page.getByRole('button', { name: 'Start tournament' }).click();
  await expect(page.getByText('2 games completed')).toBeVisible({ timeout: 170000 });
  const before = await page.locator('tbody tr').allTextContents();
  await page.getByLabel('Name', { exact: true }).first().fill('Renamed engine');
  const after = await page.locator('tbody tr').allTextContents();
  expect(after.map(row => row.replace('Renamed engine', 'Engine \"Quoted\" \\\\ test'))).toEqual(before);
  for (let i = 0; i < 2; i++) {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PGN', exact: true }).nth(i).click();
    const download = await downloadPromise;
    const pgn = await readFile((await download.path())!, 'utf8');
    expect(pgn).toContain('Engine \\\"Quoted\\\"');
    const chess = new Chess(); chess.loadPgn(pgn.replace(/^\[[^\n]*\]\r?\n/gm, ''));
    expect(chess.isGameOver()).toBeTruthy();
    expect(chess.history().length).toBeGreaterThan(0);
    await page.locator('.game button:first-child').nth(i).click();
    await expect(page.getByText(`Move 0 / ${chess.history().length}`)).toBeVisible();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText(`Move 1 / ${chess.history().length}`)).toBeVisible();
    const viewer = await page.context().newPage();
    await viewer.goto('/#/match');
    await viewer.getByLabel('PGN').fill(pgn);
    await viewer.getByRole('button', { name: 'Load game' }).click();
    await expect(viewer.getByText(`Move 0 / ${chess.history().length}`)).toBeVisible();
    await viewer.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(viewer.getByText(`Move 1 / ${chess.history().length}`)).toBeVisible();
    await viewer.close();
  }
});

 test('adjudicates the required endings', async ({ page }) => {
  await page.goto('/');
  const reasons = await page.evaluate(async () => {
    const { gameReason } = await import('/src/lib/browserTournament.ts');
    const { Chess } = await import('/node_modules/chess.js/dist/esm/chess.js');
    const mate = new Chess(); for (const m of ['f3', 'e5', 'g4', 'Qh4#']) mate.move(m);
    const stale = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    const repetition = new Chess(); for (const m of ['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8']) repetition.move(m);
    const fifty = new Chess('7k/8/8/8/8/8/R7/K7 w - - 100 51');
    return [mate, stale, repetition, fifty].map(gameReason);
  });
  expect(reasons).toEqual(['Checkmate', 'Stalemate', 'Repetition', 'Fifty-move rule']);
 });

test('three players complete a round robin', async ({ page }) => {
  // Exercise the schedule with a deterministic legal game; the other tests use ngn.
  await page.addInitScript(() => {
    window.Worker = class extends EventTarget {
      fen = '';
      postMessage(command: string) {
        if (command.startsWith('position fen ')) this.fen = command.slice(13);
        let result = command === 'uci' ? 'uciok' : command === 'isready' ? 'readyok' : '';
        if (command.startsWith('go ')) {
          const parts = this.fen.split(' ');
          const moves: Record<string, string> = { w1: 'f2f3', b1: 'e7e5', w2: 'g2g4', b2: 'd8h4' };
          result = `bestmove ${moves[parts[1] + parts[5]]}`;
        }
        if (result) setTimeout(() => this.dispatchEvent(new MessageEvent('message', { data: result })), 0);
      }
      terminate() {}
    } as unknown as typeof Worker;
  });
  await page.goto('/#/tournaments');
  await page.getByRole('button', { name: 'Add player' }).click();
  await page.getByLabel('Games per pair').fill('2');
  await page.getByLabel('Time per move (ms)').nth(1).fill('10');
  await page.getByRole('button', { name: 'Start tournament' }).click();
  await expect(page.getByText('6 games completed')).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(3);
  for (const row of await page.locator('tbody tr').allTextContents()) expect(row).toMatch(/4/);
  await expect(page.locator('.game')).toHaveCount(6);
});

test('navigation preserves a running tournament without starting extra workers', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(() => {
    const OriginalWorker = window.Worker;
    (window as any).workerCounts = { created: 0, terminated: 0 };
    window.Worker = class extends OriginalWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        (window as any).workerCounts.created++;
      }
      terminate() {
        (window as any).workerCounts.terminated++;
        super.terminate();
      }
    };
  });
  await page.goto('/#/tournaments');
  await page.getByLabel('Time per move (ms)').nth(1).fill('10');
  await page.getByRole('button', { name: 'Start tournament' }).click();
  await expect.poll(() => page.evaluate(() => (window as any).workerCounts.created)).toBe(2);
  await page.goto('/#/engines');
  await page.goto('/#/tournaments');
  await expect(page.getByRole('button', { name: 'Start tournament' })).toBeDisabled();
  // The engine page owns one separate worker, which terminates on departure.
  await expect(page.getByText('2 games completed')).toBeVisible({ timeout: 170000 });
  expect(await page.evaluate(() => (window as any).workerCounts)).toEqual({ created: 3, terminated: 3 });
  await page.goto('/#/match');
  await page.goto('/#/tournaments');
  await expect(page.locator('.game')).toHaveCount(2);
});
