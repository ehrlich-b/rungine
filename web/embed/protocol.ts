/** Versioned full-game snapshots for inline replay and independent live hosts. */
export const MAX_ENVELOPE_BYTES = 256 * 1024;
export const MAX_PGN_BYTES = 192 * 1024;
export const MAX_IDENTIFIER_CHARACTERS = 128;

export type FinalResult = '1-0' | '0-1' | '1/2-1/2';
export type WhiteScore = {
  unit: 'cp' | 'mate';
  value: number;
  pov: 'white';
  bound: 'exact' | 'lower' | 'upper';
};
export type EngineIdentity = {
  name: string | null;
  version: string | null;
  binarySha256: string | null;
};
export type Provenance = {
  kind: 'inline' | 'runner-live-feed';
  sourceId: string | null;
  white: EngineIdentity;
  black: EngineIdentity;
};
type Snapshot = {
  version: 1;
  runId: string;
  gameId: string;
  epoch: number;
  revision: number;
  pgn: string;
  contentSha256: string;
  provenance: Provenance;
  score: WhiteScore | null;
};
export type GameEnvelope = Snapshot & (
  { state: 'finished'; result: FinalResult } |
  { state: 'scheduled' | 'running' | 'interrupted'; result: null }
);

const utf8 = new TextEncoder();
function invalid(field: string): never { throw new TypeError(`Invalid GameEnvelope: ${field}`); }
function record(value: unknown, field: string): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) invalid(field);
  return value as Record<string, unknown>;
}
function integer(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) invalid(field);
  return value;
}
function identifier(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.length || value.length > 256 ||
      [...value].length > MAX_IDENTIFIER_CHARACTERS || /[\u0000-\u001f\u007f]/u.test(value)) invalid(field);
  return value;
}
function text(value: unknown, field: string, bytes: number): string {
  if (typeof value !== 'string' || value.length > bytes || utf8.encode(value).length > bytes) invalid(field);
  return value;
}
function hash(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) invalid(field);
  return value;
}
function identity(value: unknown, field: string): EngineIdentity {
  const v = record(value, field);
  return {
    name: v.name === null ? null : text(v.name, `${field}.name`, 256),
    version: v.version === null ? null : identifier(v.version, `${field}.version`),
    binarySha256: v.binarySha256 === null ? null : hash(v.binarySha256, `${field}.binarySha256`),
  };
}
function provenance(value: unknown): Provenance {
  const v = record(value, 'provenance');
  if (v.kind !== 'inline' && v.kind !== 'runner-live-feed') invalid('provenance.kind');
  return {
    kind: v.kind,
    sourceId: v.sourceId === null ? null : identifier(v.sourceId, 'provenance.sourceId'),
    white: identity(v.white, 'provenance.white'),
    black: identity(v.black, 'provenance.black'),
  };
}
function score(value: unknown): WhiteScore | null {
  if (value === undefined || value === null) return null;
  const v = record(value, 'score');
  if ((v.unit !== 'cp' && v.unit !== 'mate') || v.pov !== 'white' ||
      (v.bound !== 'exact' && v.bound !== 'lower' && v.bound !== 'upper') ||
      typeof v.value !== 'number' || !Number.isSafeInteger(v.value) ||
      (v.unit === 'mate' && v.value === 0)) invalid('score');
  return { unit: v.unit, value: v.value, pov: 'white', bound: v.bound };
}
function parse(serialized: string, limit: number): Record<string, unknown> {
  // Check length before encoding/parsing, including ignored extension fields.
  text(serialized, 'serialized bytes', limit);
  return record(JSON.parse(serialized), 'object');
}
function finalResult(value: unknown): value is FinalResult {
  return value === '1-0' || value === '0-1' || value === '1/2-1/2';
}

/** Pure decoder: parses bounded JSON and returns only recognized data fields.
 * Validates hash syntax; callers separately verify SHA-256 over UTF-8 PGN bytes.
 * Does not fetch, execute content, interpret PGN, or mutate consumer state.
 */
