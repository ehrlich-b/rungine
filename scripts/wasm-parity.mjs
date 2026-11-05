#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { engine, summary } from './ngn-runner.mjs';
import { createEvidence } from './ngn-evidence.mjs';
const { values: v } = parseArgs({ options: { baseline: { type: 'string' }, wasm: { type: 'string' }, simd: { type: 'string' }, output: { type: 'string' } } });
assert(v.baseline && v.wasm && v.output);
const fens = JSON.parse(readFileSync(new URL('./fixtures/wasm-parity.json', import.meta.url)));
assert.equal(fens.length, 20);
const output = createEvidence(v.output);
const reference = engine({ wasm: v.baseline }), candidate = engine(v);
const result = { depth: 12, positions: 20, threads: 1, hashMB: 16, pairs: [] };
try {
  for (const e of [reference, candidate]) {
    await e.run(['uci'], 'uciok');
    await e.run(['setoption name Hash value 16', 'setoption name Threads value 1', 'setoption name OwnBook value false',
      'setoption name Move Overhead value 0', 'isready'], 'readyok');
  }
  for (const fen of fens) {
    const commands = ['ucinewgame', `position fen ${fen}`, 'go depth 12'];
    const generic = summary(await reference.run(commands));
    const optimized = summary(await candidate.run(commands));
    result.pairs.push({ fen, generic, optimized });
    output.write(result);
    for (const key of ['depth', 'bestmove', 'score', 'nodes']) assert.equal(optimized[key], generic[key], `${fen}: ${key}`);
    assert.equal(generic.depth, 12);
    console.log(result.pairs.length, generic.bestmove, generic.score, generic.nodes);
  }
  result.passed = true;
  output.write(result);
} finally { try { await reference.close(); await candidate.close(); } finally { output.close(); } }
