import { Chess } from 'chess.js';

export type Player = { id: number; name: string; movetime: number };
export type Game = { white: string; black: string; whiteId: number; blackId: number; result: string; reason: string; pgn: string };

class Engine {
  worker = new Worker(`${import.meta.env.BASE_URL}engine/ngn-worker.js`);
  async command(command: string, match: RegExp, timeout = 15000): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { cleanup(); reject(new Error('Engine timed out')); }, timeout);
      const cleanup = () => { clearTimeout(timer); this.worker.removeEventListener('message', message); this.worker.removeEventListener('error', error); };
      const message = (e: MessageEvent) => { for (const line of String(e.data).split('\n')) if (match.test(line)) { cleanup(); resolve(line); return; } };
      const error = () => { cleanup(); reject(new Error('Engine failed')); };
      this.worker.addEventListener('message', message); this.worker.addEventListener('error', error);
      this.worker.postMessage(command);
    });
  }
  async init() {
    await this.command('uci', /^uciok/);
    await this.command('isready', /^readyok/);
  }
  close() { this.worker.terminate(); }
}

// chess.js emits header values verbatim; PGN strings require escaping these characters.
function pgnName(name: string): string {
  return name.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, ' ');
}

// chess.js does not parse escaped quotes in headers. Replay needs only movetext.
export function loadGamePgn(chess: Chess, pgn: string) {
  chess.loadPgn(pgn.replace(/^\[[^\n]*\]\r?\n/gm, ''));
}

export function gameReason(chess: Chess): string {
  return chess.isCheckmate() ? 'Checkmate' : chess.isStalemate() ? 'Stalemate' : chess.isThreefoldRepetition() ? 'Repetition' : chess.isDrawByFiftyMoves() ? 'Fifty-move rule' : 'Insufficient material';
}

export async function runTournament(players: Player[], gamesPerPair: number, update: (games: Game[], current: string) => void) {
  const engines = players.map(() => new Engine());
  const games: Game[] = [];
  try {
    await Promise.all(engines.map((e) => e.init()));
    for (let a = 0; a < players.length; a++) for (let b = a + 1; b < players.length; b++) for (let n = 0; n < gamesPerPair; n++) {
      const white = n % 2 ? b : a, black = n % 2 ? a : b;
      const chess = new Chess();
      chess.setHeader('Event', 'Rungine tournament'); chess.setHeader('White', pgnName(players[white].name)); chess.setHeader('Black', pgnName(players[black].name));
      update([...games], `${players[white].name} vs ${players[black].name}`);
      while (!chess.isGameOver()) {
        const player = chess.turn() === 'w' ? white : black;
        const engine = engines[player];
        const ms = players[player].movetime;
        engine.worker.postMessage(`position fen ${chess.fen()}`);
        const response = await engine.command(`go movetime ${ms}`, /^bestmove\s/, ms + 15000);
        const uci = response.split(/\s+/)[1];
        try { chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); }
        catch { throw new Error(`Illegal engine move: ${uci}`); }
      }
      const reason = gameReason(chess);
      const result = chess.isCheckmate() ? (chess.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2';
      chess.setHeader('Result', result);
      games.push({ white: players[white].name, black: players[black].name, whiteId: players[white].id, blackId: players[black].id, result, reason, pgn: chess.pgn() });
      update([...games], '');
    }
    return games;
  } finally { engines.forEach(e => e.close()); }
}