export function decodeGameEnvelope(serialized: string): GameEnvelope {
  const v = parse(serialized, MAX_ENVELOPE_BYTES);
  if (v.version !== 1) invalid('version');
  const common: Snapshot = {
    version: 1,
    runId: identifier(v.runId, 'runId'),
    gameId: identifier(v.gameId, 'gameId'),
    epoch: integer(v.epoch, 'epoch'),
    revision: integer(v.revision, 'revision'),
    pgn: text(v.pgn, 'pgn', MAX_PGN_BYTES),
    contentSha256: hash(v.contentSha256, 'contentSha256'),
    provenance: provenance(v.provenance),
    score: score(v.score),
  };
  if (v.state === 'finished') {
    if (!finalResult(v.result)) invalid('finished result');
    return { ...common, state: v.state, result: v.result };
  }
  if (v.state !== 'scheduled' && v.state !== 'running' && v.state !== 'interrupted') invalid('state');
  if (v.result !== undefined && v.result !== null) invalid('non-final result');
  return { ...common, state: v.state, result: null };
}

export type LiveContext = {
  runId: string;
  epoch: number;
  revision: number;
  contentSha256: string;
  sourceId: string | null;
};

function liveScore(moves: unknown): WhiteScore | null {
  if (!Array.isArray(moves)) invalid('moves');
  if (!moves.length) return null;
  const last = record(moves[moves.length - 1], 'last move');
  if (typeof last.HasInfo !== 'boolean') invalid('last move.HasInfo');
  if (!last.HasInfo) return null;
  if (last.Side !== 'w' && last.Side !== 'b') invalid('last move.Side');
  const info = record(last.Info, 'last move.Info');
  if (info.Score === undefined || info.Score === null) return null;
  const s = record(info.Score, 'last move.Info.Score');
  const cp = s.Centipawns, mate = s.Mate;
  if (cp == null && mate == null) return null;
  if (cp != null && mate != null) invalid('ambiguous live score');
  if (typeof s.LowerBound !== 'boolean' || typeof s.UpperBound !== 'boolean' ||
      (s.LowerBound && s.UpperBound)) invalid('live score bounds');
  const value = mate == null ? cp : mate;
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) invalid('live score value');
  // Mate zero has no reliable POV sign without inspecting the board.
  if (mate === 0) return null;
  const bound = s.LowerBound ? 'lower' : s.UpperBound ? 'upper' : 'exact';
  return score({ unit: mate == null ? 'cp' : 'mate', value: last.Side === 'w' ? value : -value,
    pov: 'white', bound: last.Side === 'w' ? bound : bound === 'lower' ? 'upper' : bound === 'upper' ? 'lower' : bound });
}

/** Adapt parent game-<id>.json without modifying its schema or PGN bytes.
 * The publisher supplies persistent identity/order and the PGN byte hash.
 */
export function adaptLiveSnapshot(serialized: string, context: LiveContext): GameEnvelope {
  const v = parse(serialized, 2 * 1024 * 1024);
  const id = integer(v.id, 'live id');
  if (!id) invalid('live id');
  if (v.state !== 'running' && v.state !== 'finished' && v.state !== 'error') invalid('live state');
  if (v.result !== '*' && !finalResult(v.result)) invalid('live result');
  if (v.state === 'running' && v.result !== '*') invalid('running live result');
  const state = v.state === 'running' ? 'running' :
    v.state === 'finished' && finalResult(v.result) ? 'finished' : 'interrupted';
  const engine = (name: unknown): EngineIdentity => ({
    name: text(name, 'live engine name', 256) || null, version: null, binarySha256: null,
  });
  return decodeGameEnvelope(JSON.stringify({
    version: 1, runId: context.runId, gameId: String(id), epoch: context.epoch, revision: context.revision,
    state, result: state === 'finished' ? v.result : null,
    pgn: text(v.pgn, 'pgn', MAX_PGN_BYTES), contentSha256: context.contentSha256,
    provenance: { kind: 'runner-live-feed', sourceId: context.sourceId, white: engine(v.white), black: engine(v.black) },
    score: liveScore(v.moves),
  }));
}
