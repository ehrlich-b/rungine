#!/usr/bin/env node
// Differential integer tests independent of the default network and search.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../frontend/public/engine/ngn-simd.js';
const memory = new WebAssembly.Memory({ initial: 4 });
const { instance } = await WebAssembly.instantiate(readFileSync(process.argv[2]), { env: { memory } });
const bridge = await createNGNSIMDBridge(); bridge.bind(instance.exports);
const k = bridge.exports;
let seed = 1234567;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) | 0);
let cases = 0;
for (const n of [16, 256, 512, 2048]) for (const bits of [16, 32]) {
  const Type = bits === 16 ? Int16Array : Int32Array;
  const regions = Array.from({ length: 8 }, (_, i) => 4098 + i * 16384);
  // int32 accesses are deliberately only aligned to 4 bytes, not 16.
  if (bits === 32) for (let i = 0; i < regions.length; i++) regions[i] += 2;
  const [d, s, r, c, a, b, t, w] = regions;
  const view = (address, type = Int16Array, size = n) => new type(memory.buffer, address, size);
  for (const op of [0, 1, 2, 3, 4]) for (const alias of [false, true]) {
    const src = view(s, Type); src.set(Array.from({ length: n }, random));
    for (const address of [r, c, a, b]) view(address).set(Array.from({ length: n }, random));
    const expected = Type.from(src, (x, i) => op === 0 ? x + view(a)[i] : op === 1 ? x - view(r)[i] :
      x - view(r)[i] - (op >= 3 ? view(c)[i] : 0) + view(a)[i] + (op === 4 ? view(b)[i] : 0));
    k[`update${bits}`](alias ? s : d, s, r, c, a, b, n, op);
    assert.deepEqual(view(alias ? s : d, Type), expected, `update${bits} n=${n} op=${op} alias=${alias}`);
    cases++;
  }
  for (const small of [false, true]) {
    const us = view(s, Type), them = view(t, Type), weights = view(w, Int16Array, 2 * n);
    const edge = [-32768, -1, 0, 1, 254, 255, 256, 32767];
    us.set(Array.from({ length: n }, (_, i) => edge[i % edge.length]));
    them.set(Array.from({ length: n }, random));
    weights.set(Array.from({ length: 2 * n }, (_, i) => small ? (i % 2 ? -128 : 128) : (i % 2 ? -32768 : 32767)));
    const dot = (acc, offset) => acc.reduce((sum, x, i) => sum + BigInt(Math.min(255, Math.max(0, x)) ** 2 * weights[offset + i]), 0n);
    assert.equal(k[`dot${bits}`](s, t, w, n), dot(us, 0) + dot(them, n));
    if (bits === 32) assert.equal(k.dot32(s, 0, w, n), dot(us, 0));
    cases++;
  }
}
console.log(JSON.stringify({ passed: true, cases, widths: [16, 256, 512, 2048], overflow: true, aliasing: true, fullRangeWeights: true }));
