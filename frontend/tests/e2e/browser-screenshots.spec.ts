import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const titles = [
  'Carlsen–Nepomniachtchi · World Championship · Game 6',
  'Ding Liren–Gukesh Dommaraju · Singapore · Game 14',
  'Kasparov–Topalov · Wijk aan Zee · Round 4',
  'Polgar–Anand · Dos Hermanas · Round 5',
  'Fischer–Spassky · Reykjavik · Game 6',
  'Karpov–Kasparov · Moscow · Game 16',
  'Hou Yifan–Muzychuk · World Championship · Game 4',
  'Capablanca–Alekhine · Buenos Aires · Game 34',
  'Tal–Botvinnik · Moscow · Game 1',
  'Anand–Kramnik · Bonn · Game 3',
  'Ju Wenjun–Lei Tingjie · Chongqing · Game 12',
  'Spassky–Petrosian · Moscow · Game 19',
];

for (const width of [390, 1440]) for (const count of [0, 1, 8, 12]) {
  test(`headless screenshots ${width}px ${count} items`, async ({ page }) => {
    test.setTimeout(45000);
    await page.setViewportSize({ width, height: 1000 });
    page.on('dialog', () => { throw new Error('Unexpected dialog'); });
    page.on('request', request => { expect(new URL(request.url()).hostname).toBe('localhost'); });
    page.on('popup', () => { throw new Error('Unexpected popup'); });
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
    await page.getByLabel('Position analysis').getByRole('button', { name: 'Analyze', exact: true }).click();
    await expect(page.getByTestId('browser-line')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('svg.arrows').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    const out = process.env.RUNGINE_SCREENSHOTS;
    if (out) mkdirSync(out, { recursive: true });
    await page.screenshot({ path: out ? resolve(out, `analyze-${width}-${count}.png`) : test.info().outputPath(`analyze-${width}-${count}.png`), fullPage: true });
    await page.getByLabel('Position analysis').getByRole('button', { name: 'Analyze', exact: true }).click();
    await expect(page.getByTestId('browser-line')).toHaveCount(0);
  });
}
