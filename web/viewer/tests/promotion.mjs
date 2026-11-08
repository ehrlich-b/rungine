// A promotion is the same travelling piece when replayed in either direction.
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {Chess} from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const {chromium} = require('@playwright/test');
const bundle = await readFile('web/viewer/rungine-viewer.js');
const server = createServer((req, res) => {
  res.setHeader('Content-Type', req.url === '/viewer.js' ? 'text/javascript' : 'text/html');
  res.end(req.url === '/viewer.js' ? bundle : '<rungine-viewer></rungine-viewer><script src="/viewer.js"></script>');
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({headless: true});
const report = {cases: [], errors: [], dialogs: []};
try {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  page.on('pageerror', e => report.errors.push(String(e)));
  page.on('dialog', d => { report.dialogs.push(d.type()); d.dismiss(); });
  await page.addInitScript(() => {
    window.motionCalls = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function(frames, options) {
      window.motionCalls.push({square: this.closest('[data-square]')?.dataset.square,
        piece: this.getAttribute('aria-label'), capture: this.classList.contains('capture'), frames});
      return animate.call(this, frames, options);
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const viewer = page.locator('rungine-viewer');
  const oracle = async chess => {
    const actual = await viewer.locator('[data-square] .piece').evaluateAll(pieces =>
      Object.fromEntries(pieces.map(p => [p.closest('[data-square]').dataset.square, p.getAttribute('aria-label')])));
    const expected = Object.fromEntries(chess.board().flat().filter(Boolean).map(p =>
      [p.square, p.color === 'w' ? p.type.toUpperCase() : p.type]));
    assert.deepEqual(actual, expected);
  };
  for (const color of ['w', 'b']) for (const promoted of ['q', 'r', 'b', 'n']) for (const capture of [false, true]) {
    const fen = color === 'w'
      ? `${capture ? '1r2k3' : '4k3'}/P7/8/8/8/8/8/4K3 w - - 0 1`
      : `4k3/8/8/8/8/8/p7/${capture ? '1R2K3' : '4K3'} b - - 0 1`;
    const chess = new Chess(fen), from = color === 'w' ? 'a7' : 'a2';
    const to = `${capture ? 'b' : 'a'}${color === 'w' ? '8' : '1'}`;
    const move = chess.move({from, to, promotion: promoted});
    const pgn = `[SetUp "1"]\n[FEN "${fen}"]\n[Result "*"]\n\n${color === 'w' ? '1.' : '1...'} ${move.san} {[%eval 0.30]} *`;
    await viewer.evaluate((el, pgn) => { el.pgn = pgn; el.ply = 0; }, pgn);
    await viewer.locator('[data-ply="0"]').waitFor();
    await viewer.locator('.graph').waitFor();
    for (const control of ['buttons', 'river']) for (const direction of ['forward', 'backward']) {
      await page.evaluate(() => { window.motionCalls = []; });
      const forward = direction === 'forward', ply = forward ? 1 : 0;
      if (control === 'buttons') await viewer.getByRole('button', {name: forward ? 'Next move' : 'Previous move', exact: true}).click();
      else await viewer.locator('#seek').fill(String(ply));
      await viewer.locator(`[data-ply="${ply}"]`).waitFor();
      const calls = await page.evaluate(() => window.motionCalls);
      // Svelte actions can run before a reused capture span's aria-label
      // updates. Assert its square/keyframes and the complete settled board.
      const glide = calls.find(c => c.square === (forward ? to : from));
      assert(glide, `${color} ${promoted} capture=${capture} ${control} ${direction}: missing glide ${JSON.stringify(calls)}`);
      assert.match(glide.frames[0].transform, /^translate\(/);
      assert.notEqual(glide.frames[0].transform, 'translate(0px,0px)');
      assert.equal(calls.filter(c => c.capture).length, forward && capture ? 1 : 0, 'promoting piece must never shrink as a capture');
      await oracle(forward ? chess : new Chess(fen));
      report.cases.push({color, promoted, capture, control, direction, glide: glide.frames[0].transform});
    }
  }
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.evaluate(() => { window.motionCalls = []; });
  await viewer.getByRole('button', {name: 'Next move', exact: true}).click();
  await viewer.getByRole('button', {name: 'Previous move', exact: true}).click();
  assert.deepEqual(await page.evaluate(() => window.motionCalls), []);
  assert.equal(await viewer.evaluate(el => el.shadowRoot.getAnimations({subtree:true}).length), 0);
  report.reducedMotion = true;
  assert.deepEqual(report.errors, []); assert.deepEqual(report.dialogs, []);
  await mkdir('../evidence/motion', {recursive:true});
  await writeFile('../evidence/motion/promotion.json', JSON.stringify(report, null, 2) + '\n');
  console.log(`Promotion motion passed ${report.cases.length} forward/backward button/river cases with full position oracles.`);
} finally { await browser.close(); await new Promise(r => server.close(r)); }
