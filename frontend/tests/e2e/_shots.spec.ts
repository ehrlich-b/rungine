import { test, setupMock, makeInstalled, makeAvailable, type TournamentSummaryMock } from './fixtures';

const OUT = process.env.RUNGINE_SCREENSHOTS || '../../evidence/desktop';
const VP = { width: 1024, height: 768 };       // real Wails default window size
const TALL = { width: 1024, height: 2000 };    // capture full vertical content
const BIG = { width: 1440, height: 900 };

const threeEngines = [
  makeInstalled({ ID: 'sf17', RegistryID: 'stockfish-17', Name: 'Stockfish 17', Version: '17' }),
  makeInstalled({ ID: 'sf161', RegistryID: 'stockfish-161', Name: 'Stockfish 16.1', Version: '16.1' }),
  makeInstalled({ ID: 'sf17b', RegistryID: 'stockfish-17', Name: 'Stockfish 17 (Hash 256)', Version: '17' }),
];

function tournament(status: string): TournamentSummaryMock {
  return {
    id: 't1',
    spec: { format: 'round-robin', engines: [{ id: 'sf17' }, { id: 'sf161' }, { id: 'sf17b' }], games: 1 },
    status,
    startedAt: new Date().toISOString(),
    finishedAt: status === 'done' ? new Date().toISOString() : undefined,
    gamesTotal: 12,
    gamesPlayed: status === 'done' ? 12 : 7,
    outcomes: [
      { gameNumber: 1, round: '1', white: 'Stockfish 17', black: 'Stockfish 16.1', outcome: '1-0', reason: 'checkmate', plies: 64 },
      { gameNumber: 2, round: '2', white: 'Stockfish 16.1', black: 'Stockfish 17', outcome: '0-1', reason: 'resignation', plies: 58 },
      { gameNumber: 3, round: '3', white: 'Stockfish 17', black: 'Stockfish 17 (Hash 256)', outcome: '1/2-1/2', reason: 'threefold-repetition', plies: 90 },
      { gameNumber: 4, round: '4', white: 'Stockfish 17 (Hash 256)', black: 'Stockfish 17', outcome: '1/2-1/2', reason: '50-move-rule', plies: 100 },
      { gameNumber: 5, round: '5', white: 'Stockfish 16.1', black: 'Stockfish 17 (Hash 256)', outcome: '0-1', reason: 'checkmate', plies: 73 },
      { gameNumber: 6, round: '6', white: 'Stockfish 17 (Hash 256)', black: 'Stockfish 16.1', outcome: '1-0', reason: 'checkmate', plies: 80 },
      { gameNumber: 7, round: '7', white: 'Stockfish 17', black: 'Stockfish 16.1', outcome: '1-0', reason: 'checkmate', plies: 47 },
    ],
    standings: [
      { name: 'Stockfish 17', wins: 3, draws: 1, losses: 0, games: 4, points: 3.5, elo: 156, eloLo: 18, eloHi: 312 },
      { name: 'Stockfish 17 (Hash 256)', wins: 2, draws: 1, losses: 0, games: 3, points: 2.5, elo: 88, eloLo: -45, eloHi: 248 },
      { name: 'Stockfish 16.1', wins: 0, draws: 0, losses: 4, games: 4, points: 0, elo: -210, eloLo: -380, eloHi: -65 },
    ],
    crosstable: {
      players: ['Stockfish 17', 'Stockfish 17 (Hash 256)', 'Stockfish 16.1'],
      cells: [
        [{ wins: 0, draws: 0, losses: 0, games: 0, points: 0 }, { wins: 0, draws: 1, losses: 0, games: 1, points: 0.5 }, { wins: 3, draws: 0, losses: 0, games: 3, points: 3 }],
        [{ wins: 0, draws: 1, losses: 0, games: 1, points: 0.5 }, { wins: 0, draws: 0, losses: 0, games: 0, points: 0 }, { wins: 1, draws: 0, losses: 0, games: 1, points: 1 }],
        [{ wins: 0, draws: 0, losses: 3, games: 3, points: 0 }, { wins: 0, draws: 0, losses: 1, games: 1, points: 0 }, { wins: 0, draws: 0, losses: 0, games: 0, points: 0 }],
      ],
    },
  };
}

