import type { Chess } from 'chess.js';

// chess.js cannot parse escaped quotes in tag values. Keep setup tags for its
// move parser, then restore decoded metadata for callers that display headers.
export function loadGamePgn(chess: Chess, pgn: string) {
  const headers: [string, string][] = [];
  const moves = pgn.replace(/^[ \t]*\[(\w+)[ \t]+"((?:\\.|[^"\\\r\n])*)"\][ \t]*\r?$/gm, (tag, key: string, value: string) => {
    headers.push([key, value.replace(/\\(["\\])/g, '$1')]);
    return /^(FEN|SetUp|Result)$/.test(key) ? tag : '';
  });
  chess.loadPgn(moves);
  for (const [key, value] of headers) chess.setHeader(key, value);
}
