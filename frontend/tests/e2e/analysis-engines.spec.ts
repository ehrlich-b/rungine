import { test, expect, setupMock, makeInstalled } from './fixtures';

const engines = [
  makeInstalled({ ID: 'sf-a', Name: 'SF-A', Version: '17' }),
  makeInstalled({ ID: 'lc0', Name: 'Leela', Version: '0.31' }),
  makeInstalled({ ID: 'sf-b', Name: 'SF-B', Version: '16' }),
];

async function analysisCalls(page: any) {
  return page.evaluate(() => window.__rungineMock.state.startAnalysisCalls);
}

async function fireFor(page: any, call: any, extra: Record<string, any> = {}) {
  await page.evaluate(({ call, extra }: any) => window.__rungineMock.fire('analysis:info', {
    EngineID: 'sf-a', AnalysisID: call.analysisId, PositionFEN: call.fen,
    Depth: 18, SelDepth: 24, Score: { Centipawns: 42 }, NPS: 1_500_000,
    PV: ['e2e4', 'e7e5'], MultiPV: 1, ...extra,
  }), { call, extra });
}

test('scopes output to the current search and displays scores from White POV', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.addInitScript(() => localStorage.setItem('rungine.analysis.v1', JSON.stringify({
    activeId: 'black-tab', tabs: [{ id: 'black-tab', title: 'Black', rootFen: '7k/8/8/8/8/8/8/K7 b - - 0 1',
      result: '*', currentId: 'root', mainline: {}, flipped: false,
      nodes: { root: { id: 'root', parentId: null, uci: '', san: '', fen: '7k/8/8/8/8/8/8/K7 b - - 0 1', children: [] } } }],
  })));
  await page.goto('/#/analyze');
  await page.getByRole('button', { name: 'Run' }).click();
  const first = (await analysisCalls(page))[0];
  await fireFor(page, first, { PV: ['h8h7'], Score: { Centipawns: 42 } });
  await expect(page.locator('.score')).toHaveText('-0.42');

  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Run' }).click();
  const calls = await analysisCalls(page), current = calls.at(-1);
  await fireFor(page, first, { PV: ['h8g8'], Score: { Centipawns: -900 } });
  await expect(page.locator('.score')).toHaveCount(0);
  await fireFor(page, current, { PV: ['h8g8'], Score: { Centipawns: -25 } });
  await expect(page.locator('.score')).toHaveText('+0.25');
});

test('unmount during delayed startup stops the prepared selection without starting analysis', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.goto('/#/analyze');
  await page.evaluate(() => {
    (window as any).go.main.App.StartEngine = () => new Promise((resolve) => setTimeout(resolve, 80));
  });
  await page.getByRole('button', { name: 'Run' }).click({ noWaitAfter: true });
  await page.goto('/#/engines');
  await expect.poll(() => page.evaluate(() => window.__rungineMock.state.stopAnalysisCalls.length)).toBeGreaterThan(0);
  expect(await analysisCalls(page)).toHaveLength(0);
});

test('preparation failure cleans up every selected engine and does not launch a search', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.goto('/#/analyze');
  await page.getByLabel('Add engine').selectOption('lc0');
  await page.evaluate(() => {
    const app = (window as any).go.main.App;
    app.SetEngineOption = (id: string) => id === 'lc0' ? Promise.reject(new Error('option failed')) : Promise.resolve();
  });
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.locator('.error')).toContainText('option failed');
  expect(await analysisCalls(page)).toHaveLength(0);
  await expect.poll(() => page.evaluate(() => window.__rungineMock.state.stopAnalysisCalls.at(-1))).toEqual(['sf-a', 'lc0']);
});

test('engine selection, line count, and pinned result survive reload', async ({ page }) => {
  await setupMock(page, { installed: engines });
  await page.goto('/#/analyze');
  await page.getByLabel('Add engine').selectOption('sf-b');
  await page.getByLabel('Lines').selectOption('5');
  await page.getByRole('button', { name: 'Run' }).click();
  const call = (await analysisCalls(page)).at(-1);
  await fireFor(page, call);
  await page.getByTitle('Keep line').click();
  await expect(page.locator('.pin')).toContainText('SF-A 17');
  await page.reload();
  await expect(page.locator('.engine-chip')).toHaveCount(2);
  await expect(page.getByLabel('Lines')).toHaveValue('5');
  await expect(page.locator('.pin')).toContainText('1 thread · 64 MB');
});
