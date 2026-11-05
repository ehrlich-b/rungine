import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import test from 'node:test';

// Compile with the project's pinned TypeScript, never downloading tooling.
const root = fileURLToPath(new URL('../../../', import.meta.url));
const build = mkdtempSync(join(process.env.CONTRACT_TMPDIR || tmpdir(), 'rungine-contract-'));
execFileSync(process.execPath, [resolve(root, 'frontend/node_modules/typescript/bin/tsc'),
  '--target', 'ES2022', '--module', 'ES2022', '--strict', '--lib', 'ES2022,DOM',
  '--skipLibCheck', '--outDir', build, resolve(root, 'web/embed/protocol.ts')], { timeout: 15000 });
writeFileSync(join(build, 'package.json'), '{"type":"module"}\n');
const { decodeGameEnvelope: decode, adaptLiveSnapshot: adapt, MAX_ENVELOPE_BYTES, MAX_PGN_BYTES } =
  await import(pathToFileURL(join(build, 'protocol.js')));
const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8'));
const sha = text => createHash('sha256').update(text, 'utf8').digest('hex');
const decodeObject = value => decode(JSON.stringify(value));
const rejects = value => assert.throws(() => decodeObject(value));
const parent = () => fixture('parent-running');
const context = p => ({ runId: 'match-2026-11-05', epoch: 0, revision: 2,
  sourceId: 'static-match-01', contentSha256: sha(p.pgn) });

test('running, terminal, interrupted and scheduled full snapshots have byte hashes', () => {
  for (const name of ['running', 'terminal', 'interrupted', 'scheduled']) {
    const v = fixture(name), got = decodeObject(v);
    assert.equal(got.contentSha256, sha(got.pgn));
    assert.equal(got.state, v.state);
    assert.equal(got.result, v.result);
    assert.equal(got.provenance.white.binarySha256, null);
    assert.equal(got.provenance.white.version, null);
  }
  assert.equal(decodeObject(fixture('running')).score.value, 42);
});

test('missing scores stay unknown, including parent HasInfo false and absent scores', () => {
  assert.equal(decodeObject(fixture('interrupted')).score, null);
  const v = fixture('running'); delete v.score;
  assert.equal(decodeObject(v).score, null);
  const p = parent();
  p.moves[0].HasInfo = false;
  assert.equal(adapt(JSON.stringify(p), context(p)).score, null);
  p.moves[0].HasInfo = true; delete p.moves[0].Info.Score;
  assert.equal(adapt(JSON.stringify(p), context(p)).score, null);
  p.moves = [];
  assert.equal(adapt(JSON.stringify(p), context(p)).score, null);
});

test('reject malformed fields, identifiers, revisions, hashes and major versions', () => {
  for (const [key, values] of Object.entries({
    version: [undefined, null, '1', 0, 2, 1.1], runId: ['', null, 1, 'a'.repeat(129), 'bad\n'],
    gameId: ['', null, '😀'.repeat(129)], epoch: [-1, 0.5, Number.MAX_SAFE_INTEGER + 1, null],
    revision: [-1, 0.5, '1', Number.MAX_SAFE_INTEGER + 1, null], pgn: [null, {}, []],
    contentSha256: ['', 'a'.repeat(63), 'A'.repeat(64), 'g'.repeat(64), null],
    state: ['error', 'done', null], provenance: [null, [], {}, { kind: 'foreign' }],
    score: [{ unit: 'pawns', value: 1 }, { unit: 'mate', value: 0, pov: 'white', bound: 'exact' },
      { unit: 'cp', value: 1.1, pov: 'white', bound: 'exact' },
      { unit: 'cp', value: 1, pov: 'black', bound: 'exact' }],
  })) for (const value of values) rejects({ ...fixture('running'), [key]: value });
  for (const key of ['name', 'version', 'binarySha256']) {
    const v = fixture('running'); delete v.provenance.white[key]; rejects(v);
  }
  const v = fixture('running'); v.provenance.sourceId = 'x'.repeat(129); rejects(v);
  for (const raw of ['null', '[]', 'true', '{', '1', '"hello"']) assert.throws(() => decode(raw));
  assert.throws(() => decode({}));
  const edge = fixture('running'); edge.runId = '😀'.repeat(128);
  edge.epoch = edge.revision = Number.MAX_SAFE_INTEGER;
  assert.equal(decodeObject(edge).revision, Number.MAX_SAFE_INTEGER);
});

test('only finished snapshots carry a final result', () => {
  for (const state of ['scheduled', 'running', 'interrupted']) {
    for (const result of ['*', '1-0', '0-1', '1/2-1/2', 0]) rejects({ ...fixture('running'), state, result });
  }
  for (const result of [null, undefined, '*', 'draw', '']) rejects({ ...fixture('terminal'), result });
  for (const result of ['1-0', '0-1', '1/2-1/2']) {
    assert.equal(decodeObject({ ...fixture('terminal'), result }).result, result);
  }
});

