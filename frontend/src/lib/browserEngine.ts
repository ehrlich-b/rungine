import { Chess } from 'chess.js';
import { parseInfo, type EngineLine } from './engineInfo';
export { parseInfo, type EngineLine } from './engineInfo';

/** One search session per shown position. The supervisor acknowledges stop
 * only after terminating its compute worker, including during WASM loading. */
export function analyze(fen: string, onLines: (lines: EngineLine[]) => void, onError: (error: string) => void, onTerminal?: () => void, multiPV = 1) {
  const width = Math.max(1, Math.min(8, Math.trunc(multiPV) || 1));
  const count = Math.min(width, new Chess(fen).moves().length);
  let round = new Map<number, EngineLine>(), depth = -1;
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
    if (!line || line.multipv > count || line.depth < depth) return;
    if (line.depth > depth) { depth = line.depth; round = new Map(); }
    round.set(line.multipv, line);
    // Publish complete rounds so rankings, scores and arrows share one depth.
    if (round.size === count) onLines([...round.values()].sort((a, b) => a.multipv - b.multipv));
  };
  worker.onerror = () => { if (!stopped) onError('Engine unavailable. Try again.'); };
  worker.postMessage('uci');
  worker.postMessage(`setoption name MultiPV value ${width}`);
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
