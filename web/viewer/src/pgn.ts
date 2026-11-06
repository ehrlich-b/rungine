import { Chess } from 'chess.js';
import type { AnalysisTab } from '../../../frontend/src/lib/analysis';
import { loadGamePgn } from '../../../frontend/src/lib/pgn';

export function parseGame(pgn: string) {
  const chess = new Chess();
  loadGamePgn(chess, pgn);
  const headers = chess.getHeaders();
  const history = chess.history({ verbose: true });
  const start = history[0]?.before ?? chess.fen();
  const comments = new Map(chess.getComments().map(({ fen, comment }) => [fen, comment]));
  const scores = [start, ...history.map(move => move.after)].map(fen => {
    const match = comments.get(fen)?.match(/\[%eval\s+(#[+-]?\d+|[+-]?\d+(?:\.\d+)?)(?:,\d+)?\]/);
    if (!match) return null;
    if (!match[1].startsWith('#')) return { cp: Math.round(Number(match[1]) * 100), mate: null, mateWinner: null };
    const mate = Number(match[1].slice(1));
    if (mate !== 0) return { cp: null, mate, mateWinner: null };
    // Zero has no reliable White-POV sign: use the side actually checkmated.
    const position = new Chess(fen);
    if (!position.isCheckmate()) return null;
    const mateWinner: 'w' | 'b' = position.turn() === 'b' ? 'w' : 'b';
    return { cp: null, mate, mateWinner };
  });
  const clocks: { w: string | null; b: string | null }[] = [{ w: null, b: null }];
  const times: (string | null)[] = [null];
  history.forEach((move, i) => {
    const comment = comments.get(move.after) ?? '';
    const clock = comment.match(/\[%clk\s+(\d+:\d{2}:\d{2}(?:\.\d+)?)\]/)?.[1] ?? null;
    const elapsed = comment.match(/\[%emt\s+(\d+:\d{2}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?)\]/)?.[1] ?? null;
    clocks.push({ ...clocks[i], [move.color]: clock });
    times.push(elapsed);
  });
  const tab: AnalysisTab = { id: 'game', title: '', rootFen: start, result: headers.Result ?? '*', currentId: 'root', flipped: false,
    nodes: { root: { id: 'root', parentId: null, uci: '', san: '', fen: start, children: [] } }, mainline: {} };
  history.forEach((move, i) => {
    const id = String(i + 1), parentId = i ? String(i) : 'root';
    tab.nodes[id] = { id, parentId, uci: move.from + move.to + (move.promotion ?? ''), san: move.san, fen: move.after, children: [] };
    tab.nodes[parentId].children.push(id); tab.mainline[parentId] = id;
  });
  return { headers, history, start, scores, clocks, times, tab };
}
