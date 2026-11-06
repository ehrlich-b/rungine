import { parseInfo, type EngineLine } from './engineInfo';
export { parseInfo, type EngineLine } from './engineInfo';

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
