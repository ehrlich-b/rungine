import { test, expect, setupMock } from './fixtures';

const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const afterD4 = 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1';

async function mockMoves(page: any) {
  await page.addInitScript(({ start, afterE4, afterD4 }: any) => {
    const app = (window as any).go.main.App;
    const promoFen = '4k3/P7/8/8/8/8/8/4K3 w - - 0 1';
    const promoted = 'N3k3/8/8/8/8/8/8/4K3 b - - 0 1';
    const position = (moves: string[]) => moves.at(-1) === 'e2e4' ? afterE4 : moves.at(-1) === 'd2d4' ? afterD4 : start;
    app.GetAnalysisPosition = (fen: string, moves: string[]) => Promise.resolve({ fen:moves.at(-1)==='a7a8n'?promoted:(fen===promoFen?promoFen:position(moves)), moves, san:moves.map((m) => m === 'e2e4' ? 'e4' : m==='d2d4'?'d4':'a8=N'), legalMoves:moves.length ? [] : fen===promoFen?['a7a8q','a7a8r','a7a8b','a7a8n']:['e2e4','d2d4'], outcome:'*' });
    app.ApplyAnalysisMove = async (fen: string, moves: string[], move: string) => { if((window as any).__delayMove)await new Promise(r=>setTimeout(r,120)); const all=[...moves,move]; return { fen:move==='a7a8n'?promoted:position(all), moves:all, san:all.map((m) => m === 'e2e4' ? 'e4' : m==='d2d4'?'d4':'a8=N'), legalMoves:[], outcome:'*' }; };
    app.ImportAnalysisPGN = () => Promise.resolve({ title:'Ada – Grace', rootFen:start, result:'*', nodes:[{id:'p1',parentId:'root',uci:'e2e4',san:'e4',fen:afterE4},{id:'p2',parentId:'root',uci:'d2d4',san:'d4',fen:afterD4}] });
  }, { start, afterE4, afterD4 });
}

test.beforeEach(async ({ page }) => { await setupMock(page); await mockMoves(page); });

test('click moves create branches and arrow keys navigate', async ({ page }) => {
  await page.goto('/#/analyze');
  await page.locator('[data-square="e2"]').click();
  await expect(page.locator('[data-square="e4"]')).toHaveClass(/legal-target/);
  await page.locator('[data-square="e4"]').click();
  await expect(page.getByRole('button', { name:/1\.e4/ })).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await page.locator('[data-square="d2"]').click(); await page.locator('[data-square="d4"]').click();
  await expect(page.getByRole('button', { name:/1\.d4/ })).toBeVisible();
  await expect(page.getByRole('button', { name:/1\.e4/ })).toBeVisible();
});

test('drag moves and underpromotion chooser', async ({ page }) => {
  await page.goto('/#/analyze');
  await page.locator('[data-square="e2"] .piece').dragTo(page.locator('[data-square="e4"]'));
  await expect(page.getByRole('button',{name:/1\.e4/})).toBeVisible();
  await page.getByRole('button',{name:'Import'}).click(); await page.getByLabel('FEN').fill('4k3/P7/8/8/8/8/8/4K3 w - - 0 1'); await page.getByRole('button',{name:'Load FEN'}).click();
  await page.locator('[data-square="a7"]').click(); await page.locator('[data-square="a8"]').click();
  await page.getByRole('button',{name:'Knight'}).click(); await expect(page.getByRole('button',{name:/a8=N/})).toBeVisible();
});

test('right drag arrow and right click circle clear after move', async ({ page }) => {
  await page.goto('/#/analyze');
  const e2=page.locator('[data-square="e2"]'), e4=page.locator('[data-square="e4"]');
  const a=await e2.boundingBox(), b=await e4.boundingBox(); if(!a||!b)throw new Error('board not laid out');
  await page.mouse.move(a.x+a.width/2,a.y+a.height/2); await page.mouse.down({button:'right'}); await page.mouse.move(b.x+b.width/2,b.y+b.height/2); await page.mouse.up({button:'right'});
  await expect(page.locator('.grid svg.arrows polygon')).toHaveCount(1);
  await page.mouse.click(a.x+a.width/2,a.y+a.height/2,{button:'right'}); await expect(page.locator('.grid svg.arrows circle')).toHaveCount(1);
  await e2.click(); await e4.click(); await expect(page.locator('.grid svg.arrows')).toHaveCount(0);
});

test('delayed move stays on its source tab', async ({ page }) => {
  await page.goto('/#/analyze'); await page.evaluate(() => (window as any).__delayMove=true);
  await page.locator('[data-square="e2"]').click(); await page.locator('[data-square="e4"]').click();
  await page.getByRole('button',{name:'New analysis'}).click(); await expect(page.getByRole('button',{name:'Analysis 2', exact:true})).toHaveClass(/active/);
  await page.waitForTimeout(180); await expect(page.getByRole('button',{name:'Analysis 2', exact:true})).toHaveClass(/active/);
  await page.getByRole('button',{name:'Analysis 1', exact:true}).click(); await expect(page.getByRole('button',{name:/1\.e4/})).toBeVisible();
});

for (const width of [390,768,1024,1440]) test(`analysis fits ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:768}); await page.goto('/#/analyze');
  await expect(page.locator('.board')).toBeVisible();
  expect(await page.evaluate(() => [...document.querySelectorAll('main, .analysis-page, .workspace')].every(e => e.scrollWidth <= e.clientWidth + 1))).toBe(true);
  await page.screenshot({ path: `test-results/analysis-${width}.png` });
});

test('PGN import keeps mainline and variation', async ({ page }) => {
  await page.goto('/#/analyze'); await page.getByRole('button', { name:'Import' }).click();
  await page.getByLabel('PGN').fill('1. e4 (1. d4) *'); await page.getByRole('button', { name:'Load PGN' }).click();
  await expect(page.getByRole('button', { name:'Ada – Grace', exact:true })).toBeVisible();
  await expect(page.getByRole('button', { name:/1\.e4/ })).toBeVisible(); await expect(page.getByRole('button', { name:/1\.d4/ })).toBeVisible();
});

test('analysis tabs survive reload', async ({ page }) => {
  await page.goto('/#/analyze'); await page.getByRole('button', { name:'New analysis' }).click();
  await expect(page.getByRole('button', { name:'Analysis 2', exact:true })).toBeVisible(); await page.reload();
  await expect(page.getByRole('button', { name:'Analysis 2', exact:true })).toBeVisible();
});
