/** Build-time adapter: share the viewer's pack admission and PGN parser. */
import { constants } from 'node:fs';
import { open, realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { webcrypto, createHash } from 'node:crypto';
import { readPack, MAX_MANIFEST_BYTES } from '../embed/pack';
import { MAX_PGN_BYTES } from '../embed/protocol';
import { parseGame } from '../viewer/src/pgn';

globalThis.crypto ??= webcrypto as Crypto;
let directory: string;
async function read(relative: string, limit: number) {
  const path = await realpath(resolve(directory, relative));
  if (!path.startsWith(directory + sep)) throw new Error('Pack file escapes its directory');
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    if (!(await file.stat()).isFile()) throw new Error('Expected a regular pack file');
    const buffer = Buffer.alloc(limit + 1);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await file.read(buffer, length, buffer.length - length, null);
      if (!bytesRead) break;
      length += bytesRead;
    }
    if (length > limit) throw new Error(`Pack size exceeds ${limit} bytes`);
    return new Uint8Array(buffer.subarray(0, length));
  } finally { await file.close(); }
}
try {
  directory = await realpath(process.argv[2]);
  const pack = await readPack(await read('manifest.json', MAX_MANIFEST_BYTES),
    path => read(path, MAX_PGN_BYTES));
  const games = pack.games.map(game => {
    // Admission parses the selection; an offline gallery must parse every game.
    const parsed = parseGame(game.pgn);
    const white = parsed.headers.White || game.provenance.white.name || 'White';
    const black = parsed.headers.Black || game.provenance.black.name || 'Black';
    return {
      white, black,
      id: createHash('sha256').update(JSON.stringify([game.runId, game.gameId])).digest('hex'),
      label: `${white} × ${black}`,
      pgn: game.pgn, runId: game.runId, gameId: game.gameId, provenance: game.provenance,
    };
  });
  console.log(JSON.stringify(games));
} catch (error) {
  console.error(`spectator-pack: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
