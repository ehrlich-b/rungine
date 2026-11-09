// The visible position must follow the legal prefix of the ghost move.
import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {Chess} from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const {chromium} = require('@playwright/test');
const bundle = await readFile('web/viewer/rungine-viewer.js');
const server = createServer((req, res) => {
  res.setHeader('Content-Type', req.url === '/viewer.js' ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8');
  res.end(req.url === '/viewer.js' ? bundle : '<rungine-viewer></rungine-viewer><script src="/viewer.js"></script>');
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({headless: true});
const report = {positions: [], errors: []};
try {
  const page = await browser.newPage();
  page.on('pageerror', e => report.errors.push(String(e)));
  await page.clock.install();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const viewer = page.locator('rungine-viewer');
  const board = async () => viewer.locator('[data-square]').evaluateAll(squares => Object.fromEntries(
    squares.map(s => [s.dataset.square, s.querySelector('.piece')?.getAttribute('aria-label') ?? null])));
  const oracle = chess => Object.fromEntries(chess.board().flat().filter(Boolean).map(p => [p.square, p.color === 'w' ? p.type.toUpperCase() : p.type]));
  const expectPosition = async chess => {
    assert.deepEqual(Object.fromEntries(Object.entries(await board()).filter(([,p]) => p)), oracle(chess));
  };
  for (const [name, fen, pv] of [
    ['capture', new Chess().fen(), ['e2e4','e7e5','g1f3','b8c6','f3e5']],
    ['castle', 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', ['e1g1','e8c8','f1e1']],
    ['en-passant', '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', ['d7d5','e5d6','e8f7']],
    ['promotion', '4k3/P7/8/8/8/8/8/4K3 w - - 0 1', ['a7a8q','e8f7','a8b7']],
  ]) {
    await viewer.evaluate((el, {fen, pv}) => {
      el.analysis = null;
      el.pgn = `[SetUp "1"]\n[FEN "${fen}"]\n[Result "*"]\n\n*`;
      el.previewing = true;
      el.analysis = {fen, depth: 8, cp: 30, mate: null, pv, san: []};
    }, {fen, pv});
    await viewer.locator('[data-ghost]').waitFor();
    const chess = new Chess(fen);
    for (let step = 0; step < pv.length; step++) {
      assert((await viewer.locator('[data-ghost]').getAttribute('data-ghost')).endsWith(step + pv[step]));
      await expectPosition(chess);
      assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'), fen, 'analysis root stays fixed');
      report.positions.push({name, step, move: pv[step], before: chess.fen()});
      chess.move({from: pv[step].slice(0,2), to: pv[step].slice(2,4), promotion: pv[step][4]});
      if (name === 'capture' && step === 0) {
        // A deeper result may change the line, but cannot replace its prefix mid-cycle.
        await viewer.evaluate((el, fen) => el.analysis = {fen, depth: 12, cp: 40, mate: null, pv: ['d2d4','d7d5'], san: []}, fen);
      }
      await page.clock.runFor(850);
    }
    await expectPosition(new Chess(fen));
    if (name === 'capture') assert((await viewer.locator('[data-ghost]').getAttribute('data-ghost')).endsWith('0d2d4'));
    await viewer.evaluate(el => el.previewing = false);
    await viewer.locator('[data-ghost]').waitFor({state: 'detached'});
    await expectPosition(new Chess(fen));
  }
  // Changing the root removes both the preview position and its timer.
  await viewer.evaluate(el => { el.pgn = '1. e4 e5 *'; el.ply = 0; });
  await viewer.locator('[data-ply="0"]').waitFor();
  const root = new Chess().fen();
  await viewer.evaluate((el, fen) => { el.analysis = {fen, depth: 8, cp: 30, mate: null, pv: ['e2e4','e7e5'], san: []}; el.previewing = true; }, root);
  await viewer.locator('[data-ghost]').waitFor();
  await page.clock.runFor(850);
  await viewer.evaluate(el => el.ply = 1);
  await viewer.locator('[data-ply="1"]').waitFor();
  await page.clock.runFor(1700);
  assert.equal(await viewer.locator('[data-ghost]').count(), 0);
  const selected = new Chess(); selected.move('e4'); await expectPosition(selected);
  // Changing the motion preference during a line restores the selected root.
  await viewer.evaluate((el, fen) => { el.ply = 0; el.analysis = {fen, depth: 8, cp: 84, mate: null, pv: ['e2e4','e7e5'], san: []}; el.previewing = true; }, root);
  await viewer.locator('[data-ghost]').waitFor();
  await page.clock.runFor(850);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await viewer.locator('[data-ghost]').waitFor({state: 'detached'});
  await page.clock.runFor(2550);
  await expectPosition(new Chess(root));
  // A retained engine score stays in the bar, without inventing game evaluations.
  await viewer.evaluate(el => { el.analysis = null; el.previewing = false; el.ply = 1; });
  await viewer.locator('[data-ply="1"]').waitFor();
  await viewer.evaluate(el => el.ply = 0);
  await viewer.locator('[data-ply="0"]').waitFor();
  assert.equal(await viewer.locator('[data-eval]').textContent(), '—');
  assert.equal(await viewer.locator('.graph').count(), 0);
  assert.equal(await viewer.locator('.no-evals').textContent(), 'No game evaluations');
  assert.equal(await viewer.locator('.evalbar').getAttribute('title'), '+0.8');
  assert.deepEqual(report.errors, []);
  await writeFile('../evidence/motion/pv.json', JSON.stringify(report, null, 2) + '\n');
  console.log(`PV position oracle passed for ${report.positions.length} moves, cycle updates, hover exit and root cancellation.`);
} finally {
  await browser.close(); await new Promise(r => server.close(r));
}