const sampleDetail = {
  gameNumber: 1, round: '1', white: 'Stockfish 17', black: 'Stockfish 16.1', result: '1-0', reason: 'checkmate',
  startFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn: '[Event "Test"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1-0',
  moves: [
    { ply: 1, side: 'w', uci: 'e2e4', san: 'e4', fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', depth: 22, evalCp: 35, elapsedMs: 800, clockAfterMs: 119200 },
    { ply: 2, side: 'b', uci: 'e7e5', san: 'e5', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', depth: 24, evalCp: -10, elapsedMs: 750, clockAfterMs: 119250 },
    { ply: 3, side: 'w', uci: 'g1f3', san: 'Nf3', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', depth: 25, evalCp: 40, elapsedMs: 900, clockAfterMs: 118300 },
    { ply: 4, side: 'b', uci: 'b8c6', san: 'Nc6', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', depth: 24, evalCp: -25, elapsedMs: 600, clockAfterMs: 118650 },
    { ply: 5, side: 'w', uci: 'f1b5', san: 'Bb5', fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', depth: 26, evalCp: 55, elapsedMs: 1100, clockAfterMs: 117550 },
  ],
};

async function snap(page: any, name: string) {
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test('01 tournaments empty', async ({ page }) => {
  await setupMock(page, { installed: [] });
  await page.setViewportSize(VP);
  await page.goto('/#/tournaments');
  await page.getByText('Install an engine to begin').waitFor();
  await snap(page, '01-tournaments-empty');
});

test('02 tournaments setup', async ({ page }) => {
  await setupMock(page, { installed: threeEngines });
  await page.setViewportSize(TALL);
  await page.goto('/#/tournaments');
  const add = page.getByRole('button', { name: /^\+ Stockfish/ });
  await add.nth(0).click();
  await add.nth(1).click();
  await page.waitForTimeout(150);
  await snap(page, '02-tournaments-setup');
});

test('03 tournaments running', async ({ page }) => {
  await setupMock(page, { installed: threeEngines, tournaments: [tournament('running')] });
  await page.goto('/#/tournaments');
  await page.getByRole('heading', { name: 'Standings' }).waitFor();
  await page.evaluate(() => {
    const fire = window.__rungineMock.fire;
    fire('tournament:gameStart', { tournamentId: 't1', gameNumber: 8, round: '8', white: 'Stockfish 17', black: 'Stockfish 17 (Hash 256)' });
    fire('tournament:move', { tournamentId: 't1', gameNumber: 8, ply: 9, side: 'w', uci: 'g1f3', san: 'Nf3', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', depth: 28, evalCp: 34, elapsedMs: 1220 });
    fire('tournament:gameStart', { tournamentId: 't1', gameNumber: 9, round: '9', white: 'Stockfish 16.1', black: 'Stockfish 17' });
    fire('tournament:move', { tournamentId: 't1', gameNumber: 9, ply: 6, side: 'b', uci: 'b8c6', san: 'Nc6', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKBNR w KQkq - 2 2', depth: 26, evalCp: -8, elapsedMs: 900 });
  });
  await page.waitForTimeout(300);
  await page.setViewportSize(VP);
  await snap(page, '03-tournaments-running');
  await page.setViewportSize(TALL);
  await page.waitForTimeout(150);
  await snap(page, '03-tournaments-running-tall');
  await page.setViewportSize(BIG);
  await page.waitForTimeout(150);
  await snap(page, '03-tournaments-running-1440');
});

test('04 gameview', async ({ page }) => {
  const allDetails: Record<string, typeof sampleDetail> = {};
  for (let n = 1; n <= 7; n++) allDetails[`t1/${n}`] = { ...sampleDetail, gameNumber: n };
  await setupMock(page, {
    installed: threeEngines,
    tournaments: [tournament('done')],
    gameDetails: allDetails,
  });
  await page.goto('/#/tournaments');
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await page.locator('.tlist-item').first().click();
  await page.getByRole('heading', { name: 'Standings' }).waitFor();
  await page.locator('.game').first().click();
  await page.locator('.game-view').waitFor();
  await page.keyboard.press('End');
  await page.waitForTimeout(300);
  await page.setViewportSize(VP);
  await snap(page, '04-gameview');
  await page.setViewportSize(TALL);
  await page.waitForTimeout(150);
  await snap(page, '04-gameview-tall');
  await page.setViewportSize(BIG);
  await page.waitForTimeout(150);
  await snap(page, '04-gameview-1440');
});

test('05 analyze initial', async ({ page }) => {
  await setupMock(page, { installed: threeEngines });
  await page.setViewportSize(TALL);
  await page.goto('/#/analyze');
  await page.locator('.piece').first().waitFor();
  await snap(page, '05-analyze-initial');
});

test('06 analyze running', async ({ page }) => {
  await setupMock(page, { installed: threeEngines });
  await page.goto('/#/analyze');
  await page.locator('.piece').first().waitFor();
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await page.evaluate(() => {
    const fire = window.__rungineMock.fire;
    const call = window.__rungineMock.state.startAnalysisCalls[0];
    const mk = (id: string, mpv: number, cp: number, pv: string[], depth: number) => fire('analysis:info', {
      AnalysisID: call.analysisId, PositionFEN: call.fen, EngineID: id, Depth: depth, SelDepth: depth + 6, Score: { Centipawns: cp, Mate: null },
      Nodes: 18_500_000, NPS: 2_500_000, Time: 7_400_000_000, PV: pv, MultiPV: mpv,
    });
    mk('sf17', 1, 41, ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6'], 30);
    mk('sf17', 2, 33, ['d2d4', 'g8f6', 'c2c4', 'e7e6', 'g1f3'], 29);
    mk('sf17', 3, 22, ['g1f3', 'd7d5', 'd2d4', 'g8f6'], 28);
    mk('sf161', 1, 38, ['e2e4', 'c7c5', 'g1f3', 'd7d6'], 27);
    mk('sf161', 2, 29, ['d2d4', 'd7d5', 'c2c4'], 26);
    mk('sf17b', 1, 45, ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'], 31);
  });
  await page.waitForTimeout(300);
  await page.setViewportSize(VP);
  await snap(page, '06-analyze-running');
  await page.setViewportSize(BIG);
  await page.waitForTimeout(150);
  await snap(page, '06-analyze-running-1440');
});

test('07 engines', async ({ page }) => {
  await setupMock(page, {
    installed: threeEngines,
    available: [
      makeAvailable({ id: 'stockfish-17', name: 'Stockfish 17', version: '17', author: 'Stockfish Team', description: 'The strongest open-source chess engine.', eloEstimate: 3600 }),
      makeAvailable({ id: 'stockfish-161', name: 'Stockfish 16.1', version: '16.1', author: 'Stockfish Team', description: 'Previous major release, a useful sparring partner.', eloEstimate: 3500 }),
      makeAvailable({ id: 'lc0-032', name: 'Leela Chess Zero', version: '0.32.1', author: 'LCZero Team', description: 'Neural network engine; needs a network file.', eloEstimate: 3550, requiresNetwork: true, hasBuild: false }),
    ],
  });
  await page.setViewportSize(TALL);
  await page.goto('/#/engines');
  await page.getByText('Leela Chess Zero').waitFor();
  await snap(page, '07-engines');
  await page.setViewportSize(VP);
  await page.waitForTimeout(150);
  await snap(page, '07-engines-window');
});

test('08 engine options', async ({ page }) => {
  await setupMock(page, {
    installed: [makeInstalled({ ID: 'sf17', RegistryID: 'stockfish-17', Name: 'Stockfish 17' })],
    optionConfig: {
      values: {},
      definitions: [
        { name: 'Hash', type: 'spin', default: '16', min: 1, max: 33554432, description: 'Hash table size in MB', recommended: '512' },
        { name: 'Threads', type: 'spin', default: '1', min: 1, max: 1024, description: 'Number of CPU threads to use', recommended: '8' },
        { name: 'MultiPV', type: 'spin', default: '1', min: 1, max: 256, description: 'Number of principal variations' },
        { name: 'Ponder', type: 'check', default: 'false', description: 'Think on the opponent time' },
        { name: 'UCI_ShowWDL', type: 'check', default: 'false', description: 'Show win/draw/loss probabilities' },
        { name: 'Style', type: 'combo', default: 'Normal', vars: ['Solid', 'Normal', 'Aggressive'], description: 'Playing style preset' },
      ],
    },
  });
  await page.setViewportSize(TALL);
  await page.goto('/#/engines');
  await page.getByRole('button', { name: 'Configure' }).first().click();
  await page.getByRole('spinbutton', { name: 'Hash', exact: true }).waitFor();
  await snap(page, '08-engine-options');
});

test('09 settings', async ({ page }) => {
  await setupMock(page, { installed: threeEngines, cpuFeatures: 'AVX2,BMI2,POPCNT,SSE42' });
  await page.setViewportSize(TALL);
  await page.goto('/#/settings');
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  await snap(page, '09-settings');
});
