import { decodeGameEnvelope, MAX_PGN_BYTES, type GameEnvelope } from './protocol';
import { parseGame } from '../viewer/src/pgn';

export const MAX_PACK_GAMES = 512;
export const MAX_PACK_PGN_BYTES = 4 * 1024 * 1024;
export const MAX_MANIFEST_BYTES = 1024 * 1024;
export type PackInput = Uint8Array | Response;
export type GameKey = { runId: string; gameId: string };
export type PackLoader = (relativePath: string) => PackInput | Promise<PackInput>;
export type AdmissionProblem = {
  code: string;
  runId: string | null;
  gameId: string | null;
  cause: string;
};

export class PackAdmissionError extends Error {
  readonly code: string;
  readonly runId: string | null;
  readonly gameId: string | null;
  constructor(code: string, key: GameKey | null, cause: unknown) {
    const message = cause instanceof Error ? cause.message : String(cause);
    super(message, { cause });
    this.name = 'PackAdmissionError';
    this.code = code;
    this.runId = key?.runId ?? null;
    this.gameId = key?.gameId ?? null;
  }
  toJSON(): AdmissionProblem {
    return { code: this.code, runId: this.runId, gameId: this.gameId, cause: this.message };
  }
}

function fail(code: string, key: GameKey | null, cause: unknown): never {
  throw new PackAdmissionError(code, key, cause);
}
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Expected an object');
  return value as Record<string, unknown>;
}
function filename(value: unknown): string {
  if (typeof value !== 'string' || value.length > 512 || !value.endsWith('.pgn') ||
      value.split('/').some(part => part.length > 128 || !/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(part) ||
        part.endsWith('.') || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) {
    throw new TypeError('Expected a safe relative PGN filename');
  }
  return value;
}

/** Fetch Responses are read AFTER the browser's HTTP decompression. Never use
 * Content-Length (which may describe compressed bytes) as the decoded limit.
 */
async function bounded(input: PackInput, limit: number, key: GameKey | null): Promise<Uint8Array<ArrayBuffer>> {
  if (input instanceof Uint8Array) {
    if (input.byteLength > limit) fail('size', key, `Decoded bytes exceed ${limit}`);
    // Own the bytes across asynchronous hashing, even if the loader reuses buffers.
    return new Uint8Array(input);
  }
  if (!input.ok || !input.body) fail('load', key, `Unreadable response (${input.status})`);
  const reader = input.body.getReader();
  const bytes = new Uint8Array(limit);
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength > limit) fail('size', key, `Decoded bytes exceed ${limit}`);
      bytes.set(value, size);
      size += value.byteLength;
    }
  } catch (error) {
    // Cancellation is best effort; a broken source must not hide the admission error.
    await reader.cancel().catch(() => {});
    throw error;
  } finally { reader.releaseLock(); }
  return bytes.slice(0, size);
}
function decode(bytes: Uint8Array, key: GameKey | null): string {
  try {
    // Keep a UTF-8 BOM in the PGN string: integrity covers the exact source bytes.
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (error) { return fail('utf8', key, error); }
}

export type AdmittedPack = {
  games: GameEnvelope[];
  selected: GameEnvelope;
  game: ReturnType<typeof parseGame>;
  integrity: 'sha256-verified';
  independentlyAudited: false;
};

/** Pure admission, with no display mutation and no URL resolution. Validate ALL
 * metadata before invoking the host loader, then ALL content before PGN parsing.
 * The host supplies Responses or bytes, never an already-normalized PGN string.
 */
export async function readPack(manifest: PackInput, loadFile: PackLoader, selection?: GameKey): Promise<AdmittedPack> {
  let records: unknown[];
  try {
    const value = object(JSON.parse(decode(await bounded(manifest, MAX_MANIFEST_BYTES, null), null)));
    if (value.version !== 1 || !Array.isArray(value.games) || !value.games.length || value.games.length > MAX_PACK_GAMES) {
      fail('manifest', null, `Expected version 1 and 1–${MAX_PACK_GAMES} games`);
    }
    records = value.games;
  } catch (error) {
    if (error instanceof PackAdmissionError) throw error;
    return fail('manifest', null, error);
  }
  const seen = new Set<string>();
  let declaredBytes = 0;
  const entries = records.map(raw => {
    let key: GameKey | null = null;
    try {
      const v = object(raw);
      key = { runId: typeof v.runId === 'string' ? v.runId : '', gameId: typeof v.sourceGameId === 'string' ? v.sourceGameId : '' };
      const envelope = decodeGameEnvelope(JSON.stringify({
        version: 1, ...key, epoch: 0, revision: 0, state: 'interrupted', result: null,
        pgn: '', contentSha256: v.contentSha256, provenance: v.provenance,
      }));
      const identity = JSON.stringify([envelope.runId, envelope.gameId]);
      if (seen.has(identity)) fail('duplicate', key, 'Repeated (runId, gameId)');
      seen.add(identity);
      let path: string;
      try { path = filename(v.pgn); } catch (error) { return fail('filename', key, error); }
      if (typeof v.bytes !== 'number' || !Number.isSafeInteger(v.bytes) || v.bytes < 0 || v.bytes > MAX_PGN_BYTES) {
        fail('size', key, `Expected PGN byte count at most ${MAX_PGN_BYTES}`);
      }
      declaredBytes += v.bytes;
      if (declaredBytes > MAX_PACK_PGN_BYTES) fail('size', key, `Decoded PGN total exceeds ${MAX_PACK_PGN_BYTES}`);
      return { envelope, path, bytes: v.bytes };
    } catch (error) {
      if (error instanceof PackAdmissionError) throw error;
      return fail('envelope', key, error);
    }
  });
  const chosen = selection ?? entries[0].envelope;
  if (!entries.some(({ envelope }) => envelope.runId === chosen.runId && envelope.gameId === chosen.gameId)) {
    fail('selection', chosen, 'Selected game is absent');
  }
  const games: GameEnvelope[] = [];
  let total = 0;
  for (const entry of entries) {
    const key = entry.envelope;
    try {
      const bytes = await bounded(await loadFile(entry.path), Math.min(MAX_PGN_BYTES, MAX_PACK_PGN_BYTES - total), key);
      total += bytes.byteLength;
      if (bytes.byteLength !== entry.bytes) fail('bytes', key, `Expected ${entry.bytes} PGN bytes, got ${bytes.byteLength}`);
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
      if (hash !== key.contentSha256) fail('hash', key, 'PGN SHA-256 mismatch');
      const pgn = decode(bytes, key);
      games.push(decodeGameEnvelope(JSON.stringify({ ...key, pgn })));
    } catch (error) {
      if (error instanceof PackAdmissionError) throw error;
      return fail('content', key, error);
    }
  }
  const selected = games.find(game => game.runId === chosen.runId && game.gameId === chosen.gameId)!;
  try {
    return { games, selected, game: parseGame(selected.pgn), integrity: 'sha256-verified', independentlyAudited: false };
  } catch (error) { return fail('pgn', selected, error); }
}
