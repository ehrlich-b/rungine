import { test, expect, setupMock, makeInstalled, makeAvailable } from './fixtures';
const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const moves = [
  { ply: 1, side: 'w', uci: 'e2e4', san: 'e4', fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', elapsedMs: 100, clockAfterMs: 0 },
  { ply: 2, side: 'b', uci: 'e7e5', san: 'e5', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', elapsedMs: 100, clockAfterMs: 0 },
  { ply: 3, side: 'w', uci: 'g1f3', san: 'Nf3', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', elapsedMs: 100, clockAfterMs: 0 },
];
const engines = [makeInstalled({ ID: 'a', Name: 'Alpha' }), makeInstalled({ ID: 'b', Name: 'Beta' })];

test('first use installs an engine in place and enables a self match', async ({ page }) => {
  await setupMock(page, { installed: [], available: [makeAvailable({ id: 'stockfish-17', name: 'Stockfish', hasBuild: true })] });
  await page.goto('/');
  await page.getByRole('button', { name: 'Install Stockfish' }).click();
  await expect(page.getByRole('combobox', { name: 'White', exact: true })).toHaveValue('stockfish-17');
  await expect(page.getByRole('button', { name: 'Start game', exact: true })).toBeEnabled();
});

test('match recovers missed moves, holds review position, finishes, exports, and rematches', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start game', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop game', exact: true })).toBeVisible();
  // Deliberately send no gameStart or move events. The snapshot must be enough.
  await page.evaluate(({ startFen, moves }) => {
    const s = window.__rungineMock.state;
    s.liveGames = [{ gameNumber: 1 }];
    s.gameDetails['t1/1'] = { gameNumber: 1, round: '1', white: 'Alpha', black: 'Beta', result: '*', startFen, moves: moves.slice(0, 2) };
  }, { startFen, moves });
  await expect(page.locator('.ply')).toContainText('2 / 2');
  await page.getByTitle('Previous (←)', { exact: true }).click();
  await expect(page.locator('.ply')).toContainText('1 / 2');
  await page.evaluate(moves => { window.__rungineMock.state.gameDetails['t1/1'].moves = moves; }, moves);
  await expect(page.locator('.ply')).toContainText('1 / 3');
  await page.getByRole('button', { name: 'Back to live' }).click();
  await expect(page.locator('.ply')).toContainText('3 / 3');
  await page.evaluate(() => {
    const s = window.__rungineMock.state;
    s.tournaments[0].status = 'done';
    s.tournaments[0].outcomes = [{ gameNumber: 1, round: '1', white: 'Alpha', black: 'Beta', outcome: '1/2-1/2', reason: 'draw', plies: 3 }];
    s.gameDetails['t1/1'].result = '1/2-1/2';
    s.gameDetails['t1/1'].pgn = '[Event "Rungine match"]\n\n1. e4 e5 2. Nf3 1/2-1/2';
    s.liveGames = [];
  });
  await expect(page.locator('.status')).toHaveText('Draw');
  await page.getByRole('button', { name: 'Save PGN' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'PGN saved' })).toBeVisible();
  expect(await page.evaluate(() => (window as any).__savedPGN)).toMatchObject({ filename: 'rungine-t1-1.pgn', content: '[Event \"Rungine match\"]\n\n1. e4 e5 2. Nf3 1/2-1/2' });
  await page.getByRole('button', { name: 'Play again · swap colors' }).click();
  const calls = await page.evaluate(() => window.__rungineMock.state.startTournamentCalls);
  expect(calls[0]).toMatchObject({ games: 1, concurrency: 1, timeControlMs: 1000, pairMode: false });
  expect(calls[1].engines.map((e: any) => e.id)).toEqual(['b', 'a']);
  await page.getByRole('button', { name: 'Stop game', exact: true }).click();
  await expect(page.locator('.status')).toHaveText('Stopped');
  await page.getByRole('button', { name: 'New match', exact: true }).click();
  await page.getByRole('button', { name: /Alpha vs Beta Draw/ }).click();
  await expect(page.locator('.ply')).toContainText('0 / 3');
});

for (const width of [390, 768, 1024, 1440]) {
  test(`setup and live board fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await setupMock(page, { installed: engines });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Start game', exact: true })).toBeVisible();
    const overflow = () => page.evaluate(() => [...document.querySelectorAll('main, .workspace, .game-view')].some(e => e.scrollWidth > e.clientWidth + 1));
    expect(await overflow()).toBe(false);
    await page.getByRole('button', { name: 'Start game', exact: true }).click();
    await page.evaluate(({ startFen, moves }) => {
      const s = window.__rungineMock.state;
      s.liveGames = [{ gameNumber: 1 }];
      s.gameDetails['t1/1'] = { gameNumber: 1, round: '1', white: 'Alpha', black: 'Beta', result: '*', startFen, moves };
    }, { startFen, moves });
    await expect(page.locator('.ply')).toContainText('3 / 3');
    expect(await overflow()).toBe(false);
    const board = await page.locator('.board .grid').boundingBox();
    expect(board!.x).toBeGreaterThanOrEqual(0);
    expect(board!.x + board!.width).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `test-results/v0-${width}.png`, fullPage: true });
  });
}

test('a failed start is actionable and can be retried', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.goto('/');
  await page.evaluate(() => {
    const app = (window as any).go.main.App;
    const start = app.StartTournament;
    app.StartTournament = () => { app.StartTournament = start; return Promise.reject('Engine missing'); };
  });
  await page.getByRole('button', { name: 'Start game', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Engine missing');
  await page.getByRole('button', { name: 'Start game', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop game', exact: true })).toBeVisible();
});
