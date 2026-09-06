import { test, expect, setupMock, makeInstalled } from './fixtures';

const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const afterE5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

test('a saved game position opens in analysis and returns to its exact source move', async ({ page }) => {
  await setupMock(page, {
    installed: [makeInstalled({ ID: 'a', Name: 'Alpha' })],
    tournaments: [{
      id: 't1', spec: { event: 'Rungine match', format: 'match', engines: [{ id: 'a', name: 'Alpha' }, { id: 'a', name: 'Alpha' }] },
      status: 'done', startedAt: '2026-09-06T10:00:00Z', gamesTotal: 1, gamesPlayed: 1,
      outcomes: [{ gameNumber: 1, round: '1', white: 'Alpha', black: 'Alpha', outcome: '1/2-1/2', reason: 'draw', plies: 2 }],
      standings: [], crosstable: { players: [], cells: [] },
    }],
    gameDetails: { 't1/1': {
      gameNumber: 1, round: '1', white: 'Alpha', black: 'Alpha', result: '1/2-1/2', startFen,
      pgn: '[Event "Saved game"]\n\n1. e4 e5 1/2-1/2',
      moves: [
        { ply: 1, side: 'w', uci: 'e2e4', san: 'e4', fen: afterE4, elapsedMs: 100, clockAfterMs: 0 },
        { ply: 2, side: 'b', uci: 'e7e5', san: 'e5', fen: afterE5, elapsedMs: 100, clockAfterMs: 0 },
      ],
    } },
  });
  await page.addInitScript(() => {
    (window as any).go.main.App.GetAnalysisPosition = (fen: string) => Promise.resolve({ fen, moves: [], san: [], legalMoves: [], outcome: '*' });
  });
  await page.goto('/');
  await page.getByRole('button', { name: /Alpha vs Alpha Draw/ }).click();
  await page.getByTitle('Next (→)', { exact: true }).click();
  await expect(page.locator('.ply')).toContainText('1 / 2');
  await page.getByRole('button', { name: 'Analyze position', exact: true }).click();
  await expect(page).toHaveURL(/#\/analyze$/);
  await expect(page.getByRole('button', { name: 'Source game', exact: true })).toBeVisible();
  await expect(page.locator('.under-board')).toContainText(afterE4);
  await page.getByRole('button', { name: 'Source game', exact: true }).click();
  await expect(page).toHaveURL(/#\/tournaments$/);
  await expect(page.locator('.ply')).toContainText('1 / 2');
  expect(await page.evaluate(() => window.__rungineMock.state.startAnalysisCalls)).toEqual([]);
});

test('engine installation failure keeps a retry action', async ({ page }) => {
  await setupMock(page, { available: [{ id: 'stockfish', name: 'Stockfish', version: '17', author: '', description: '', eloEstimate: 3600, requiresNetwork: false, hasBuild: true }] });
  await page.addInitScript(() => {
    const app = (window as any).go.main.App;
    const install = app.InstallEngine;
    app.InstallEngine = () => { app.InstallEngine = install; return Promise.reject('Download failed'); };
  });
  await page.goto('/#/engines');
  await page.getByRole('button', { name: 'Install', exact: true }).click();
  await page.getByRole('button', { name: 'Retry install', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Uninstall', exact: true })).toBeVisible();
});
