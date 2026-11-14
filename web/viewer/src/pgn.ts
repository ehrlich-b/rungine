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
  // Replay every branch from its parent position. Parentheses start an
  // alternative to the preceding move, and may be nested arbitrarily.
  const annotations: Record<string, { comment: string; nags: string[] }> = { root: { comment: '', nags: [] } };
  const depths: Record<string, number> = { root: 0 };
  // Read tags as tokens, even when movetext follows on the same line.
  // Consume comments whole so bracketed text inside them stays untouched.
  const tokens = pgn.match(/\{[^}]*\}|;[^\r\n]*|\[\s*\w+\s+"(?:\\.|[^"\\])*"\s*\]|\(|\)|\$\d+|[^\s(){};$]+/g) ?? [];
  let current = 'root', nextId = 0;
  const stack: string[] = [];
  for (let token of tokens) {
    if (token.startsWith('[')) continue;
    if (token === '(') { stack.push(current); current = tab.nodes[current].parentId ?? 'root'; continue; }
    if (token === ')') { current = stack.pop() ?? 'root'; continue; }
    if (token.startsWith('{') || token.startsWith(';')) {
      annotations[current].comment += (annotations[current].comment ? ' ' : '') + token.slice(1, token.startsWith('{') ? -1 : undefined);
      continue;
    }
    if (/^\$\d+$/.test(token)) { if (current !== 'root') annotations[current].nags.push(token); continue; }
    token = token.replace(/^\d+\.(?:\.\.)?/, '');
    if (!token || token === '...' || /^(?:1-0|0-1|1\/2-1\/2|\*)$/.test(token)) continue;
    const suffix = token.match(/[!?]+$/)?.[0];
    if (suffix) token = token.slice(0, -suffix.length);
    const position = new Chess(tab.nodes[current].fen);
    const move = position.move(token);
    const id = `n${++nextId}`;
    tab.nodes[id] = { id, parentId: current, uci: move.from + move.to + (move.promotion ?? ''), san: move.san, fen: position.fen(), children: [] };
    tab.nodes[current].children.push(id);
    if (!tab.mainline[current]) tab.mainline[current] = id;
    depths[id] = depths[current] + 1;
    annotations[id] = { comment: '', nags: suffix ? [suffix] : [] };
    current = id;
  }
  const mainIds = ['root'];
  while (tab.mainline[mainIds[mainIds.length - 1]]) mainIds.push(tab.mainline[mainIds[mainIds.length - 1]]);
  // Keep canonical chess.js FENs on the public mainline for existing consumers.
  mainIds.forEach((id, i) => { tab.nodes[id].fen = i ? history[i - 1].after : start; });
  return { headers, history, start, scores, clocks, times, tab, annotations, depths, mainIds };
}
