#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [profile, before, after, output] = process.argv.slice(2);
const p = JSON.parse(readFileSync(profile));
const b = JSON.parse(readFileSync(before)), a = JSON.parse(readFileSync(after));
const nodes = new Map(p.nodes.map(n => [n.id, n]));
const own = new Map();
for (let i = 0; i < p.samples.length; i++) own.set(p.samples[i], (own.get(p.samples[i]) || 0) + (p.timeDeltas[i] || 0));
const total = [...own.values()].reduce((s, n) => s + n, 0);
// V8 repeats the same function at each calling context; aggregate its self
// time before ranking it, rather than obscuring hot functions in many rows.
const grouped = new Map();
for (const [id, micros] of own) {
  const frame = nodes.get(id).callFrame, key = frame.url + '\n' + frame.functionName;
  const value = grouped.get(key) || { name: frame.functionName, url: frame.url, milliseconds: 0, percent: 0 };
  value.milliseconds += micros / 1000; value.percent += 100 * micros / total;
  grouped.set(key, value);
}
const functions = [...grouped.values()].sort((x, y) => y.percent - x.percent);
const categories = {};
for (const f of functions) {
  const name = /ngnn|simd|dot16|dot32|update16|update32/i.test(f.name) ? 'evaluation vectors' :
    /eval/i.test(f.name) ? 'other evaluation' : /search|alphaBeta|quiesc/i.test(f.name) ? 'search' :
    /move|attack|legal/i.test(f.name) ? 'move generation and ordering' : /runtime|syscall|gc|malloc/i.test(f.name) ? 'Go runtime and bridge' :
    /wasm-function/.test(f.name) ? 'unnamed Wasm' : /idle|program|root/.test(f.name) ? 'host or idle' : 'other';
  categories[name] = (categories[name] || 0) + f.percent;
}
const ratio = a.medianNps / b.medianNps;
assert(ratio > 1, 'keep only a measured gain');
const result = { ratio, target: 1.5, targetMet: ratio >= 1.5, beforeNps: b.medianNps, afterNps: a.medianNps,
  host: a.host, profile, sampleTimeMs: total / 1000, categories, functions: functions.slice(0, 40),
  positions: a.positions.map((x, i) => ({ name: x.name, ratio: x.medianNps / b.positions[i].medianNps })),
  caveat: 'Node sampled self time includes host scheduling delays; compare recorded load averages. Unnamed Wasm cannot be attributed more precisely.' };
writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
