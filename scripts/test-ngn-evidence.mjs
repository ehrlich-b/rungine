#!/usr/bin/env node
// A rerun must fail before starting an engine or changing a retained result.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createEvidence } from './ngn-evidence.mjs';

assert(process.argv[2], 'pass an external scratch directory');
const dir = mkdtempSync(resolve(process.argv[2], 'evidence-guard-'));
const path = resolve(dir, 'retained.json');
const output = createEvidence(path);
try {
  output.write({ progress: 'a longer progress record' });
  output.write({ passed: true });
} finally { output.close(); }
const original = readFileSync(path);
assert.deepEqual(JSON.parse(original), { passed: true });
assert.throws(() => createEvidence(path), { code: 'EEXIST' });
assert.throws(() => createEvidence(resolve(import.meta.dirname, 'must-not-be-written.json')), /outside checkout/);
for (const [script, args] of [
  ['wasm-nps.mjs', ['--wasm', 'missing.wasm']],
  ['native-nps.mjs', ['--native', 'missing-native']],
  ['wasm-parity.mjs', ['--baseline', 'missing.wasm', '--wasm', 'missing.wasm']],
]) {
  const child = spawnSync(process.execPath, [resolve(import.meta.dirname, script), ...args, '--output', path], { encoding: 'utf8' });
  assert.equal(child.status, 1, child.stderr);
  assert.match(child.stderr, /EEXIST/);
  assert.deepEqual(readFileSync(path), original);
}
console.log(JSON.stringify({ passed: true, protected: path, engineStarted: false }));
