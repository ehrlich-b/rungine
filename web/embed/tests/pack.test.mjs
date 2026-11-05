import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync, mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import test from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { build } = require('esbuild');
const output = mkdtempSync(join(process.env.PACK_TMPDIR || tmpdir(), 'rungine-pack-'));
await build({ entryPoints: [resolve(root, 'web/embed/pack.ts')], outfile: join(output, 'pack.mjs'),
  bundle: true, platform: 'node', format: 'esm',
  alias: { 'chess.js': resolve(root, 'frontend/node_modules/chess.js/dist/esm/chess.js') } });
globalThis.crypto ??= webcrypto;
const { readPack, PackAdmissionError, MAX_PACK_GAMES, MAX_PACK_PGN_BYTES, MAX_MANIFEST_BYTES } =
  await import(pathToFileURL(join(output, 'pack.mjs')));
const fixtures = new URL('./fixtures/pack/', import.meta.url);
const manifest = () => JSON.parse(readFileSync(new URL('manifest.json', fixtures), 'utf8'));
const bytes = text => new TextEncoder().encode(text);
const input = value => new Response(JSON.stringify(value));
const load = path => new Uint8Array(readFileSync(new URL(path, fixtures)));
const hash = data => createHash('sha256').update(data).digest('hex');
const problems = [];
async function reject(value, code, gameId = null, loader = load, selection) {
  await assert.rejects(() => readPack(value instanceof Response ? value : input(value), loader, selection), error => {
    assert(error instanceof PackAdmissionError);
    assert.equal(error.code, code);
    assert.equal(error.gameId, gameId);
    assert(error.toJSON().cause.length > 0);
    problems.push(error.toJSON());
    return true;
  });
}

test('valid two-game archive preserves exact Unicode UTF-8, CRLF, identities and unknown trust', async () => {
  const value = manifest();
  value.games[0].independentlyAudited = true;
  value.games[0].provenance.independentlyAudited = true;
  const got = await readPack(input(value), load);
  assert.equal(got.games.length, 2);
  assert.equal(got.selected.gameId, 'game-1');
  assert.equal(got.selected.runId, 'replay-α');
  assert(got.selected.pgn.includes('Café 棋 ♟'));
  assert(got.selected.pgn.includes('\r\n'));
  assert.equal(hash(bytes(got.selected.pgn)), value.games[0].contentSha256);
  assert.equal(got.game.history.length, 17);
  assert.equal(got.integrity, 'sha256-verified');
  assert.equal(got.independentlyAudited, false);
  assert.equal(Object.hasOwn(got.selected.provenance, 'independentlyAudited'), false);
  assert.equal(got.selected.provenance.sourceId, null);
  assert.equal(got.selected.provenance.white.binarySha256, null);
  const other = await readPack(input(value), load, { runId: 'replay-α', gameId: 'game-2' });
  assert.equal(other.game.history.length, 4);
  // The same local ID is valid in different runs.
  value.games[1].sourceGameId = value.games[0].sourceGameId;
  value.games[1].runId = 'other-run';
  assert.equal((await readPack(input(value), load)).games.length, 2);
});

test('one-byte tampering in UNSELECTED content rejects the whole pack', async () => {
  const value = manifest();
  await reject(value, 'hash', 'game-2', path => {
    const data = load(path);
    if (path === value.games[1].pgn) data[data.length - 1] ^= 1;
    return data;
  });
});

test('truncated, empty, wrong-version and oversized manifests fail before loading', async () => {
  let calls = 0;
  const never = () => { calls++; throw new Error('unexpected load'); };
  await reject(new Response(JSON.stringify(manifest()).slice(0, -2)), 'manifest', null, never);
  for (const value of [{ version: 1, games: [] }, { ...manifest(), version: 2 }, null]) {
    await reject(value, 'manifest', null, never);
  }
  await reject(new Response(' '.repeat(MAX_MANIFEST_BYTES + 1)), 'size', null, never);
  assert.equal(calls, 0);
});

test('duplicate IDs and invalid envelope metadata fail before loading any file', async () => {
  const value = manifest();
  value.games.push(structuredClone(value.games[0]));
  let calls = 0;
  const never = () => { calls++; throw new Error('unexpected load'); };
  await reject(value, 'duplicate', 'game-1', never);
  for (const [field, bad] of [['runId', ''], ['sourceGameId', 'bad\n'], ['contentSha256', 'f'.repeat(63)], ['provenance', {}]]) {
    const value = manifest(); value.games[1][field] = bad;
    await reject(value, 'envelope', field === 'sourceGameId' ? bad : 'game-2', never);
  }
  assert.equal(calls, 0);
});

