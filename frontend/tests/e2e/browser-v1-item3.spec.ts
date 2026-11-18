import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';

const WHITE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const BLACK = 'r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1';
const FINAL = 'k7/8/1QK5/8/8/8/8/8 w - - 0 1';
const panelLabel = 'Position analysis';
const fenSelector = '.under-board code';

const panel = (page: Page) => page.getByLabel(panelLabel);
const toggle = (page: Page) => panel(page).getByRole('button', { name: 'Analyze', exact: true });
const rows = (page: Page) => panel(page).getByTestId('browser-line');

async function loadFen(page: Page, fen: string) {
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page.getByLabel('FEN', { exact: true }).fill(fen);
  await page.getByRole('button', { name: 'Load FEN', exact: true }).click();
  await expect(page.locator(fenSelector)).toHaveText(fen);
}

async function startAnalysis(page: Page) {
  const [worker, wasm] = await Promise.all([
    page.waitForEvent('worker', worker => new URL(worker.url()).pathname === '/engine/ngn-worker.js'),
    page.context().waitForEvent('response', response => new URL(response.url()).pathname === '/engine/ngn.wasm'),
    toggle(page).click(),
  ]);
  expect(wasm.ok()).toBe(true);
  expect(new URL(wasm.url()).origin).toBe(new URL(page.url()).origin);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  return worker;
}

function observeAnalysis(page: Page) {
  // Record each DOM update as a position and its visible lines, including brief stale renders.
  return page.evaluateHandle(({ panelLabel, fenSelector }) => {
    const section = document.querySelector(`[aria-label="${panelLabel}"]`)!;
    const position = document.querySelector(fenSelector)!;
    const button = section.querySelector('[aria-pressed]')!;
    const samples: { fen: string; running: boolean; lines: string[] }[] = [];
    const record = () => samples.push({
      fen: position.textContent!,
      running: button.getAttribute('aria-pressed') === 'true',
      lines: Array.from(section.querySelectorAll('[aria-label="Best line"]'), line =>
        Array.from(line.childNodes)
          .filter(node => node.nodeType === Node.TEXT_NODE) // Omit the expansion button label.
          .map(node => node.textContent).join('').trim()),
    });
    const observer = new MutationObserver(record);
    observer.observe(section, { subtree: true, childList: true, characterData: true, attributes: true });
    observer.observe(position, { subtree: true, childList: true, characterData: true });
    record();
    return samples;
  }, { panelLabel, fenSelector });
}

test('real worker: start and pause analysis', async ({ page }) => {
  await page.goto('/#/analyze');
  await loadFen(page, WHITE);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(rows(page)).toHaveCount(0);

  const worker = await startAnalysis(page);
  await expect(rows(page).getByLabel('Best line')).toHaveText('Rd8#', { timeout: 15_000 });
  const observed = await observeAnalysis(page);
  const closed = worker.waitForEvent('close', { timeout: 5_000 });
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(panel(page).getByRole('status')).toHaveText('Analyze this position');
  await closed;
  // An observation window catches delayed output after the pause, even if a row vanishes again.
  await page.waitForTimeout(300);
  const paused = (await observed.jsonValue()).filter(sample => !sample.running);
  expect(paused.length).toBeGreaterThan(0);
  expect(paused.flatMap(sample => sample.lines)).toEqual([]);
  await expect(rows(page)).toHaveCount(0);
  console.log('Local NGN Wasm showed Rd8#, the worker closed on pause, and no paused lines appeared.');
});

test('real worker: rapid position changes keep every line on the current position', async ({ page }) => {
  const fens = [WHITE, BLACK, FINAL];
  const firstMoves = fens.flatMap(fen => new Chess(fen).moves());
  // Disjoint first moves make even a one-move stale line identifiable.
  expect(new Set(firstMoves).size).toBe(firstMoves.length);

  await page.goto('/#/analyze');
  for (const fen of fens) await loadFen(page, fen);
  const tabs = fens.map((_, index) => page.getByRole('button', { name: `Position ${index + 2}`, exact: true }));
  await tabs[0].click();
  await panel(page).getByLabel('Analysis lines').selectOption('3');
  await startAnalysis(page);
  await expect(rows(page)).toHaveCount(3, { timeout: 15_000 });
  await expect(rows(page).first().getByLabel('Best line')).toHaveText('Rd8#');

  const observed = await observeAnalysis(page);
  const changes = [...Array.from({ length: 19 }, (_, index) => (index + 1) % 2), 2];
  const began = Date.now();
  for (const target of changes) await tabs[target].click();
  const elapsed = Date.now() - began;

  await expect(page.locator(fenSelector)).toHaveText(FINAL);
  await expect(rows(page)).toHaveCount(3, { timeout: 15_000 });
  await expect(rows(page).first().getByLabel('Best line')).toHaveText('Qb7#');
  const samples = await observed.jsonValue();
  const visited = samples.filter((sample, index) => index === 0 || sample.fen !== samples[index - 1].fen);
  expect(visited.map(sample => sample.fen)).toEqual([WHITE, ...changes.map(target => fens[target])]);
  for (const { fen, running, lines } of samples) {
    expect(running).toBe(true);
    for (const line of lines) {
      const position = new Chess(fen);
      for (const san of line.split(/\s+/)) {
        expect(position.moves(), `${line} from ${fen}`).toContain(san);
        position.move(san);
      }
    }
  }
  console.log(`${visited.length - 1} position changes in ${elapsed} ms. Every observed line replays legally. Final rank one: Qb7#.`);
});
