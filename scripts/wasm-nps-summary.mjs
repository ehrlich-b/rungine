#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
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
  method: 'median of the three position medians; each position has five cold-hash 5-second searches' };
writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
