import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, extname, sep } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output = resolve(process.env.VIEWER_EVIDENCE ?? '../evidence/viewer');
await mkdir(output, { recursive: true });
const root = process.cwd();
const pgn = '[White "Long White Engine Development Build"]\n[Black "Long Black Engine Development Build"]\n\n1. f3 e5 2. g4 Qh4# {[%eval #0]} 0-1';
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/') { res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><style>body{margin:0;padding:8px}rungine-viewer{max-width:650px;margin:auto}</style><rungine-viewer></rungine-viewer>'); return; }
  if (path === '/pending.pgn') return; // Held until source replacement aborts the fetch.
  if (path === '/delayed.pgn' || path === '/next.pgn') { await new Promise(r => setTimeout(r, 80)); res.end(pgn); return; }
  try {
    const file = resolve(root, '.' + path);
    assert(file.startsWith(root + sep));
    res.setHeader('Content-Type', extname(file) === '.js' ? 'text/javascript' : 'text/plain');
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const report = { checks: [], errors: [], dialogs: [], screenshots: [] };
let browser;
try {
  browser = await chromium.launch({ headless: true, env: { ...process.env, TMPDIR: '/work/cache' }, args: ['--no-sandbox'] });
  for (const asset of ['web/viewer/rungine-viewer.js', 'web/embed/controller.js']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', error => report.errors.push(String(error)));
    page.on('dialog', dialog => { report.dialogs.push(dialog.type()); dialog.dismiss(); });
    await page.goto(origin);
    await page.addScriptTag({ url: origin + '/' + asset, type: asset.includes('controller') ? 'module' : undefined });
    const viewer = page.locator('rungine-viewer');
    await viewer.evaluate((el, pgn) => el.pgn = pgn, pgn);
    await viewer.locator('[data-ply="0"]').waitFor();
    await viewer.evaluate(el => el.ply = 4);
    await viewer.locator('[data-ply="4"]').waitFor();
    const label = await viewer.locator('[data-eval]').textContent();
    report.checks.push({ asset, check: 'Black checkmate label', actual: label, expected: '-M0', passed: label === '-M0' });
    // A consumed legacy seek must never move the cursor of another source.
    for (const method of ['inline', 'fetch', 'controller']) {
      if (method === 'controller' && !asset.includes('controller')) continue;
      await viewer.evaluate((el, pgn) => el.pgn = pgn, pgn);
      await viewer.locator('.square').first().waitFor();
      await viewer.evaluate(el => el.ply = 3);
      await viewer.locator('[data-ply="3"]').waitFor();
      const actual = await viewer.evaluate(async (el, { method, pgn }) => {
        if (method === 'inline') el.pgn = '1. d4 d5 *';
        else if (method === 'fetch') el.setAttribute('src', '/delayed.pgn');
        else {
          el.removeAttribute('src');
          const { createViewer } = await import('/web/embed/controller.js');
          const viewer = createViewer(el);
          const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pgn)));
          await viewer.load({ version: 1, runId: 'seek', gameId: 'new-game', epoch: 0, revision: 0, pgn,
            contentSha256: [...bytes].map(b => b.toString(16).padStart(2, '0')).join(''), state: 'finished', result: '0-1', score: null,
            provenance: { kind: 'inline', sourceId: null, white: { name: null, version: null, binarySha256: null }, black: { name: null, version: null, binarySha256: null } } });
        }
        await new Promise(resolve => setTimeout(resolve, 180));
        return Number(el.shadowRoot.querySelector('[data-ply]').dataset.ply);
      }, { method, pgn });
      report.checks.push({ asset, check: `${method} load resets old seek`, actual, expected: 0, passed: actual === 0 });
      await viewer.evaluate(el => el.removeAttribute('src'));
    }
    // A new seek sent while an asynchronous source is loading still applies.
    await viewer.evaluate(el => { el.setAttribute('src', '/delayed.pgn?new'); el.ply = 2; });
    await viewer.locator('[data-ply="2"]').waitFor();
    report.checks.push({ asset, check: 'new seek during fetch', passed: true });
    // An unconsumed request belongs to the fetch that was current when sent.
    for (const replacement of ['fetch', 'inline']) {
      await viewer.evaluate(el => el.setAttribute('src', '/pending.pgn'));
      await viewer.locator('[role="status"]').waitFor();
      await viewer.evaluate((el, replacement) => {
        el.ply = 3;
        if (replacement === 'fetch') el.setAttribute('src', '/next.pgn');
        else { el.removeAttribute('src'); el.pgn = '1. d4 d5 2. c4 e6 *'; }
      }, replacement);
      await viewer.locator('.square').first().waitFor();
      const actual = Number(await viewer.locator('[data-ply]').getAttribute('data-ply'));
      report.checks.push({ asset, check: `${replacement} replacement discards pending seek`, actual, expected: 0, passed: actual === 0 });
      await viewer.evaluate(el => el.removeAttribute('src'));
    }
    if (process.env.VIEWER_SCREENSHOTS === '1' && asset.includes('controller')) {
      for (const plies of [0, 1, 24, 32]) {
        const moves = Array.from({ length: plies }, (_, i) => ['Nf3', 'Nf6', 'Ng1', 'Ng8'][i % 4]).join(' ');
        await viewer.evaluate((el, moves) => { el.removeAttribute('src'); el.setAttribute('compact', ''); el.style.height = '400px'; el.pgn = '[White "Long White Engine Development Build"]\n[Black "Long Black Engine Development Build"]\n\n' + moves + ' *'; }, moves);
        await viewer.locator('.count').filter({ hasText: `0 / ${plies}` }).waitFor();
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 520 });
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          const name = `viewer-${width}-${plies}.png`;
          await page.screenshot({ path: resolve(output, name), fullPage: true });
          report.screenshots.push(name);
          report.geometry ??= [];
          report.geometry.push(await viewer.evaluate((el, name) => {
            const r = x => { const b=x.getBoundingClientRect(); return {left:b.left,top:b.top,right:b.right,bottom:b.bottom}; };
            const squares=Array.from(el.shadowRoot.querySelectorAll('.square'),r);
            const board={left:Math.min(...squares.map(b=>b.left)),top:Math.min(...squares.map(b=>b.top)),right:Math.max(...squares.map(b=>b.right)),bottom:Math.max(...squares.map(b=>b.bottom))};
            const moves=r(el.shadowRoot.querySelector('.move-list')), nav=r(el.shadowRoot.querySelector('nav'));
            const area=b=>Math.max(0,Math.min(board.right,b.right)-Math.max(board.left,b.left))*Math.max(0,Math.min(board.bottom,b.bottom)-Math.max(board.top,b.top));
            return {name,squares:squares.length,board,moves,nav,boardMovesOverlap:area(moves),boardNavOverlap:area(nav)};
          },name));
          if (plies > 0) {
            await viewer.getByRole('button', { name: 'Next move' }).click();
            await viewer.locator('[data-ply="1"]').waitFor();
            await viewer.evaluate(el => el.ply = 0);
            await viewer.locator('[data-ply="0"]').waitFor();
          }
        }
      }
    }
    await page.close();
  }
  await writeFile(resolve(output, 'checks.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.dialogs, []);
  assert(report.checks.every(check => check.passed), 'viewer regression checks failed');
  assert.equal(report.geometry?.length, 8);
  for (const geometry of report.geometry) {
    assert.equal(geometry.squares, 64, geometry.name);
    assert.equal(geometry.boardMovesOverlap, 0, geometry.name + ' board/moves overlap');
    assert.equal(geometry.boardNavOverlap, 0, geometry.name + ' board/navigation overlap');
  }
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
