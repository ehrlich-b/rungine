import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output = resolve(process.env.PACK_EVIDENCE || '../evidence');
await mkdir(output, { recursive: true });
const manifestBytes = await readFile('web/embed/tests/fixtures/pack/manifest.json');
const manifest = JSON.parse(manifestBytes);
const files = new Map(await Promise.all(manifest.games.map(async game =>
  [game.pgn, await readFile(`web/embed/tests/fixtures/pack/${game.pgn}`)])));
const bundle = await readFile('web/viewer/rungine-viewer.js');
const huge = Buffer.alloc(4 * 1024 * 1024 + 1, 'x');
const report = { fixtureGames: manifest.games.map(game => ({ gameId: game.sourceGameId,
  bytes: files.get(game.pgn).length, sha256: createHash('sha256').update(files.get(game.pgn)).digest('hex') })),
  rejections: [], preservation: [], screenshots: [], dialogs: [], errors: [], externalRequests: [] };
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://local').pathname;
  if (path === '/') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:16px;background:#f4f4ef}rungine-viewer{display:block;max-width:580px;margin:auto}</style><script src="/viewer.js" defer></script><rungine-viewer></rungine-viewer>');
    return;
  }
  if (path === '/viewer.js') { res.setHeader('Content-Type', 'text/javascript'); res.end(bundle); return; }
  const match = path.match(/^\/(pack|corrupt|missing|gzip|overflow)\/(.+)$/);
  if (match) {
    const [, mode, name] = match;
    let data = name === 'manifest.json' ? manifestBytes : files.get(name);
    if (mode === 'missing' && name === manifest.games[1].pgn) data = undefined;
    if (mode === 'corrupt' && name === manifest.games[1].pgn) {
      data = Buffer.from(data); data[data.length - 1] ^= 1;
    }
    if (mode === 'overflow' && name !== 'manifest.json') data = huge;
    if (data) {
      if (mode === 'gzip' || mode === 'overflow') {
        res.setHeader('Content-Encoding', 'gzip'); data = gzipSync(data);
      }
      res.setHeader('Content-Length', data.length);
      res.end(data); return;
    }
  }
  res.writeHead(404); res.end('Missing');
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  page.on('dialog', dialog => { report.dialogs.push(dialog.type()); dialog.dismiss(); });
  page.on('pageerror', error => report.errors.push(String(error)));
  page.on('request', request => { if (!request.url().startsWith(origin)) report.externalRequests.push(request.url()); });
  await page.goto(origin);
  await page.waitForFunction(() => typeof document.querySelector('rungine-viewer').loadPack === 'function');
  await page.evaluate(() => {
    window.packErrors = [];
    document.querySelector('rungine-viewer').addEventListener('rungine-pack-error', event => window.packErrors.push(event.detail));
  });
  const viewer = page.locator('rungine-viewer');
  const state = viewer.locator('.viewer');
  const load = mode => page.evaluate(async mode => {
    const viewer = document.querySelector('rungine-viewer');
    try {
      const pack = await viewer.loadPack(await fetch(`/${mode}/manifest.json`), path => fetch(`/${mode}/${path}`));
      return { gameId: pack.selected.gameId, runId: pack.selected.runId,
        integrity: pack.integrity, independentlyAudited: pack.independentlyAudited };
    } catch (error) { return error.toJSON(); }
  }, mode);
  const snapshot = () => viewer.evaluate(el => {
    const root = el.shadowRoot, state = root.querySelector('.viewer');
    return { gameId: state.dataset.gameId, runId: state.dataset.runId, fen: state.dataset.fen,
      ply: state.dataset.ply, playback: root.querySelector('.play').getAttribute('aria-label'),
      header: root.querySelector('header').textContent,
      squares: [...root.querySelectorAll('.square')].map(square => square.querySelector('.piece')?.getAttribute('aria-label') ?? null) };
  });
  assert.deepEqual(await load('pack'), { gameId: 'game-1', runId: 'replay-α', integrity: 'sha256-verified', independentlyAudited: false });
  await state.locator('.square').first().waitFor();
  for (let i = 0; i < 3; i++) await viewer.getByRole('button', { name: 'Next move', exact: true }).click();
  const before = await snapshot();
  assert.equal(before.ply, '3');
  assert.equal(before.playback, 'Play');
  for (const [mode, code, gameId] of [['corrupt', 'hash', 'game-2'], ['missing', 'load', 'game-2'], ['overflow', 'size', 'game-1']]) {
    const problem = await load(mode);
    assert.equal(problem.code, code); assert.equal(problem.gameId, gameId); assert(problem.cause);
    const after = await snapshot();
    assert.deepEqual(after, before, `${mode} must retain board, selected game, cursor and pause`);
    report.rejections.push(problem);
    report.preservation.push({ mode, before, after });
  }
  await page.waitForTimeout(800);
  assert.deepEqual(await snapshot(), before, 'paused cursor stays paused after failure');
  // A correct hash cannot bypass the existing PGN parser.
  const parseError = await page.evaluate(async () => {
    const manifest = await (await fetch('/pack/manifest.json')).json();
    const data = new TextEncoder().encode('[Event "Illegal"]\n\n1. e4 e5 2. e9 *');
    manifest.games[0].bytes = data.length;
    manifest.games[0].contentSha256 = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))]
      .map(byte => byte.toString(16).padStart(2, '0')).join('');
    try {
      await document.querySelector('rungine-viewer').loadPack(new Response(JSON.stringify(manifest)),
        path => path === manifest.games[0].pgn ? data : fetch(`/pack/${path}`));
    } catch (error) { return error.toJSON(); }
  });
  assert.equal(parseError.code, 'pgn'); assert.equal(parseError.gameId, 'game-1');
  assert.deepEqual(await snapshot(), before);
  report.rejections.push(parseError);
  // Failure also leaves an actively playing replay active.
  await viewer.getByRole('button', { name: 'Play', exact: true }).click();
  assert.equal((await load('corrupt')).code, 'hash');
  await viewer.getByRole('button', { name: 'Pause', exact: true }).waitFor();
  await viewer.getByRole('button', { name: 'Pause', exact: true }).click();
  // Exercise real HTTP Content-Encoding; fetch must expose decoded bytes.
  assert.equal((await load('gzip')).gameId, 'game-1');
  // A successful admission clears an explicit seek from the prior game.
  await viewer.evaluate(el => { el.ply = 3; });
  await page.waitForFunction(() => document.querySelector('rungine-viewer').shadowRoot.querySelector('.viewer').dataset.ply === '3');
  await page.evaluate(async () => {
    const viewer = document.querySelector('rungine-viewer');
    await viewer.loadPack(await fetch('/pack/manifest.json'), path => fetch(`/pack/${path}`),
      { runId: 'replay-α', gameId: 'game-2' });
  });
  await page.waitForFunction(() => {
    const state = document.querySelector('rungine-viewer').shadowRoot.querySelector('.viewer');
    return state.dataset.gameId === 'game-2';
  });
  assert.equal((await snapshot()).ply, '0');
  // A slow older archive cannot overwrite a newer direct PGN load.
  await page.evaluate(async () => {
    const manifest = await (await fetch('/pack/manifest.json')).json();
    window.pending = document.querySelector('rungine-viewer').loadPack(new Response(JSON.stringify(manifest)), async path => {
      if (path === manifest.games[0].pgn) await new Promise(resolve => { window.releasePack = resolve; });
      return fetch(`/pack/${path}`);
    }).then(() => null, error => error.toJSON());
  });
  await page.waitForFunction(() => !!window.releasePack);
  await viewer.evaluate(el => { el.pgn = '[White "Newer direct game"]\n\n1. c4 *'; });
  await viewer.locator('header').filter({ hasText: 'Newer direct game' }).waitFor();
  const direct = await snapshot();
  const superseded = await page.evaluate(async () => { window.releasePack(); return window.pending; });
  assert.equal(superseded.code, 'superseded');
  assert.deepEqual(await snapshot(), direct);
  report.rejections.push(superseded);
  // Existing layout at zero, one, eight and the 512-game admission limit.
  // Archive count is a host concern; the viewer displays just its selected game.
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const count of [0, 1, 8, 512]) {
      if (!count) await viewer.evaluate(el => { el.pgn = ''; });
      const result = await page.evaluate(async count => {
        const value = await (await fetch('/pack/manifest.json')).json();
        value.games = Array.from({ length: count }, (_, i) => ({ ...value.games[0], sourceGameId: `capture-${i}` }));
        try {
          const pack = await document.querySelector('rungine-viewer').loadPack(new Response(JSON.stringify(value)), path => fetch(`/pack/${path}`));
          return { count: pack.games.length };
        } catch (error) { return error.toJSON(); }
      }, count);
      if (count) {
        assert.equal(result.count, count);
        await viewer.locator('.square').first().waitFor();
        await page.waitForFunction(() => document.querySelector('rungine-viewer').shadowRoot.querySelector('.viewer').dataset.gameId === 'capture-0');
      } else {
        assert.equal(result.code, 'manifest');
        await viewer.getByRole('status').filter({ hasText: 'No game loaded' }).waitFor();
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const name = `admission-${width}-${count}.png`;
      await page.screenshot({ path: resolve(output, name) });
      report.screenshots.push({ width, games: count, name });
    }
  }
  assert.deepEqual(report.dialogs, []);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.externalRequests, []);
  const events = await page.evaluate(() => window.packErrors);
  assert(events.some(event => event.code === 'hash' && event.gameId === 'game-2'));
  report.structuredErrorEvents = events;
  report.chromium = browser.version();
  await writeFile(resolve(output, 'admission.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ fixtureGames: report.fixtureGames, rejected: report.rejections.map(error => error.code),
    preservedAfter: report.preservation.map(test => test.mode), screenshots: report.screenshots.length,
    dialogs: report.dialogs, errors: report.errors, externalRequests: report.externalRequests, chromium: report.chromium }, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise(done => server.close(done));
}
