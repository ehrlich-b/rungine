import { Chess } from 'chess.js';
import type { AnalysisTab } from '../../../frontend/src/lib/analysis';

export function parseGame(pgn: string) {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const headers = chess.getHeaders();
  const history = chess.history({ verbose: true });
  const start = history[0]?.before ?? chess.fen();
  const comments = new Map(chess.getComments().map(({ fen, comment }) => [fen, comment]));
  const scores = [start, ...history.map(move => move.after)].map(fen => {
    const match = comments.get(fen)?.match(/\[%eval\s+(#[+-]?\d+|[+-]?\d+(?:\.\d+)?)(?:,\d+)?\]/);
    return !match ? null : match[1].startsWith('#') ? { cp: null, mate: Number(match[1].slice(1)) } : { cp: Math.round(Number(match[1]) * 100), mate: null };
  });
  const tab: AnalysisTab = { id: 'game', title: '', rootFen: start, result: headers.Result ?? '*', currentId: 'root', flipped: false,
    nodes: { root: { id: 'root', parentId: null, uci: '', san: '', fen: start, children: [] } }, mainline: {} };
  history.forEach((move, i) => {
    const id = String(i + 1), parentId = i ? String(i) : 'root';
    tab.nodes[id] = { id, parentId, uci: move.from + move.to + (move.promotion ?? ''), san: move.san, fen: move.after, children: [] };
    tab.nodes[parentId].children.push(id); tab.mainline[parentId] = id;
  });
  return { headers, history, start, scores, tab };
}
