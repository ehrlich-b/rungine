import type { Chess } from 'chess.js';

type Tag = { start: number; end: number; key: string; value: string; afterMoves: boolean };

// Scan tag pairs while respecting both PGN comment forms and quoted values.
// A tag after movetext begins the next game; comments never create boundaries.
function* tags(pgn: string): Generator<Tag> {
  const tag = /\[(\w+)[ \t]+"((?:\\.|[^"\\\r\n])*)"[ \t]*\]/y;
  let afterMoves = false;
  for (let i = 0; i < pgn.length;) {
    if (pgn[i] === '{') {
      const end = pgn.indexOf('}', i + 1);
      i = end < 0 ? pgn.length : end + 1;
    } else if (pgn[i] === ';') {
      while (i < pgn.length && pgn[i] !== '\r' && pgn[i] !== '\n') i++;
    } else {
      tag.lastIndex = i;
      const match = pgn[i] === '[' ? tag.exec(pgn) : null;
      if (match) {
        yield { start: i, end: tag.lastIndex, key: match[1], value: match[2], afterMoves };
        i = tag.lastIndex; afterMoves = false;
      } else {
        if (!/\s/.test(pgn[i])) afterMoves = true;
        i++;
      }
    }
  }
}

export function splitPgnGames(pgn: string): string[] {
  const games: string[] = [];
  let start = 0;
  for (const tag of tags(pgn)) if (tag.afterMoves) {
    games.push(pgn.slice(start, tag.start)); start = tag.start;
  }
  games.push(pgn.slice(start));
  return games.filter(game => game.trim());
}

// chess.js cannot parse escaped quotes in tag values. Keep setup tags for its
// move parser, then restore decoded metadata for callers that display headers.
export function loadGamePgn(chess: Chess, pgn: string) {
  const headers: [string, string][] = [];
  let moves = '', start = 0;
  for (const tag of tags(pgn)) {
    headers.push([tag.key, tag.value.replace(/\\(["\\])/g, '$1')]);
    moves += pgn.slice(start, tag.start);
    if (/^(FEN|SetUp|Result)$/.test(tag.key)) moves += pgn.slice(tag.start, tag.end);
    start = tag.end;
  }
  chess.loadPgn(moves + pgn.slice(start));
  for (const [key, value] of headers) chess.setHeader(key, value);
}