test('UTF-8 bounds include extensions and accept the exact byte limits', () => {
  const v = fixture('running'); v.pgn = 'é'.repeat(MAX_PGN_BYTES / 2);
  assert.equal(Buffer.byteLength(decodeObject(v).pgn), MAX_PGN_BYTES);
  v.pgn += 'a'; rejects(v);
  v.pgn = 'x'.repeat(MAX_PGN_BYTES + 1); rejects(v);
  v.pgn = ''; v.extension = '';
  v.extension = 'x'.repeat(MAX_ENVELOPE_BYTES - Buffer.byteLength(JSON.stringify(v)));
  assert.equal(Buffer.byteLength(JSON.stringify(v)), MAX_ENVELOPE_BYTES);
  decodeObject(v); v.extension += 'a'; rejects(v);
  v.extension = '😀'.repeat(MAX_ENVELOPE_BYTES / 4); rejects(v);
});

test('extensions are dropped at every level and text remains inert', () => {
  const v = fixture('running'); v.extension = { script: 'throw new Error("executed")' };
  v.provenance.extension = 'ignored'; v.provenance.white.extension = 'ignored';
  v.score.extension = 'ignored'; v.pgn = '<script>throw new Error("executed")</script>';
  const decoded = decode(JSON.stringify(v).replace('{', '{"__proto__":{"polluted":true},'));
  assert.equal(decoded.pgn, v.pgn);
  for (const object of [decoded, decoded.provenance, decoded.provenance.white, decoded.score]) {
    assert.equal(Object.hasOwn(object, 'extension'), false);
  }
  assert.equal(Object.hasOwn(decoded, '__proto__'), false);
  assert.equal({}.polluted, undefined);
});

test('parent adapter preserves input, IDs, PGN and converts engine POV scores and bounds', () => {
  const p = parent(), original = structuredClone(p);
  const got = adapt(JSON.stringify(p), context(p));
  assert.deepEqual(p, original);
  assert.equal(got.gameId, String(p.id)); assert.equal(got.runId, context(p).runId);
  assert.equal(got.pgn, p.pgn); assert.equal(got.contentSha256, sha(p.pgn));
  assert.deepEqual(got.score, { unit: 'cp', value: -42, pov: 'white', bound: 'upper' });
  const s = p.moves[0].Info.Score;
  s.Centipawns = null; s.Mate = -3; s.LowerBound = false; s.UpperBound = true;
  assert.deepEqual(adapt(JSON.stringify(p), context(p)).score,
    { unit: 'mate', value: 3, pov: 'white', bound: 'lower' });
  p.moves[0].Side = 'w';
  assert.equal(adapt(JSON.stringify(p), context(p)).score.value, -3);
  s.Mate = 0; assert.equal(adapt(JSON.stringify(p), context(p)).score, null);
  s.Mate = null; assert.equal(adapt(JSON.stringify(p), context(p)).score, null);
  s.Centipawns = 0;
  assert.equal(adapt(JSON.stringify(p), context(p)).score.value, 0);
  for (const change of [{ Mate: 1 }, { Centipawns: 1.5 }, { LowerBound: true }, { UpperBound: 'true' }]) {
    const bad = structuredClone(p); Object.assign(bad.moves[0].Info.Score, change);
    assert.throws(() => adapt(JSON.stringify(bad), context(bad)));
  }
  p.moves[0].HasInfo = 'true';
  assert.throws(() => adapt(JSON.stringify(p), context(p)));
});

test('parent adapter maps finals and interruptions, rejecting malformed or oversized input', () => {
  const p = parent(); p.state = 'finished'; p.result = '1-0';
  assert.equal(adapt(JSON.stringify(p), context(p)).result, '1-0');
  p.state = 'error'; p.error = 'context canceled';
  const interrupted = adapt(JSON.stringify(p), context(p));
  assert.equal(interrupted.state, 'interrupted'); assert.equal(interrupted.result, null);
  p.state = 'finished'; p.result = '*';
  assert.equal(adapt(JSON.stringify(p), context(p)).state, 'interrupted');
  for (const [key, value] of [['id', 0], ['id', 0.5], ['state', 'surprise'], ['moves', null], ['result', 'draw']]) {
    assert.throws(() => adapt(JSON.stringify({ ...p, [key]: value }), context(p)));
  }
  p.state = 'running'; p.result = '1-0';
  assert.throws(() => adapt(JSON.stringify(p), context(p)));
  p.result = '*'; p.pgn = 'x'.repeat(MAX_PGN_BYTES + 1);
  assert.throws(() => adapt(JSON.stringify(p), context(p)));
  assert.throws(() => adapt(' '.repeat(2 * 1024 * 1024 + 1), context(p)));
});