test('traversal, URL schemes, query strings and platform-specific paths never reach the loader', async () => {
  let calls = 0;
  for (const path of ['../evil.pgn', 'pgn/../../evil.pgn', '/evil.pgn', '//host/evil.pgn',
    'https://host/evil.pgn', 'data:text/plain,evil.pgn', 'file:///evil.pgn', 'C:/evil.pgn',
    'pgn\\evil.pgn', 'pgn/%2e%2e/evil.pgn', 'pgn/%252e%252e/evil.pgn', 'pgn/./evil.pgn',
    'pgn//evil.pgn', 'pgn/evil.pgn?x.pgn', 'pgn/evil.pgn#x.pgn', 'pgn/evil\u0000.pgn',
    'pgn./../evil.pgn', 'NUL/evil.pgn', 'pgn/COM1.pgn']) {
    const value = manifest(); value.games[1].pgn = path;
    await reject(value, 'filename', 'game-2', () => { calls++; throw new Error('unexpected load'); });
  }
  assert.equal(calls, 0);
});

test('bounded game count and total decoded PGN size, including lying byte counts and compressed streams', async () => {
  const value = manifest();
  value.games = Array.from({ length: MAX_PACK_GAMES }, (_, i) => ({ ...value.games[0], sourceGameId: String(i) }));
  assert.equal((await readPack(input(value), load)).games.length, MAX_PACK_GAMES);
  value.games.push({ ...value.games[0], sourceGameId: 'overflow' });
  await reject(value, 'manifest');
  const padding = bytes('[Event "Padded"]\n\n1. e4 {' + 'x'.repeat(192 * 1024 - 31) + '} *\n');
  assert(padding.length <= 192 * 1024);
  value.games = Array.from({ length: 23 }, (_, i) => ({ ...manifest().games[0], sourceGameId: String(i),
    bytes: padding.length, contentSha256: hash(padding) }));
  assert(value.games.reduce((total, game) => total + game.bytes, 0) > MAX_PACK_PGN_BYTES);
  await reject(value, 'size', '21', () => { throw new Error('preflight must reject'); });
  const huge = bytes('x'.repeat(MAX_PACK_PGN_BYTES + 1));
  const compressed = gzipSync(huge);
  assert(compressed.length < 8192);
  // This is the same decoded stream boundary exposed by fetch for Content-Encoding: gzip.
  await reject(manifest(), 'size', 'game-1', () => new Response(
    new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))));
  await reject(manifest(), 'bytes', 'game-1', () => bytes('short'));
  await reject(manifest(), 'size', 'game-1', () => huge);
});

test('exact 4 MiB decoded total is accepted', async () => {
  const value = manifest(), first = load(value.games[0].pgn);
  const files = new Map([[value.games[0].pgn, first]]);
  value.games = [value.games[0]];
  let remaining = MAX_PACK_PGN_BYTES - first.length;
  while (remaining) {
    const data = bytes(' '.repeat(Math.min(192 * 1024, remaining)));
    const name = `pgn/padded-${value.games.length}.pgn`;
    files.set(name, data);
    value.games.push({ ...value.games[0], sourceGameId: name, pgn: name, bytes: data.length, contentSha256: hash(data) });
    remaining -= data.length;
  }
  const got = await readPack(input(value), name => files.get(name));
  assert.equal(got.games.reduce((total, game) => total + bytes(game.pgn).length, 0), MAX_PACK_PGN_BYTES);
});

test('invalid UTF-8, missing files and a hash-correct illegal selected PGN return game ID and cause', async () => {
  const value = manifest();
  const invalid = new Uint8Array([0xff, 0xfe]);
  value.games[0].bytes = invalid.length; value.games[0].contentSha256 = hash(invalid);
  await reject(value, 'utf8', 'game-1', () => invalid);
  await reject(manifest(), 'content', 'game-1', () => { throw new Error('Missing PGN'); });
  await reject(manifest(), 'load', 'game-1', () => new Response('missing', { status: 404 }));
  const illegal = bytes('[Event "Illegal"]\n\n1. e4 e5 2. e9 *');
  value.games[0].bytes = illegal.length; value.games[0].contentSha256 = hash(illegal);
  await reject(value, 'pgn', 'game-1', path => path === value.games[0].pgn ? illegal : load(path));
  await reject(manifest(), 'selection', 'absent', load, { runId: 'replay-α', gameId: 'absent' });
});

test('UTF-8 BOM is preserved rather than normalized before hashing', async () => {
  const value = manifest(), data = new Uint8Array([0xef, 0xbb, 0xbf, ...load(value.games[0].pgn)]);
  value.games[0].bytes = data.length; value.games[0].contentSha256 = hash(data);
  const loader = path => path === value.games[0].pgn ? data : load(path);
  const got = await readPack(input(value), loader, { runId: 'replay-α', gameId: 'game-2' });
  assert.equal(got.games[0].pgn.codePointAt(0), 0xfeff);
  assert.equal(hash(bytes(got.games[0].pgn)), value.games[0].contentSha256);
  // The existing parser rejects a leading BOM; report that instead of silently
  // stripping source bytes to make the selected game pass.
  await reject(value, 'pgn', 'game-1', loader);
});

test('pack evidence contains measured bounds and structured rejection causes', async () => {
  const value = manifest();
  console.log(JSON.stringify({ fixtureGames: value.games.map(game => ({ runId: game.runId,
    gameId: game.sourceGameId, sha256: hash(load(game.pgn)), bytes: load(game.pgn).length })),
  limits: { games: MAX_PACK_GAMES, decodedPgnBytes: MAX_PACK_PGN_BYTES }, problems }, null, 2));
});
