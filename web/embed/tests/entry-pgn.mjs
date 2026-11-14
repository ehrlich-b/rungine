// Exercise the public controller against each independently registered element.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const root = resolve(process.env.VIEWER_ASSET_ROOT || '.');
const output = resolve(process.env.ENTRY_EVIDENCE || '../evidence/entries');
await mkdir(output, { recursive: true });
const black = await readFile('web/viewer/tests/fixtures/tournament-black.pgn', 'utf8');
const server = createServer(async (req, res) => {
  const files = { '/classic.js': 'web/viewer/rungine-viewer.js', '/controller.js': 'web/embed/controller.js' };
  if (files[req.url]) {
    res.setHeader('Content-Type', 'text/javascript');
    res.end(await readFile(resolve(root, files[req.url])));
  } else res.end('<!doctype html><link rel="icon" href="data:,"><rungine-viewer></rungine-viewer>');
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const report = { root, cases: [], errors: [] };
try {
  for (const mode of ['classic', 'esm']) {
    const page = await browser.newPage();
    page.on('pageerror', e => report.errors.push(String(e)));
    await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
    await page.goto(origin);
    if (mode === 'classic') await page.addScriptTag({ url: origin + '/classic.js' });
    const cases = await page.evaluate(async ({ black }) => {
      const { createViewer } = await import('/controller.js');
      const element = document.querySelector('rungine-viewer');
      const viewer = createViewer(element);
      await viewer.ready;
      const results = [];
      for (const [name, pgn, ply] of [
        ['CR', '1. e4 ; comment\re5 *', 2],
        ['LF', '1. e4 ; comment\ne5 *', 2],
        ['CRLF', '1. e4 ; comment\r\ne5 *', 2],
        ['tournament-black', black, 1],
      ]) {
        const contentSha256 = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pgn)))].map(n => n.toString(16).padStart(2, '0')).join('');
        const loaded = await viewer.load({ version: 1, runId: 'export', gameId: name, epoch: 0, revision: 0,
          pgn, contentSha256, state: 'running', result: null, score: null,
          provenance: { kind: 'inline', sourceId: null, white: { name: null, version: null, binarySha256: null }, black: { name: null, version: null, binarySha256: null } } });
        const sought = await viewer.seek({ ply });
        results.push({ name, expectedPly: ply, loaded, sought });
      }
      viewer.destroy();
      return results;
    }, { black });
    report.cases.push(...cases.map(result => ({ mode, ...result })));
    await page.close();
  }
  await writeFile(resolve(output, 'entry-pgn.json'), JSON.stringify(report, null, 2) + '\n');
  for (const result of report.cases) {
    assert.equal(result.loaded.status, 'ok', `${result.mode}/${result.name} load`);
    assert.equal(result.sought.status, 'ok', `${result.mode}/${result.name} seek`);
    assert.equal(result.sought.snapshot.ply, result.expectedPly, `${result.mode}/${result.name} actual ply`);
    assert.match(result.sought.snapshot.fen, result.expectedPly === 1 ? /^rnbqkbnr\/pp1ppppp\/8\/2p5\/4P3/ : /^rnbqkbnr\/pppp1ppp\/8\/4p3\/4P3/);
  }
  assert.deepEqual(report.errors, []);
  console.log('PASS: createViewer/load/seek, classic and ESM, CR/LF/CRLF and exact tournament export');
} finally { await browser.close(); await new Promise(done => server.close(done)); }
