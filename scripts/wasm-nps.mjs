#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { hostname, loadavg } from 'node:os';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { engine, summary } from './ngn-runner.mjs';

export const positions = JSON.parse(readFileSync(new URL('./fixtures/wasm-nps.json', import.meta.url)));
export const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
export const options = { wasm: { type: 'string' }, simd: { type: 'string' }, native: { type: 'string' },
  output: { type: 'string' }, profile: { type: 'string' }, runs: { type: 'string', default: '5' } };

export async function measure(config) {
  assert(config.output, '--output is required');
  const root = resolve(import.meta.dirname, '..');
  assert(!resolve(config.output).startsWith(root + '/'), 'evidence must be outside checkout');
  const runs = Number(config.runs); assert(Number.isInteger(runs) && runs > 0);
  const e = engine({ ...config, cpuProfile: config.profile });
  const result = { version: 1, host: hostname(), date: new Date().toISOString(), niceness: Number(readFileSync('/proc/self/stat', 'utf8').split(') ')[1].split(' ')[16]),
    loadStart: loadavg(), movetime: 5000, threads: 1, hashMB: 16, runs, config, samples: [] };
  assert(result.niceness >= 10, 'run with nice -n 10');
  const save = () => writeFileSync(config.output, JSON.stringify(result, null, 2) + '\n');
  try {
    await e.run(['uci'], 'uciok');
    await e.run(['setoption name Hash value 16', 'setoption name Threads value 1', 'setoption name Move Overhead value 0',
      'setoption name OwnBook value false', 'setoption name MultiPV value 1', 'isready'], 'readyok');
    // Warm JIT code and network evaluation without warming any measured hash.
    await e.run(['ucinewgame', `position fen ${positions[0].fen}`, 'go nodes 20000']);
    for (let run = 0; run < runs; run++) for (const position of positions) {
      const load = loadavg();
      const value = summary(await e.run(['ucinewgame', `position fen ${position.fen}`, 'go movetime 5000']));
      assert(value.nps > 0 && value.timeMs > 0);
      result.samples.push({ run, ...position, load, ...value }); save();
      console.log(position.name, run + 1, value.nps);
    }
    result.positions = positions.map(p => ({ ...p, medianNps: median(result.samples.filter(s => s.name === p.name).map(s => s.nps)) }));
    result.medianNps = median(result.positions.map(p => p.medianNps));
    result.loadEnd = loadavg(); save();
  } finally { await e.close(); }
  return result;
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options });
  assert(values.wasm && !values.native, '--wasm is required; use native-nps.mjs for native');
  await measure(values);
}
