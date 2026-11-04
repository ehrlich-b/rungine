// Independent source-to-PGN replay using chess.js.
import { Chess } from 'chess.js';
import fs from 'node:fs';
import path from 'node:path';
const [pgnPath, sourceDir, examplePath, output] = process.argv.slice(2);
const corpus = fs.readFileSync(pgnPath, 'utf8');
const games = corpus.trim().split(/\n\n(?=\[Event )/);
const summary = JSON.parse(fs.readFileSync(path.join(sourceDir, 'summary.json')));
const counts = {};
let totalMoves = 0, matchedExample = false;
for (const text of games) {
  const board = new Chess(); board.loadPgn(text);
  const headers = board.getHeaders();
  const src = JSON.parse(fs.readFileSync(path.join(sourceDir, `${headers.GameId}.json`)));
  const sourceBoard = new Chess(src.Opening.FEN);
  const sourceMoves = [...src.Opening.History, ...src.Plies.map(p => p.Move)];
  const generated = board.history({verbose:true}).map(m => m.from + m.to + (m.promotion || ''));
  for (const move of sourceMoves) sourceBoard.move({from:move.slice(0,2), to:move.slice(2,4), promotion:move.slice(4) || undefined});
  if (JSON.stringify(sourceMoves) !== JSON.stringify(generated)) throw Error(`${src.ID}: moves differ`);
  if (headers.Result !== src.Result || headers.Termination !== src.Reason) throw Error(`${src.ID}: result differs`);
  const c = counts[src.Anchor] ||= {W:0,D:0,L:0};
  const win = src.CandidateColor === 'white' ? '1-0' : '0-1';
  c[src.Result === '1/2-1/2' ? 'D' : src.Result === win ? 'W' : 'L']++;
  if (src.ID === 'Black Marlin 9.0-26-white') {
    const example = new Chess(); example.loadPgn(fs.readFileSync(examplePath,'utf8'));
    const moves = example.history({verbose:true}).map(m => m.from + m.to + (m.promotion || ''));
    if (JSON.stringify(moves) !== JSON.stringify(sourceMoves)) throw Error('example differs');
    matchedExample = true;
  }
  totalMoves += sourceMoves.length;
}
if (games.length !== 320 || !matchedExample) throw Error('missing games or example');
for (const [name, c] of Object.entries(summary.Counts)) for (const k of ['W','D','L']) if (counts[name]?.[k] !== c[k]) throw Error(`${name} ${k} differs`);
const result = {games:games.length, moves:totalMoves, counts, example:'Black Marlin 9.0-26-white matches', chess_js:'all moves legal and match source', internal_chess:'verified by companion checker', corpus_bytes:fs.statSync(pgnPath).size + fs.statSync(path.join(path.dirname(pgnPath),'index.json')).size};
if (result.corpus_bytes > 5000000) throw Error('corpus exceeds 5 MB');
fs.writeFileSync(output, JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result));
