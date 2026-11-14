#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { createEvidence } from './ngn-evidence.mjs';
const [beforePath, afterPath, nativePath, featuresPath, output] = process.argv.slice(2);
const [before, after, native, features] = [beforePath, afterPath, nativePath, featuresPath].map(p => JSON.parse(readFileSync(p)));
for (const value of [before, after, native, features]) {
  assert.equal(value.host, before.host);
  assert.equal(value.runs, 5); assert.equal(value.movetime, 5000);
  assert.equal(value.threads, 1); assert.equal(value.hashMB, 16);
  assert.equal(value.samples.length, 15); assert(value.niceness >= 10);
}
const ratio = after.medianNps / before.medianNps;
assert(ratio > 1, 'candidate must retain a measured speed gain');
const result = { host: before.host, ratio, target: 1.5, targetMet: ratio >= 1.5,
  beforeNps: before.medianNps, afterNps: after.medianNps, nativeNps: native.medianNps,
  wasmToNative: after.medianNps / native.medianNps, featuresRatio: features.medianNps / before.medianNps,
  positions: after.positions.map((p, i) => ({ name: p.name, before: before.positions[i].medianNps, after: p.medianNps,
    ratio: p.medianNps / before.positions[i].medianNps })),
  loads: [before, native, features, after].map(v => ({ start: v.loadStart, end: v.loadEnd })),
  method: 'median of the three position medians; each position has five cold-hash 5-second searches',
  inputs: [beforePath, afterPath, nativePath, featuresPath].map(path => ({ path,
    sha256: createHash('sha256').update(readFileSync(path)).digest('hex') })) };
const evidence = createEvidence(output);
try { evidence.write(result); } finally { evidence.close(); }
console.log(JSON.stringify(result));
