import { Chess } from 'chess.js';
import { loadGamePgn, splitPgnGames } from './pgn';
import { engineWorker } from './engineWorker';
export { loadGamePgn } from './pgn';

export type Player = { id: number; name: string; options?: Record<string, string | number> };
export type Opening = { name: string; fen: string; moves: string[] };
export type Score = { cp?: number; mate?: number };
export type MoveRecord = { side: 'w' | 'b'; uci: string; san: string; elapsed: number; clockAfter: number; score?: Score };
export type Game = { number: number; white: string; black: string; whiteId: number; blackId: number; result: string; reason: string; pgn: string; opening: Opening; moves: MoveRecord[]; clocks: { w: number; b: number } };
export type TournamentConfig = {
  format: 'match' | 'round-robin' | 'gauntlet'; gamesPerPair: number; initial: number; increment: number;
  parallel: number; openings: Opening[]; resignScore: number; resignMoves: number; drawScore: number; drawMoves: number; drawMinPly: number;
};
export const defaultParallel = () => Math.max(1, (navigator.hardwareConcurrency || 2) - 1);
export function defaultConfig(): TournamentConfig {
  return { format: 'round-robin', gamesPerPair: 2, initial: 60000, increment: 100, parallel: defaultParallel(), openings: [], resignScore: 600, resignMoves: 3, drawScore: 20, drawMoves: 8, drawMinPly: 80 };
}
export type Pairing = { number: number; white: Player; black: Player; opening: Opening };
export type TournamentState = { players: Player[]; config: TournamentConfig; pairings: Pairing[]; completed: Game[]; unfinished: number[] };
export function createTournament(players: Player[], config: TournamentConfig): TournamentState {
  players = structuredClone(players); config = structuredClone(config);
  const pairings = schedule(players, config);
  // Use the same integer milliseconds for UCI, accounting and checkpoints.
  config.initial = Math.max(1, Math.round(config.initial)); config.increment = Math.round(config.increment);
  return { players, config, pairings, completed: [], unfinished: [] };
}
export function schedule(players: Player[], config: TournamentConfig): Pairing[] {
  if (players.length < 2 || players.length > 8 || new Set(players.map(p => p.id)).size !== players.length || players.some(p => !p.name.trim()) || new Set(players.map(p => p.name)).size !== players.length) throw new Error('Choose 2–8 players with unique names.');
  if (config.format === 'match' && players.length !== 2) throw new Error('A match needs two players.');
  for (const v of [config.gamesPerPair, config.parallel]) if (!Number.isInteger(v) || v < 1) throw new Error('Games and parallel games must be positive integers.');
  if (config.gamesPerPair % 2) throw new Error('Use an even number of games for paired colors.');
  if (!Number.isFinite(config.initial) || config.initial <= 0 || !Number.isFinite(config.increment) || config.increment < 0) throw new Error('Choose a positive clock and a nonnegative increment.');
  for (const v of [config.resignScore, config.resignMoves, config.drawScore, config.drawMoves, config.drawMinPly]) if (!Number.isInteger(v) || v < 0) throw new Error('Adjudication values must be nonnegative integers.');
  const out: Pairing[] = [];
  for (let a = 0; a < players.length - 1; a++) for (let b = a + 1; b < players.length; b++) {
    if (config.format === 'gauntlet' && a !== 0) continue;
    for (let n = 0; n < config.gamesPerPair; n++) {
      const opening = config.openings[Math.floor(out.length / 2) % config.openings.length] ?? { name: 'Start position', fen: new Chess().fen(), moves: [] };
      // Validate all book positions before allocating any workers.
      const chess = new Chess(opening.fen); for (const m of opening.moves) chess.move(m);
      out.push({ number: out.length + 1, white: players[n % 2 ? b : a], black: players[n % 2 ? a : b], opening });
    }
  }
  return out;
}

