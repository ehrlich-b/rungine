import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const ts = require('typescript');
const source = await readFile(process.env.PGN_SOURCE || 'web/viewer/src/pgn.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  .replace("'chess.js'", JSON.stringify(pathToFileURL(require.resolve('chess.js')).href));
const pgnHelpers = ts.transpileModule(await readFile('frontend/src/lib/pgn.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const linked = compiled.replace("'../../../frontend/src/lib/pgn'", JSON.stringify('data:text/javascript;base64,' + Buffer.from(pgnHelpers).toString('base64')));
const { parseGame } = await import('data:text/javascript;base64,' + Buffer.from(linked).toString('base64'));
for (const moves of ['1.e4$1 e5$14 2.Nf3!?$13 *', '1. e4 $1 e5 $14 2. Nf3!? $13 *']) {
  const game = parseGame(moves);
  assert.equal(game.history.length, 3);
  assert.deepEqual(game.annotations.n1.nags, ['$1']);
  assert.deepEqual(game.annotations.n2.nags, ['$14']);
  assert.deepEqual(game.annotations.n3.nags, ['!?', '$13']);
}
const opening = '<img src=x onerror=alert(1)> & <b>opening</b>';
for (const moves of [`{${opening}} 1.e4$1 (1.d4$2 d5$15) e5 *`, `{${opening}} *`, `;${opening}\n*`]) {
  const game = parseGame(moves);
  assert.equal(game.annotations.root.comment, opening);
  if (game.history.length) assert.equal(Object.keys(game.tab.nodes).length, 5);
}
for (const newline of ['\r', '\n', '\r\n']) {
  const game = parseGame(`1. e4 ; comment${newline}e5 *`);
  assert.equal(game.history.length, 2);
  assert.equal(game.mainIds.length, 3);
  assert.equal(game.tab.nodes[game.mainIds[2]].san, 'e5');
  assert.equal(game.annotations.n1.comment, ' comment');
}
const compact = parseGame(await readFile('web/viewer/tests/fixtures/compact.pgn', 'utf8'));
assert.equal(compact.headers.Event, 'Example');
assert.deepEqual(Object.values(compact.tab.nodes).map(node => node.san), ['', 'e4', 'd4', 'd5', 'e5']);
const bracketed = parseGame(await readFile('web/viewer/tests/fixtures/bracket-comments.pgn', 'utf8'));
assert.equal(bracketed.annotations.root.comment, 'Opening\n[diagram]\n[Event "literal <b>text</b>"]\nkept');
assert.equal(bracketed.annotations.n1.comment, 'After e4\n[diagram]\nkept');
for (const text of ['[Event "Example"][Site "Local"] 1.e4 *', '[Event "Example"]\r\n1.e4 *']) {
  assert.equal(parseGame(text).history.length, 1);
}
console.log('PASS: NAGs, branch annotations, opening and comment-only PGN, compact headers and bracketed comment text');

const exported = await readFile('web/viewer/tests/fixtures/tournament-black.pgn', 'utf8');
assert(exported.includes('1. ... c5 *'), 'preserve the exporter’s standalone ellipsis');
const black = parseGame(exported);
assert.equal(black.history.length, 1);
assert.equal(black.mainIds.length, 2);
assert.equal(black.tab.nodes[black.mainIds[1]].san, 'c5');
assert.equal(black.tab.nodes[black.mainIds[1]].fen, black.history[0].after);
console.log('PASS: exact black-to-move tournament export reaches ply 1');
// Reproduce the browser tournament's chess.pgn() serialization byte for byte.
// This uses its real export path without allocating an engine worker.
const { Chess } = require('chess.js');
const exporter = new Chess(black.start);
exporter.move('c5');
for (const [key, value] of Object.entries(black.headers)) exporter.setHeader(key, value);
assert.equal(exporter.pgn(), exported, 'keep the exact tournament export fixture');
