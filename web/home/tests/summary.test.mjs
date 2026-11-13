import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readSummary, defaultSummary, compareSummary } from './summary.mjs';

const summary = await readSummary();
const totals = Object.fromEntries(Object.entries(summary.Counts).map(([name, c]) =>
  [name, { Win: c.W, Draw: c.D, Loss: c.L }]));

test('the original summary matches its pinned source hash', async () => {
  const source = JSON.parse(await readFile(new URL('../../games/ngn-screen-2026-10-19/summary-source.json', import.meta.url)));
  assert.equal(createHash('sha256').update(await readFile(defaultSummary)).digest('hex'), source.sha256);
});
test('a missing explicit summary fails instead of skipping the comparison', async () => {
  await assert.rejects(readSummary(new URL('./missing-summary.json', import.meta.url)), { code: 'ENOENT' });
});
test('summary comparison rejects wrong totals, missing opponents and missing games', () => {
  compareSummary(totals, 320, summary);
  const changed = structuredClone(totals);
  changed['Berserk 12'].Loss--;
  assert.throws(() => compareSummary(changed, 320, summary));
  delete changed['Berserk 12'];
  assert.throws(() => compareSummary(changed, 320, summary));
  assert.throws(() => compareSummary(totals, 319, summary));
});
