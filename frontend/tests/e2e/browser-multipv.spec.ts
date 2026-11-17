import { test, expect, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

// This file uses only the shipped worker and Wasm assets: no routes, backend,
// Worker substitutes or injected engine output. Cancellation mocks stay in
// browser-engine.spec.ts and are not evidence for these tests.
test.describe.configure({ mode: 'serial' });
const WHITE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const BLACK = '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1';
const evidence = process.env.RUNGINE_SCREENSHOTS;

async function loadFen(page: Page, fen: string) {
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page.getByLabel('FEN', { exact: true }).fill(fen);
  await page.getByRole('button', { name: 'Load FEN' }).click();
}

async function rows(page: Page) {
  return page.getByTestId('browser-line').evaluateAll(elements => elements.map(el => ({
    rank: Number(el.getAttribute('data-rank')), depth: Number(el.getAttribute('data-depth')),
    score: el.querySelector('strong')!.textContent!,
    san: Array.from(el.querySelector('[aria-label="Best line"]')!.childNodes).filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('').trim(),
  })));
}

function verifyLines(lines: Awaited<ReturnType<typeof rows>>, fen: string, count: number) {
  expect(lines.map(line => line.rank)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
  expect(new Set(lines.map(line => line.depth)).size).toBe(1);
  expect(lines[0].depth).toBeGreaterThan(0);
  expect(new Set(lines.map(line => line.san.split(' ')[0])).size).toBe(count);
  for (const line of lines) {
    const chess = new Chess(fen);
    for (const san of line.san.split(' ').filter(Boolean)) {
      const move = chess.move(san);
      expect(move.san).toBe(san); // SAN, including check and mate, not UCI coordinates.
    }
  }
  const pov = fen.split(' ')[1] === 'w' ? 1 : -1;
  const scores = lines.map(line => (line.score.includes('M')
    ? (line.score.startsWith('−') ? -1 : 1) * (100000 - Number(line.score.split('M')[1]))
    : Number(line.score) * 100) * pov);
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
}

test('real worker ranks three SAN lines, drives the bar and arrows, retargets and stops', async ({ page, context }) => {
  test.setTimeout(45000);
  const errors: string[] = [], wasm: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', () => { throw new Error('Unexpected dialog'); });
  context.on('request', request => {
    expect(new URL(request.url()).hostname).toBe('localhost');
    if (request.url().endsWith('/engine/ngn.wasm')) wasm.push(request.url());
  });
  await page.goto('/#/analyze');
  expect(await page.evaluate(() => Boolean((window as any).go))).toBeFalsy();
  const panel = page.getByLabel('Position analysis');
  const toggle = panel.getByRole('button', { name: 'Analyze', exact: true });
  await loadFen(page, WHITE);
  await panel.getByLabel('Analysis lines').selectOption('3');
  await expect(page.locator('.evalbar .white')).toHaveAttribute('style', 'flex-basis: 50%;');
  await toggle.click();
  await expect(page.getByTestId('browser-line')).toHaveCount(3, { timeout: 20000 });
  await expect(page.getByTestId('browser-line').first().getByLabel('Evaluation', { exact: true })).toHaveText('M1');
  let lines = await rows(page);
  verifyLines(lines, WHITE, 3);
  expect(lines[0].san).toBe('Rd8#');
  await expect(page.locator('.evalbar .white')).toHaveAttribute('style', 'flex-basis: 100%;');
  await expect(page.locator('svg.arrows line')).toHaveCount(3);
  await expect(page.locator('svg.arrows polygon')).toHaveCount(3);
  console.log('WHITE real-worker MultiPV:', JSON.stringify(lines));
  // The primary arrow must follow the top candidate's legal first move.
  const size = Number(await page.locator('.board').evaluate(el => getComputedStyle(el).getPropertyValue('--size').replace('px', '')));
  const geometry = await page.locator('svg.arrows g').evaluateAll(elements => elements.map(el => ({
    x: Number(el.querySelector('line')!.getAttribute('x1')),
    y: Number(el.querySelector('line')!.getAttribute('y1')),
    tip: el.querySelector('polygon')!.getAttribute('points')!.split(' ')[0].split(',').map(Number),
  })));
  // Snapshot the rows and geometry in the mate position (rank one is stable).
  const first = new Chess(WHITE).move(lines[0].san.split(' ')[0]);
  expect(geometry[0].x).toBeCloseTo((first.from.charCodeAt(0) - 97 + .5) * size);
  expect(geometry[0].y).toBeCloseTo((8 - Number(first.from[1]) + .5) * size);
  expect(Math.abs(geometry[0].tip[0] - (first.to.charCodeAt(0) - 97 + .5) * size)).toBeLessThan(size / 2);
  expect(Math.abs(geometry[0].tip[1] - (8 - Number(first.to[1]) + .5) * size)).toBeLessThan(size / 2);

  await loadFen(page, BLACK);
  await expect(page.getByTestId('browser-line').first().getByLabel('Evaluation', { exact: true })).toHaveText('−M1', { timeout: 20000 });
  lines = await rows(page);
  verifyLines(lines, BLACK, 3);
  expect(lines[0].san).toBe('Rd1#');
  await expect(page.locator('.evalbar .white')).toHaveAttribute('style', 'flex-basis: 0%;');
  console.log('BLACK real-worker MultiPV:', JSON.stringify(lines));
  await panel.getByLabel('Analysis lines').selectOption('1');
  await expect(page.getByTestId('browser-line')).toHaveCount(1, { timeout: 20000 });
  await expect(page.locator('svg.arrows line')).toHaveCount(1);
  await panel.getByLabel('Analysis lines').selectOption('3');
  await expect(page.getByTestId('browser-line')).toHaveCount(3, { timeout: 20000 });
  await toggle.click();
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
  await expect(page.locator('svg.arrows line')).toHaveCount(0);
  await expect(page.locator('.evalbar .white')).toHaveAttribute('style', 'flex-basis: 50%;');
  await page.waitForTimeout(250);
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
  expect(wasm.length).toBeGreaterThanOrEqual(4);
  expect(errors).toEqual([]);
  console.log('Local Wasm loads:', wasm.length, '; Wails absent; no engine mocks.');
});

test('real worker handles fewer legal moves than the requested width and terminal positions', async ({ page }) => {
  await page.goto('/#/analyze');
  await loadFen(page, '4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1');
  const panel = page.getByLabel('Position analysis');
  await panel.getByLabel('Analysis lines').selectOption('3');
  await panel.getByRole('button', { name: 'Analyze', exact: true }).click();
  await expect(page.getByTestId('browser-line')).toHaveCount(1, { timeout: 20000 });
  await expect(page.getByLabel('Best line', { exact: true })).toContainText('Kxe2');
  await loadFen(page, '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1');
  await expect(page.getByText('No legal moves', { exact: true })).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('browser-line')).toHaveCount(0);
  await expect(page.locator('svg.arrows line')).toHaveCount(0);
});

const titles = [
  'Carlsen–Nepomniachtchi · World Championship · Game 6', 'Ding Liren–Gukesh Dommaraju · Singapore · Game 14',
  'Kasparov–Topalov · Wijk aan Zee · Round 4', 'Polgar–Anand · Dos Hermanas · Round 5',
  'Fischer–Spassky · Reykjavik · Game 6', 'Karpov–Kasparov · Moscow · Game 16',
  'Hou Yifan–Muzychuk · World Championship · Game 4', 'Capablanca–Alekhine · Buenos Aires · Game 34',
  'Tal–Botvinnik · Moscow · Game 1', 'Anand–Kramnik · Bonn · Game 3',
  'Ju Wenjun–Lei Tingjie · Chongqing · Game 12', 'Spassky–Petrosian · Moscow · Game 19',
];
for (const width of [390, 1440]) for (const count of [0, 1, 8, 12]) {
  test(`real-worker layout ${width}px with ${count} long-title items`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    page.on('dialog', () => { throw new Error('Unexpected dialog'); });
    const chess = new Chess();
    const rootFen = chess.fen();
    const nodes: Record<string, any> = { root: { id: 'root', parentId: null, uci: '', san: '', fen: rootFen, children: [] } };
    const mainline: Record<string, string> = {};
    const opening = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5'];
    for (let i = 0; i < count; i++) {
      const m = chess.move(opening[i]), id = `m${i}`, parentId = i ? `m${i - 1}` : 'root';
      nodes[id] = { id, parentId, uci: `${m.from}${m.to}`, san: m.san, fen: chess.fen(), children: [] };
      nodes[parentId].children.push(id); mainline[parentId] = id;
    }
    const tabs = titles.slice(0, Math.max(1, count)).map((title, i) => ({ id: `tab-${i}`, title, rootFen, result: '*', nodes, currentId: count ? `m${count - 1}` : 'root', mainline, flipped: false }));
    await page.addInitScript(workspace => localStorage.setItem('rungine.analysis.v1', JSON.stringify(workspace)), { tabs, activeId: 'tab-0' });
    await page.goto('/#/analyze');
    await expect(page.locator('.moves button')).toHaveCount(Math.max(1, count));
    if (count > 8) await expect(page.getByRole('button', { name: '+4 more', exact: true })).toBeVisible();
    const panel = page.getByLabel('Position analysis');
    // Capture the empty, single-line, ordinary and maximum-width states.
    const lines = count === 1 ? 1 : count >= 8 ? 8 : 3;
    if (count) {
      await panel.getByLabel('Analysis lines').selectOption(String(lines));
      await panel.getByRole('button', { name: 'Analyze', exact: true }).click();
      await expect(page.getByTestId('browser-line')).toHaveCount(lines, { timeout: 20000 });
      await expect(page.locator('svg.arrows line')).toHaveCount(lines);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    if (evidence) mkdirSync(evidence, { recursive: true });
    await page.screenshot({ path: evidence ? resolve(evidence, `multipv-${width}-${count}.png`) : test.info().outputPath(`multipv-${width}-${count}.png`), fullPage: true });
    if (count) await panel.getByRole('button', { name: 'Analyze', exact: true }).click();
  });
}