export function parseOpenings(text: string, format: 'epd' | 'pgn'): Opening[] {
  const out: Opening[] = [];
  if (format === 'epd') {
    for (const line of text.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'))) {
      const fields = line.trim().split(/\s+/);
      const fen = fields.slice(0, 4).join(' ') + ' 0 1';
      const c = new Chess(fen);
      out.push({ name: line.match(/\bid\s+"([^"]+)"/)?.[1] ?? `Opening ${out.length + 1}`, fen: c.fen(), moves: [] });
    }
  } else {
    for (const game of splitPgnGames(text)) {
      const c = new Chess(); loadGamePgn(c, game);
      const history = c.history({ verbose: true });
      out.push({ name: `Opening ${out.length + 1}`, fen: history[0]?.before ?? c.fen(), moves: history.map(m => m.from + m.to + (m.promotion ?? '')) });
    }
  }
  if (!out.length) throw new Error('No openings found.');
  return out;
}

export class Adjudicator {
  resign = { w: 0, b: 0 }; draw = 0;
  constructor(private config: TournamentConfig) {}
  observe(side: 'w' | 'b', score: Score | undefined, ply: number): string | undefined {
    const c = this.config;
    const losing = c.resignScore > 0 && (score?.mate !== undefined ? score.mate < 0 : score?.cp !== undefined && score.cp <= -c.resignScore);
    if (losing) this.resign[side]++; else if (score) this.resign[side] = 0;
    if (score?.mate === undefined && score?.cp !== undefined && Math.abs(score.cp) <= c.drawScore) this.draw++; else this.draw = 0;
    if (c.resignMoves > 0 && (this.resign.w >= c.resignMoves || this.resign.b >= c.resignMoves)) return 'Resignation';
    if (c.drawMoves > 0 && this.draw >= c.drawMoves && ply >= c.drawMinPly) return 'Draw adjudication';
    return undefined;
  }
}

class Engine {
  readonly worker: Worker;
  private closed = false;

  constructor(private signal?: AbortSignal) {
    signal?.throwIfAborted();
    this.worker = engineWorker();
    signal?.addEventListener('abort', this.close, { once: true });
  }

  async command(command: string, match: RegExp, timeout = 15000, info?: (line: string) => void): Promise<string> {
    this.signal?.throwIfAborted();
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        this.worker.removeEventListener('message', message);
        this.worker.removeEventListener('error', error);
        this.worker.removeEventListener('messageerror', error);
        this.signal?.removeEventListener('abort', abort);
      };
      const abort = () => { cleanup(); reject(this.signal?.reason); };
      const fail = (why: string) => { cleanup(); reject(new Error(why)); };
      const deadline = performance.now() + timeout;
      const expire = () => {
        const remaining = deadline - performance.now();
        // Browsers can wake a timer early, especially for fractional delays.
        // Only the elapsed clock may forfeit a game; rearm an early wakeup.
        if (remaining > 0) timer = setTimeout(expire, Math.ceil(remaining));
        else fail('Time forfeit');
      };
      let timer = setTimeout(expire, Math.ceil(timeout));
      const error = () => fail('Engine failure');
      const message = (e: MessageEvent) => {
        if (typeof e.data !== 'string') { if (e.data?.error) fail('Engine failure'); return; }
        for (const line of e.data.split('\n')) {
          if (/^info string .*([Ff]ail|[Ee]rror)/.test(line)) { fail('Engine failure'); return; }
          info?.(line);
          if (match.test(line)) { cleanup(); resolve(line); return; }
        }
      };
      this.worker.addEventListener('message', message); this.worker.addEventListener('error', error); this.worker.addEventListener('messageerror', error);
      this.signal?.addEventListener('abort', abort, { once: true });
      try { this.worker.postMessage(command); } catch { fail('Engine failure'); }
    });
  }
  async init(player: Player) {
    try { await this.command('uci', /^uciok/); } catch { throw new Error('Engine failure'); }
    for (const [name, value] of Object.entries(player.options ?? {})) this.worker.postMessage(`setoption name ${name} value ${value}`);
    this.worker.postMessage('ucinewgame');
    try { await this.command('isready', /^readyok/); } catch { throw new Error('Engine failure'); }
  }
  close = () => {
    if (this.closed) return;
    this.closed = true;
    this.signal?.removeEventListener('abort', this.close);
    this.worker.terminate();
  };
}
function pgnName(name: string): string { return name.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, ' '); }
function clock(ms: number) {
  const n = Math.max(0, Math.round(ms));
  return `${Math.floor(n / 3600000)}:${String(Math.floor(n / 60000) % 60).padStart(2, '0')}:${(n % 60000 / 1000).toFixed(3).padStart(6, '0')}`;
}
export function gameReason(chess: Chess): string {
  return chess.isCheckmate() ? 'Checkmate' : chess.isStalemate() ? 'Stalemate' : chess.isThreefoldRepetition() ? 'Repetition' : chess.isDrawByFiftyMoves() ? 'Fifty-move rule' : 'Insufficient material';
}
async function play(pair: Pairing, config: TournamentConfig, signal?: AbortSignal): Promise<Game | undefined> {
  const chess = new Chess(pair.opening.fen);
  for (const move of pair.opening.moves) chess.move(move);
  const clocks = { w: config.initial, b: config.initial }, engines: Partial<Record<'w' | 'b', Engine>> = {};
  const moves: MoveRecord[] = [], arbiter = new Adjudicator(config);
  let result = '*', reason = '', side: 'w' | 'b' = 'w';
  try {
    // Initialization failures forfeit only this game, against the failing side.
    for (const s of ['w', 'b'] as const) { side = s; engines[s] = new Engine(signal); await engines[s]!.init(s === 'w' ? pair.white : pair.black); }
    while (!chess.isGameOver()) {
      side = chess.turn(); const engine = engines[side]!;
      // History is needed for threefold repetition inside the engine as well.
      const allMoves = [...pair.opening.moves, ...moves.map(m => m.uci)];
      engine.worker.postMessage(`position fen ${pair.opening.fen}${allMoves.length ? ' moves ' + allMoves.join(' ') : ''}`);
      let score: Score | undefined;
      const start = performance.now();
      let response: string;
      try {
        response = await engine.command(`go wtime ${Math.max(1, Math.floor(clocks.w))} btime ${Math.max(1, Math.floor(clocks.b))} winc ${config.increment} binc ${config.increment}`, /^bestmove\s/, clocks[side], line => {
          if (/\bmultipv\s+(?!1\b)/.test(line)) return;
          const match = line.match(/\bscore (cp|mate) (-?\d+)(?!\d)/);
          if (match) score = { [match[1]]: Number(match[2]) };
        });
      } catch (e) { clocks[side] = Math.max(0, clocks[side] - (performance.now() - start)); throw e; }
      const elapsed = performance.now() - start;
      clocks[side] -= elapsed;
      if (clocks[side] <= 0) { clocks[side] = 0; throw new Error('Time forfeit'); }
      clocks[side] += config.increment;
      const uci = response.split(/\s+/)[1];
      let san: string;
      try {
        if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) throw new Error();
        san = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
      } catch { throw new Error('Illegal move'); }
      moves.push({ side, uci, san, elapsed, clockAfter: clocks[side], score });
      chess.setComment(`[%clk ${clock(clocks[side])}] [%emt ${(elapsed / 1000).toFixed(6)}]`);
      const adjudication = arbiter.observe(side, score, pair.opening.moves.length + moves.length);
      if (!chess.isGameOver() && adjudication) {
        reason = adjudication;
        result = reason === 'Draw adjudication' ? '1/2-1/2' : arbiter.resign.w >= config.resignMoves ? '0-1' : '1-0';
        break;
      }
    }
    if (result === '*') { reason = gameReason(chess); result = chess.isCheckmate() ? (chess.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2'; }
  } catch (e) {
    if (signal?.aborted) return;
    reason = e instanceof Error ? e.message : 'Engine failure';
    if (reason !== 'Time forfeit' && reason !== 'Illegal move') reason = 'Engine failure';
    result = side === 'w' ? '0-1' : '1-0';
  } finally { engines.w?.close(); engines.b?.close(); }
  chess.setHeader('Event', 'Rungine tournament'); chess.setHeader('Round', String(pair.number));
  chess.setHeader('White', pgnName(pair.white.name)); chess.setHeader('Black', pgnName(pair.black.name));
  chess.setHeader('Opening', pgnName(pair.opening.name)); chess.setHeader('Result', result); chess.setHeader('Termination', reason);
  chess.setHeader('TimeControl', `${config.initial / 1000}+${config.increment / 1000}`);
  return { number: pair.number, white: pair.white.name, black: pair.black.name, whiteId: pair.white.id, blackId: pair.black.id, result, reason, pgn: chess.pgn(), opening: pair.opening, moves, clocks };
}
export async function runTournament(players: Player[], config: TournamentConfig, update: (games: Game[], current: string) => void,
  recovery?: { state: TournamentState; save: (state: TournamentState) => Promise<void> }, signal?: AbortSignal) {
  const state = recovery ? structuredClone(recovery.state) : createTournament(players, config);
  config = state.config;
  const games = [...state.completed], completed = new Set(games.map(g => g.number));
  // Restart every uncompleted pairing, including each interrupted parallel game.
  const pairs = state.pairings.filter(pair => !completed.has(pair.number));
  const active = new Set<number>(); let cursor = 0, writes = Promise.resolve();
  const notify = () => {
    const sorted = [...games].sort((a, b) => a.number - b.number);
    update(sorted, `${active.size} playing · ${games.length}/${state.pairings.length} finished`);
    if (recovery) {
      const snapshot = structuredClone({ ...state, completed: sorted, unfinished: [...active].sort((a, b) => a - b) });
      // Capture at the event, then serialize writes so parallel results cannot
      // overwrite a newer snapshot. A pairing is marked before its workers run.
      writes = writes.then(() => recovery.save(snapshot));
    }
    return writes;
  };
  await notify();
  await Promise.all(Array.from({ length: Math.min(config.parallel, pairs.length) }, async () => {
    while (!signal?.aborted && cursor < pairs.length) {
      const pair = pairs[cursor++];
      active.add(pair.number);
      await notify();
      const game = signal?.aborted ? undefined : await play(pair, config, signal);
      if (game && !signal?.aborted) games.push(game);
      active.delete(pair.number);
      await notify();
    }
  }));
  return games.sort((a, b) => a.number - b.number);
}
