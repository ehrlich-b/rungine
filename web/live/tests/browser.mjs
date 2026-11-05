import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const { Chess } = require('chess.js');
const root = process.cwd();
const evidence = resolve(process.env.LIVE_EVIDENCE || '../evidence');
const scratch = resolve(process.env.LIVE_SCRATCH || '../scratch');
await mkdir(evidence, { recursive: true }); await mkdir(scratch, { recursive: true });
const run = await mkdtemp(scratch + '/live-');
const feed = resolve(run, 'feed');
const binary = resolve(scratch, 'rungine-tournament');
const ngn = resolve(scratch, 'ngn');
const proxy = resolve('web/live/tests/ngn-proxy.mjs');
const engineLog = resolve(run, 'bestmoves.jsonl');
const observed = Array.from({ length: 8 }, () => []);
execFileSync('go', ['build', '-p', '2', '-o', binary, './cmd/rungine-tournament'], { stdio: 'inherit' });
execFileSync('go', ['build', '-p', '2', '-trimpath', '-o', ngn, '.'], { cwd: 'web/live/tests/ngn', stdio: 'inherit' });
const report = { timeControl: '5+0.05', concurrency: 2, gamesRequested: 8, pollMs: 200, writerMs: 50, measurement: 'real NGN bestmove stdout receipt in a transparent proxy to the painted browser frame for each independently verified position; host process.hrtime monotonic clock at both ends', games: [], samples: [], errors: [], externalRequests: [], dialogs: [], screenshots: [] };
const fixtures = new Map();
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer(async (req, res) => {
 try {
  let path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
  if (fixtures.has(path)) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(fixtures.get(path))); return; }
  let full;
  if (path.startsWith('/feed/')) full = resolve(feed, path.slice(6));
  else { if (path.endsWith('/')) path += 'index.html'; full = resolve(root, '.' + path); if (!full.startsWith(root + sep)) throw Error('outside root'); }
  const data = await readFile(full);
  res.writeHead(200, { 'Content-Type': mime[extname(full)] || 'text/plain', 'Cache-Control': 'no-store' }); res.end(data);
 } catch { res.writeHead(404); res.end('Missing'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser, child;
const fatal = [];
try {
 process.env.TMPDIR = await mkdtemp('/work/cache/rungine-live-browser-');
 browser = await chromium.launch({ headless: true, executablePath: '/work/cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
 const pages = await Promise.all(Array.from({ length: 8 }, async (_, i) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(15000);
  await page.exposeFunction('recordLiveDisplay', detail => observed[i].push({ ...detail, displayedMonoNs: process.hrtime.bigint().toString() }));
  page.on('pageerror', e => report.errors.push(String(e)));
  page.on('dialog', d => { report.dialogs.push(d.type()); void d.dismiss(); });
  page.on('request', r => { if (!r.url().startsWith(origin)) report.externalRequests.push(r.url()); });
  await page.addInitScript(() => {
   window.displays = []; window.readyGames = [];
   document.addEventListener('rungine-live-display', e => { window.displays.push(e.detail); void window.recordLiveDisplay(e.detail); });
   document.addEventListener('rungine-live-ready', e => window.readyGames.push(e.detail));
  });
  return page;
 }));
 const args = ['--engine', `NGN experimental development long-name White=${proxy}`, '--engine', `NGN reference development long-name Black=${proxy}`, '--games', '8', '--tc', '5+0.05', '--concurrency', '2', '--live-dir', feed, '--output', resolve(run, 'games.pgn')];
 report.command = [binary, ...args];
 child = spawn(binary, args, { cwd: run, env: { ...process.env, GOMAXPROCS: '1', NGN_BINARY: ngn, LIVE_ENGINE_LOG: engineLog } });
 let stdout = '', stderr = '';
 child.stdout.on('data', c => stdout += c); child.stderr.on('data', c => stderr += c);
 const exited = new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', (code, signal) => code === 0 ? resolve() : reject(Error(`runner ${code}/${signal}: ${stderr}`))); });
 // Each observer selects one real game as soon as its row exists, so all
 // games and each position receive a first-display timestamp.
 await Promise.all(pages.map(async (page, i) => {
  await page.goto(origin + '/web/live/?feed=/feed/');
  const row = page.locator(`[data-game="${i + 1}"].game`);
  await row.waitFor({ timeout: 180000 });
  await row.click();
  await page.waitForFunction(id => window.readyGames.some(d => d.id === id && d.state === 'finished'), i + 1, { timeout: 180000 });
 }));
 await exited;
 await writeFile(resolve(evidence, 'live-runner.log'), stdout + stderr);
 const emissions = (await readFile(engineLog, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
 await writeFile(resolve(evidence, 'live-bestmoves.jsonl'), await readFile(engineLog));
 const index = JSON.parse(await readFile(resolve(feed, 'index.json'), 'utf8'));
 assert.equal(index.games.length, 8);
 let concatenated = '';
 const usedEngines = new Set();
 const normalized = fen => { const fields = fen.split(' '); fields[3] = '-'; return fields.join(' '); };
 for (let i = 0; i < 8; i++) {
  const game = JSON.parse(await readFile(resolve(feed, `game-${i + 1}.json`), 'utf8'));
  assert.equal(game.state, 'finished'); assert.equal(game.error, undefined); assert(game.moves.length > 4);
  const events = observed[i].filter(d => d.id === i + 1);
  const first = new Map();
  for (const event of events) if (!first.has(event.ply)) first.set(event.ply, event);
  const chess = new Chess();
  const lag = [];
  const history = [];
  const enginePIDs = [];
  for (const move of game.moves) {
   assert(first.has(move.Ply), `game ${i + 1}, ply ${move.Ply} was never displayed`);
   const position = 'position startpos' + (history.length ? ' moves ' + history.join(' ') : '');
   const positionHash = createHash('sha256').update(position).digest('hex');
   const side = (move.Ply - 1) % 2;
   const received = Date.parse(move.BestMoveAt);
   const emitted = emissions.filter(e => e.positionHash === positionHash && e.move === move.UCI && e.wallMs <= received + 1 && received - e.wallMs < 1000 && (enginePIDs[side] ? e.enginePID === enginePIDs[side] : !usedEngines.has(e.enginePID))).sort((a, b) => b.wallMs - a.wallMs)[0];
   assert(emitted, `unmatched bestmove game ${i + 1} ply ${move.Ply}`);
   if (!enginePIDs[side]) { enginePIDs[side] = emitted.enginePID; usedEngines.add(emitted.enginePID); }
   const shown = first.get(move.Ply);
   chess.move({ from: move.UCI.slice(0, 2), to: move.UCI.slice(2, 4), promotion: move.UCI[4] });
   assert.equal(normalized(shown.fen), normalized(chess.fen()), `game ${i + 1} ply ${move.Ply} FEN`);
   const expectedPieces = [...chess.fen().split(' ')[0].replaceAll('/', '')].flatMap(c => /[1-8]/.test(c) ? Array(Number(c)).fill(null) : [c]);
   assert.deepEqual(shown.pieces, expectedPieces, `game ${i + 1} ply ${move.Ply} board`);
   const ms = Number(BigInt(shown.displayedMonoNs) - BigInt(emitted.monoNs)) / 1e6;
   assert(ms >= 0 && Number.isFinite(ms), `invalid monotonic lag ${ms} game ${i + 1} ply ${move.Ply}`);
   history.push(move.UCI);
   lag.push(ms); report.samples.push({ game: i + 1, ply: move.Ply, bestMoveAt: move.BestMoveAt, enginePID: emitted.enginePID, proxyWallMs: emitted.wallMs, displayedAt: shown.displayedAt, bestMoveMonoNs: emitted.monoNs, displayedMonoNs: shown.displayedMonoNs, frameTime: shown.frameTime, fen: shown.fen, pieces: shown.pieces, lagMs: ms });
  }
  assert.equal(new Set(events.map(e => e.frameTime)).size, events.length, 'each position requires a distinct frame');
  const viewer = pages[i].locator('rungine-viewer');
  assert.equal(await viewer.evaluate(el => el.pgn), game.pgn);
  assert.equal(Number(await viewer.locator('[data-ply]').getAttribute('data-ply')), game.moves.length);
  const actualFen = await viewer.locator('[data-fen]').getAttribute('data-fen');
  assert.equal(normalized(actualFen), normalized(game.fen));
  // Verify actual board squares as well as the component's FEN metadata.
  const pieces = await viewer.locator('.square').evaluateAll(squares => squares.map(s => s.querySelector('.piece')?.getAttribute('aria-label') || null));
  const expected = [...game.fen.split(' ')[0].replaceAll('/', '')].flatMap(c => /[1-8]/.test(c) ? Array(Number(c)).fill(null) : [c]);
  assert.deepEqual(pieces, expected);
  concatenated += game.pgn + '\n\n';
  report.games.push({ id: game.id, plies: game.moves.length, result: game.result, finalPGNEqual: true, finalFENEqual: true, renderedSquaresChecked: 64, displayedPlies: first.size });
  await writeFile(resolve(evidence, `game-${i + 1}.json`), JSON.stringify(game));
 }
 const output = await readFile(resolve(run, 'games.pgn'), 'utf8');
 assert.equal(concatenated, output);
 await writeFile(resolve(evidence, 'live-final.pgn'), output);
 report.finalPGNEqual = true;
 report.ngnSHA256 = createHash('sha256').update(await readFile(ngn)).digest('hex');
 report.ngnSource = JSON.parse(await readFile('third_party/ngn/SOURCE.json', 'utf8')).commit;
 const sorted = report.samples.map(s => s.lagMs).sort((a, b) => a - b);
 report.p95Ms = sorted[Math.ceil(sorted.length * .95) - 1]; report.maxMs = sorted.at(-1);
 // An opening contributes PGN plies that do not appear in searched moves.
 const opening = { ...index.games[0], id: 99, state: 'running' };
 fixtures.set('/opening/index.json', { version: 1, games: [opening], retained: 64 });
 const game = { ...opening, moves: [{ Ply: 3 }, { Ply: 4 }], pgn: '[Event "Opening"]\n\n1. e4 e5 2. Nf3 Nc6 *' };
 fixtures.set('/opening/game-99.json', game);
 const openingPage = pages[0];
 await openingPage.goto(origin + '/web/live/?feed=/opening/');
 await openingPage.waitForFunction(() => document.querySelector('rungine-viewer').dataset.plies === '4');
 const openingChess = new Chess(); openingChess.loadPgn(game.pgn);
 assert.equal(await openingPage.locator('rungine-viewer [data-fen]').getAttribute('data-fen'), openingChess.fen());
 // Reload a longer snapshot and verify restoration advances through all plies.
 game.moves.push({ Ply: 5 }, { Ply: 6 });
 game.pgn = '[Event "Opening"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *';
 await openingPage.waitForFunction(() => document.querySelector('rungine-viewer').dataset.plies === '6');
 openingChess.loadPgn(game.pgn);
 assert.equal(await openingPage.locator('rungine-viewer [data-fen]').getAttribute('data-fen'), openingChess.fen());
 opening.state = game.state = 'finished';
 await openingPage.reload();
 await openingPage.waitForFunction(() => document.querySelector('rungine-viewer').dataset.plies === '6');
 assert.equal(await openingPage.locator('rungine-viewer [data-fen]').getAttribute('data-fen'), openingChess.fen());
 // UI boundaries: empty, one, limit, realistic longer list and long names.
 const page = pages[0];
 for (const count of [0, 1, 8, 12]) {
  const games = Array.from({ length: count }, (_, i) => ({ ...index.games[i % 8], id: i + 1, white: 'NGN development candidate with a long name', black: 'NGN reference build with a long name' }));
  fixtures.set('/fixture/index.json', { version: 1, games, retained: 64 });
  for (const g of games) {
   const source = JSON.parse(await readFile(resolve(feed, `game-${(g.id - 1) % 8 + 1}.json`), 'utf8'));
   const pgn = source.pgn.replace(/\[White "[^"]*"\]/, `[White "${g.white}"]`).replace(/\[Black "[^"]*"\]/, `[Black "${g.black}"]`);
   fixtures.set(`/fixture/game-${g.id}.json`, { ...source, id: g.id, white: g.white, black: g.black, pgn });
  }
  for (const width of [390, 1440]) {
   await page.setViewportSize({ width, height: 1000 });
   await page.goto(origin + '/web/live/?feed=/fixture/');
   await page.waitForFunction(n => document.querySelector('#count').textContent === String(n), count);
   if (count) {
    const finalGame = fixtures.get(`/fixture/game-${count}.json`);
    await page.waitForFunction(plies => Number(document.querySelector('rungine-viewer').dataset.plies) === plies, finalGame.moves.length);
    assert.equal(await page.locator('rungine-viewer strong').first().textContent(), 'NGN development candidate with a long name');
   }
   assert.equal(await page.locator('.game').count(), Math.min(8, count));
   if (count > 8) assert.equal(await page.locator('#more').textContent(), '+4 more');
   assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
   const name = `live-${count}-${width}.png`;
   await page.screenshot({ path: resolve(evidence, name), fullPage: true }); report.screenshots.push(name);
  }
  if (count > 8) { await page.locator('#more').click(); assert.equal(await page.locator('.game').count(), count); }
 }
 assert(report.p95Ms <= 1000, `p95 lag ${report.p95Ms}ms`);
 // Recover inline from an unavailable feed; no modal and no unhandled rejection.
 await page.goto(origin + '/web/live/?feed=/unavailable/');
 await page.getByRole('status').filter({ hasText: 'Reconnecting' }).waitFor();
 assert.deepEqual(report.errors, []); assert.deepEqual(report.dialogs, []); assert.deepEqual(report.externalRequests, []);
} catch (e) { fatal.push(String(e.stack || e)); throw e; }
finally {
 report.failures = fatal;
 await writeFile(resolve(evidence, 'live-feed.json'), JSON.stringify(report, null, 2) + '\n');
 child?.kill('SIGTERM'); await browser?.close(); await new Promise(r => server.close(r));
}
console.log(JSON.stringify({ games: report.games.length, samples: report.samples.length, p95Ms: report.p95Ms, finalPGNEqual: report.finalPGNEqual, screenshots: report.screenshots.length }));
