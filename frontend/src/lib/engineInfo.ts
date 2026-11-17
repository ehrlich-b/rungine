import { Chess } from 'chess.js';

export type EngineLine = { multipv: number; depth: number; cp: number | null; mate: number | null; pv: string[]; san: string[] };
export function parseInfo(line: string, fen: string): EngineLine | null {
  if (!line.startsWith('info ')) return null;
  const multipv = Number(line.match(/\bmultipv (\d+)/)?.[1] ?? 1);
  if (multipv < 1 || multipv > 256) return null;
  const score = line.match(/\bscore (cp|mate) (-?\d+)/);
  const pv = line.match(/\bpv (.+)/)?.[1].trim().split(/\s+/) ?? [];
  if (!score || !pv.length) return null;
  const game = new Chess(fen), san: string[] = [];
  for (const uci of pv) {
    try { san.push(game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san); }
    catch { return null; }
  }
  const value = Number(score[2]) * (fen.split(/\s+/)[1] === 'b' ? -1 : 1);
  return { multipv, depth: Number(line.match(/\bdepth (\d+)/)?.[1] ?? 0), cp: score[1] === 'cp' ? value : null, mate: score[1] === 'mate' ? value : null, pv, san };
}
