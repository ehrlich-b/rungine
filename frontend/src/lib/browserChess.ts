import { Chess } from 'chess.js';
import { loadGamePgn } from './pgn';

export function browserPosition(fen: string, moves: string[], move?: string) {
  const game = new Chess(fen);
  const san: string[] = [];
  for (const uci of [...moves, ...(move ? [move] : [])]) {
    const played = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    san.push(played.san);
  }
  return {
    fen: game.fen(), san,
    legalMoves: game.moves({ verbose: true }).map(m => `${m.from}${m.to}${m.promotion ?? ''}`),
    outcome: game.isCheckmate() ? (game.turn() === 'w' ? '0-1' : '1-0') : game.isDraw() ? '1/2-1/2' : '*',
  };
}

export function browserPGN(pgn: string) {
  const game = new Chess();
  loadGamePgn(game, pgn);
  const history = game.history({ verbose: true });
  const header = game.getHeaders();
  return {
    rootFen: history[0]?.before ?? game.fen(), title: header.Event || 'Imported game', result: header.Result || '*',
    nodes: history.map((m, i) => ({ id: `pgn-${i + 1}`, parentId: i ? `pgn-${i}` : 'root', uci: `${m.from}${m.to}${m.promotion ?? ''}`, san: m.san, fen: m.after })),
  };
}
