import { Chess } from 'chess.js';
import { loadGamePgn, schedule, type TournamentState } from './browserTournament';

const assets = ['ngn.wasm', 'ngn-worker.js', 'wasm_exec.js', 'chess-rules.js', 'ngn-simd.wasm', 'ngn-simd.js'] as const;
export type EngineHashes = Record<typeof assets[number], string>;
export type TournamentCheckpoint = { version: 1; engines: EngineHashes; state: TournamentState; checksum: string };
const corrupt = 'Cannot resume: saved tournament is corrupt. Start a new tournament.';
export const storageNotice = 'Saving unavailable. Play can continue; reload may lose progress.';

async function sha256(bytes: BufferSource): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
}
export async function engineHashes(signal?: AbortSignal): Promise<EngineHashes> {
  const entries = await Promise.all(assets.map(async name => {
    const response = await fetch(`${import.meta.env.BASE_URL}engine/${name}`, { cache: 'no-store', signal });
    if (!response.ok) throw new Error('Engine identity unavailable.');
    return [name, await sha256(await response.arrayBuffer())];
  }));
  return Object.fromEntries(entries) as EngineHashes;
}
export function verifyEngineHashes(saved: EngineHashes, current: EngineHashes) {
  // Old saves lack SIMD identity, so they cannot establish that the engine matches.
  if (assets.some(name => saved[name] !== current[name])) throw new Error('Cannot resume: engine changed. Start a new tournament.');
}
export async function checkpoint(engines: EngineHashes, state: TournamentState): Promise<TournamentCheckpoint> {
  const data = structuredClone({ version: 1 as const, engines, state });
  return { ...data, checksum: await sha256(new TextEncoder().encode(JSON.stringify(data))) };
}
export async function validateCheckpoint(raw: unknown, engines: EngineHashes): Promise<TournamentCheckpoint> {
  try {
    const saved = raw as TournamentCheckpoint;
    if (!saved || saved.version !== 1 || !saved.engines || !saved.state || typeof saved.checksum !== 'string') throw new Error();
    for (const [name, hash] of Object.entries(saved.engines)) {
      if (!assets.includes(name as typeof assets[number]) || typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash)) throw new Error();
    }
    if ((await checkpoint(saved.engines, saved.state)).checksum !== saved.checksum) throw new Error();
    const s = saved.state, c = s.config;
    if (!Array.isArray(s.players) || s.players.some(p => !Number.isInteger(p.id) || typeof p.name !== 'string' || (p.options && Object.values(p.options).some(v => !['string', 'number'].includes(typeof v))))) throw new Error();
    if (!['match', 'round-robin', 'gauntlet'].includes(c.format) || c.gamesPerPair > 100 || !Array.isArray(c.openings)) throw new Error();
    for (const o of c.openings) {
      if (typeof o.name !== 'string' || typeof o.fen !== 'string' || !Array.isArray(o.moves) || o.moves.some(m => typeof m !== 'string')) throw new Error();
      const chess = new Chess(o.fen); for (const move of o.moves) chess.move(move);
    }
    const pairs = schedule(s.players, c);
    if (JSON.stringify(pairs) !== JSON.stringify(s.pairings) || !Array.isArray(s.completed) || !Array.isArray(s.unfinished)) throw new Error();
    const seen = new Set<number>();
    for (const g of s.completed) {
      const pair = pairs[g.number - 1];
      if (!pair || seen.has(g.number) || !['1-0', '0-1', '1/2-1/2'].includes(g.result) || !g.reason || !Array.isArray(g.moves)) throw new Error();
      if (g.whiteId !== pair.white.id || g.blackId !== pair.black.id || g.white !== pair.white.name || g.black !== pair.black.name || JSON.stringify(g.opening) !== JSON.stringify(pair.opening)) throw new Error();
      const chess = new Chess(); loadGamePgn(chess, g.pgn);
      const h = chess.getHeaders();
      if (h.Round !== String(g.number) || h.White !== g.white || h.Black !== g.black || h.Result !== g.result || h.Termination !== g.reason) throw new Error();
      if (chess.history().length !== pair.opening.moves.length + g.moves.length || !Number.isFinite(g.clocks.w) || !Number.isFinite(g.clocks.b)) throw new Error();
      seen.add(g.number);
    }
    if (new Set(s.unfinished).size !== s.unfinished.length || s.unfinished.some(n => !Number.isInteger(n) || !pairs[n - 1] || seen.has(n))) throw new Error();
  } catch { throw new Error(corrupt); }
  const saved = raw as TournamentCheckpoint;
  verifyEngineHashes(saved.engines, engines);
  return structuredClone(saved);
}

/** A single atomic record; a failed write never partially commits a game. */
export class CheckpointStore {
  available = true;
  private hasCheckpoint = false;
  constructor(private unavailable: () => void) {}
  private async access<Result>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<Result>, signal?: AbortSignal): Promise<Result | undefined> {
    signal?.throwIfAborted();
    if (!this.available) return undefined;
    let db: IDBDatabase | undefined;
    try {
      db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('rungine-tournament', 1);
        let expired = false;
        const timer = setTimeout(() => { expired = true; reject(new Error('Storage unavailable')); }, 2000);
        request.onupgradeneeded = () => request.result.createObjectStore('checkpoints');
        request.onsuccess = () => { clearTimeout(timer); if (expired) request.result.close(); else resolve(request.result); };
        request.onerror = () => { clearTimeout(timer); reject(request.error); };
        request.onblocked = () => { clearTimeout(timer); expired = true; reject(new Error('Storage blocked')); };
      });
      signal?.throwIfAborted();
      return await new Promise((resolve, reject) => {
        const tx = db!.transaction('checkpoints', mode);
        const operation = request(tx.objectStore('checkpoints'));
        const abort = () => {
          try { tx.abort(); }
          catch (error) {
            // IndexedDB may already be committing when Stop arrives.
            if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
          }
        };
        const cleanup = () => signal?.removeEventListener('abort', abort);
        tx.oncomplete = () => { cleanup(); resolve(operation.result); };
        tx.onabort = () => { cleanup(); reject(tx.error ?? new Error('Storage unavailable')); };
        signal?.addEventListener('abort', abort, { once: true });
      });
    } catch {
      signal?.throwIfAborted();
      this.available = false;
      this.unavailable();
      return undefined;
    }
    finally { db?.close(); }
  }
  async read(): Promise<unknown> {
    const result = await this.access('readonly', store => store.get('current'));
    if (this.available) this.hasCheckpoint = result !== undefined;
    return result;
  }
  async write(value: TournamentCheckpoint): Promise<void> {
    const key = await this.access('readwrite', store => store.put(value, 'current'));
    if (key !== undefined) this.hasCheckpoint = true;
  }
  async clear(signal: AbortSignal): Promise<void> {
    await this.access('readwrite', store => store.delete('current'), signal);
    if (this.available) this.hasCheckpoint = false;
    if (this.hasCheckpoint) throw new Error('Could not replace the saved tournament. Reload to try again.');
  }
}
