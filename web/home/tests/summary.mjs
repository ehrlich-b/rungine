import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Keep the original screen summary mandatory, including when an override is used.
export const defaultSummary = new URL('../../games/ngn-screen-2026-10-19/summary.json', import.meta.url);
export async function readSummary(path = defaultSummary) {
  const summary = JSON.parse(await readFile(path, 'utf8'));
  assert.equal(summary.Schema, 'NGN-CLAIM-4');
  assert.equal(summary.Games, 320);
  assert.equal(Object.keys(summary.Counts).length, 4);
  for (const counts of Object.values(summary.Counts)) {
    for (const key of ['W', 'D', 'L', 'N']) {
      assert(Number.isInteger(counts[key]) && counts[key] >= 0, `Invalid ${key} count`);
    }
    assert.equal(counts.W + counts.D + counts.L, counts.N);
  }
  assert.equal(Object.values(summary.Counts).reduce((n, c) => n + c.N, 0), summary.Games);
  return summary;
}

export function compareSummary(totals, gameCount, summary) {
  assert.equal(gameCount, summary.Games);
  assert.deepEqual(Object.keys(totals).sort(), Object.keys(summary.Counts).sort());
  for (const [name, c] of Object.entries(summary.Counts)) {
    assert.deepEqual(totals[name], { Win: c.W, Draw: c.D, Loss: c.L }, name);
  }
}
