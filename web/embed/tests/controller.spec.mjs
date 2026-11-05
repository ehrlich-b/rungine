import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';

const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const root = process.cwd();
const output = resolve(process.env.CONTROLLER_EVIDENCE ?? '../evidence');
await mkdir(output, { recursive: true });
const fixture = 'web/examples/ngn/ngn-vs-black-marlin.pgn';
const oracle = JSON.parse(execFileSync('go', ['run', './web/viewer/tests/oracle', fixture], {
  encoding: 'utf8', env: { ...process.env, GOFLAGS: '-p=2' },
}));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.pgn': 'text/plain', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (path === '/module-only') {
      res.setHeader('Content-Type', 'text/html');
      res.end('<!doctype html><rungine-viewer></rungine-viewer>');
      return;
    }
    const full = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
    if (!full.startsWith(root + sep)) throw new Error('outside root');
    res.setHeader('Content-Type', mime[extname(full)] ?? 'application/octet-stream');
    res.end(await readFile(full));
  } catch { res.writeHead(404); res.end('Missing'); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const report = { fixture, oracleFinalFEN: oracle.positions.at(-1), modes: [], errors: [], dialogs: [], externalRequests: [] };
let browser;
try {
  browser = await chromium.launch({ headless: true,
    executablePath: '/work/cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    env: { ...process.env, TMPDIR: '/work/cache' }, args: ['--no-sandbox'] });
  for (const mode of ['classic-and-module', 'module-only']) {
    const page = await browser.newPage();
    page.on('pageerror', error => report.errors.push(String(error)));
    page.on('dialog', dialog => { report.dialogs.push(dialog.type()); dialog.dismiss(); });
    page.on('request', request => { if (!request.url().startsWith(origin)) report.externalRequests.push(request.url()); });
    await page.goto(origin + (mode === 'module-only' ? '/module-only' : '/web/examples/ngn/'));
    if (mode !== 'module-only') await page.locator('rungine-viewer').first().locator('.square').first().waitFor();
    const result = await page.evaluate(async ({ fixture, positions }) => {
      const { createViewer, VIEWER_PROTOCOL_VERSION } = await import('/web/embed/controller.js');
      const element = document.querySelector('rungine-viewer');
      const events = [], legacy = [];
      element.addEventListener('rungine-position', event => legacy.push(event.detail));
      const viewer = createViewer(element, { instanceId: 'oracle-game', orientation: 'black' });
      let duplicateRejected = false;
      try { createViewer(element); } catch { duplicateRejected = true; }
      for (const type of ['ready', 'position', 'load', 'destroy']) viewer.on(type, event => events.push({ type, ...event }));
      const ready = await viewer.ready;
      const orientation = viewer.setOrientation('black');
      const pgn = await (await fetch('/' + fixture)).text();
      const hash = async pgn => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pgn)))].map(n => n.toString(16).padStart(2, '0')).join('');
      const envelope = { version: 1, runId: 'authentic-ngn', gameId: 'black-marlin', epoch: 0, revision: 0,
        pgn, contentSha256: await hash(pgn), state: 'finished', result: '1-0', score: null,
        provenance: { kind: 'inline', sourceId: null, white: { name: null, version: null, binarySha256: null }, black: { name: null, version: null, binarySha256: null } } };
      const loaded = await viewer.load(envelope);
      const final = await viewer.seek({ ply: positions.length - 1 });
      const squares = [...element.shadowRoot.querySelectorAll('.square')].map(square => square.querySelector('.piece')?.getAttribute('aria-label') ?? null);
      const back = await viewer.seek({ ply: 8 });
      const playing = viewer.play();
      const paused = viewer.pause();
      const snapshot = viewer.snapshot();
      const invalid = [];
      for (const ply of [-1, 0.5, positions.length, NaN, Infinity, '1', null]) invalid.push(await viewer.seek({ ply }));
      invalid.push(await viewer.seek(null));
      const malformed = [];
      for (const bad of [null, {}, { ...envelope, version: 2 }, { ...envelope, contentSha256: '0'.repeat(64) },
        { ...envelope, pgn: '1. e9 *', contentSha256: await hash('1. e9 *') }]) malformed.push(await viewer.load(bad));
      const afterErrors = viewer.snapshot();
      const overlappingLoads = await Promise.all([viewer.load(envelope), viewer.load({ ...envelope, gameId: 'newer' })]);
      const overlappingSeeks = await Promise.all([viewer.seek({ ply: 4 }), viewer.seek({ ply: 8 })]);
      const seekThenLoad = await Promise.all([viewer.seek({ ply: 4 }), viewer.load(envelope)]);
      const pending = viewer.load(envelope);
      const sourceReady = new Promise(resolve => element.addEventListener('rungine-position', resolve, { once: true }));
      element.pgn = '1. d4 d5 *'; // Legacy src still wins on the authentic example.
      const legacySuperseded = await pending;
      await sourceReady;
      const legacyPrecedence = await viewer.seek({ ply: element.hasAttribute('src') ? positions.length - 1 : 2 });
      const propertyReady = new Promise(resolve => element.addEventListener('rungine-position', resolve, { once: true }));
      element.removeAttribute('src');
      element.pgn = '1. d4 (1. e4 e5 2. Nf3) d5 *';
      await propertyReady;
      const mainlineEnd = await viewer.seek({ ply: 2 });
      const variationPly = await viewer.seek({ ply: 3 });
      const restored = await viewer.load(envelope);
      viewer.play();
      const playingError = await viewer.load({});
      viewer.pause();
      const unsubscribeState = { count: 0 };
      const unsubscribe = viewer.on('position', () => unsubscribeState.count++);
      unsubscribe();
      await viewer.seek({ ply: 2 });
      viewer.play();
      await new Promise(resolve => setTimeout(resolve, 780));
      const advanced = viewer.snapshot();
      viewer.pause();
      const stopped = viewer.snapshot();
      await new Promise(resolve => setTimeout(resolve, 780));
      const stayed = viewer.snapshot();
      const pendingDestroy = viewer.load(envelope);
      viewer.destroy();
      viewer.destroy();
      const destroyedLoad = await pendingDestroy;
      const terminal = viewer.snapshot();
      const afterDestroy = [viewer.play(), viewer.pause(), await viewer.seek({ ply: 0 }), await viewer.load(envelope)];
      const eventCount = events.length;
      const replacement = createViewer(element);
      await replacement.load(envelope);
      const inertOld = viewer.play();
      const replacementState = replacement.snapshot();
      replacement.destroy();
      return { protocol: VIEWER_PROTOCOL_VERSION, ready, duplicateRejected, orientation, loaded, final, squares, back, playing, paused,
        snapshot, invalid, malformed, afterErrors, overlappingLoads, overlappingSeeks, seekThenLoad, legacySuperseded,
        legacyPrecedence, mainlineEnd, variationPly, restored, playingError, unsubscribeState, advanced, stopped, stayed, destroyedLoad, terminal, afterDestroy, inertOld,
        replacementState, eventCount, events, legacy };
    }, { fixture, positions: oracle.positions });
    assert.equal(result.protocol, 1);
    assert.equal(result.duplicateRejected, true);
    assert.equal(result.ready.protocolVersion, 1);
    assert.deepEqual(result.ready.capabilities, ['load', 'seek', 'play', 'pause', 'snapshot', 'destroy']);
    assert.equal(result.orientation.status, 'unsupported');
    assert.equal(result.loaded.status, 'ok');
    assert.equal(result.loaded.snapshot.fen, oracle.positions[0]);
    assert.equal(result.loaded.snapshot.gameId, 'black-marlin');
    assert.equal(result.loaded.snapshot.runId, 'authentic-ngn');
    assert(result.loaded.snapshot.loadId > 0);
    assert.equal(result.final.status, 'ok');
    assert.equal(result.final.snapshot.fen, oracle.positions.at(-1));
    const expected = [...oracle.positions.at(-1).split(' ')[0].replaceAll('/', '')].flatMap(c => /[1-8]/.test(c) ? Array(Number(c)).fill(null) : [c]);
    assert.deepEqual(result.squares, expected);
    assert.equal(result.back.status, 'ok');
    const canonical = fen => { const fields = fen.split(' '); fields[3] = '-'; return fields.join(' '); };
    assert.equal(canonical(result.back.snapshot.fen), canonical(oracle.positions[8]));
    assert.equal(result.playing.snapshot.playing, true);
    assert.equal(result.paused.snapshot.playing, false);
    assert.deepEqual(result.snapshot, result.paused.snapshot);
    for (const failure of [...result.invalid, ...result.malformed]) {
      assert.equal(failure.status, 'error');
      assert.deepEqual(failure.snapshot, result.snapshot);
    }
    assert.deepEqual(result.afterErrors, result.snapshot);
    for (const pair of [result.overlappingLoads, result.overlappingSeeks, result.seekThenLoad]) assert.deepEqual(pair.map(r => r.status), ['superseded', 'ok']);
    assert.equal(result.overlappingLoads[1].snapshot.gameId, 'newer');
    assert.equal(result.overlappingSeeks[1].snapshot.ply, 8);
    assert.equal(result.legacySuperseded.status, 'superseded');
    assert.equal(result.legacyPrecedence.status, 'ok');
    assert.equal(result.legacyPrecedence.snapshot.runId, null);
    if (mode === 'classic-and-module') assert.equal(result.legacyPrecedence.snapshot.fen, oracle.positions.at(-1));
    assert.equal(result.mainlineEnd.status, 'ok');
    assert.equal(result.variationPly.status, 'error');
    assert.equal(result.restored.status, 'ok');
    assert.equal(result.playingError.status, 'error');
    assert.equal(result.playingError.snapshot.playing, true);
    assert.equal(result.unsubscribeState.count, 0);
    assert(result.advanced.ply >= 3);
    assert.equal(result.advanced.playing, true);
    assert.deepEqual(result.stayed, result.stopped);
    assert.equal(result.destroyedLoad.status, 'superseded');
    assert.equal(result.terminal.playing, false);
    assert.equal(result.inertOld.status, 'error');
    assert.equal(result.replacementState.playing, false);
    assert(result.afterDestroy.every(r => ['error', 'superseded'].includes(r.status)));
    assert.equal(result.events.filter(event => event.type === 'destroy').length, 1);
    assert.equal(result.events.length, result.eventCount);
    assert(result.events.some(event => event.type === 'ready'));
    assert(result.events.some(event => event.type === 'position' && event.ply === oracle.positions.length - 1 && event.fen === oracle.positions.at(-1)));
    for (const event of result.events) for (const key of ['instanceId', 'loadId', 'runId', 'gameId', 'ply', 'fen']) assert(Object.hasOwn(event, key));
    assert(result.events.every(event => event.instanceId === 'oracle-game'));
    assert(result.legacy.some(event => event.ply === oracle.positions.length - 1 && event.fen === oracle.positions.at(-1)));
    report.modes.push({ mode, ...result });
    await page.close();
  }
  // A future inherited orientation API is composed without adding flip state.
  const page = await browser.newPage();
  await page.goto(origin + '/module-only');
  report.inheritedOrientation = await page.evaluate(async () => {
    // Existing plain-HTTP embeds must not require the secure-context UUID API.
    Object.defineProperty(crypto, 'randomUUID', { value: undefined });
    const { createViewer } = await import('/web/embed/controller.js');
    const element = document.querySelector('rungine-viewer');
    const orientations = [];
    element.setOrientation = orientation => orientations.push(orientation);
    const viewer = createViewer(element, { orientation: 'black' });
    const ready = await viewer.ready;
    const result = viewer.setOrientation('white');
    viewer.destroy();
    return { ready, orientations, result };
  });
  assert(report.inheritedOrientation.ready.capabilities.includes('orientation'));
  assert.match(report.inheritedOrientation.ready.instanceId, /^viewer-\d+$/);
  assert.deepEqual(report.inheritedOrientation.orientations, ['black', 'white']);
  assert.equal(report.inheritedOrientation.result.status, 'ok');
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.dialogs, []);
  assert.deepEqual(report.externalRequests, []);
  report.chromium = browser.version();
  await writeFile(resolve(output, 'controller.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ fixture, oracleFinalFEN: report.oracleFinalFEN,
    modes: report.modes.map(({ mode, invalid, malformed }) => ({ mode, invalidPlies: invalid.length, malformedLoads: malformed.length })),
    inheritedOrientation: report.inheritedOrientation.orientations, errors: report.errors, dialogs: report.dialogs }));
} finally {
  if (browser) await browser.close();
  await new Promise(done => server.close(done));
}
