import { Chess } from 'chess.js';

export type EngineLine = { depth: number; cp: number | null; mate: number | null; pv: string[]; san: string[] };
export function parseInfo(line: string, fen: string): EngineLine | null {
  const score = line.match(/\bscore (cp|mate) (-?\d+)/);
  const pv = line.match(/\bpv (.+)/)?.[1].trim().split(/\s+/) ?? [];
  if (!score || !pv.length) return null;
  const game = new Chess(fen), san: string[] = [];
  for (const uci of pv) {
    try { san.push(game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san); }
    catch { return null; }
  }
  const value = Number(score[2]) * (fen.split(/\s+/)[1] === 'b' ? -1 : 1);
  return { depth: Number(line.match(/\bdepth (\d+)/)?.[1] ?? 0), cp: score[1] === 'cp' ? value : null, mate: score[1] === 'mate' ? value : null, pv, san };
}

/** One search session per shown position. The supervisor acknowledges stop
 * only after terminating its compute worker, including during WASM loading. */
export function analyze(fen: string, onLine: (line: EngineLine) => void, onError: (error: string) => void, onTerminal?: () => void) {
  const worker = new Worker(`${import.meta.env.BASE_URL}engine/ngn-worker.js`);
  let stopped = false;
  let cleanup: ReturnType<typeof setTimeout> | undefined;
  worker.onmessage = ({ data }) => {
    if (stopped) {
      if (typeof data === 'string' && data.startsWith('bestmove ')) { clearTimeout(cleanup); worker.terminate(); }
      return;
    }
    if (typeof data !== 'string') return;
    if (data === 'bestmove 0000') { onTerminal?.(); return; }
    if (data.startsWith('info string ')) { onError(data.slice(12)); return; }
    const line = parseInfo(data, fen);
    if (line) onLine(line);
  };
  worker.onerror = () => { if (!stopped) onError('Engine unavailable. Try again.'); };
  worker.postMessage('uci');
  worker.postMessage(`position fen ${fen}`);
  worker.postMessage('go infinite');
  return () => {
    stopped = true;
    worker.postMessage('stop');
    // Fallback for an unavailable or crashed supervisor; the normal stop path
    // destroys the compute worker before acknowledging the command.
    cleanup = setTimeout(() => worker.terminate(), 1000);
  };
}
