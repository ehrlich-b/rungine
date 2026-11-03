/* UCI subset: uci, isready, ucinewgame, position, go, stop, quit.
 * Search runs in a child worker: stop can always interrupt synchronous WASM.
 * Input and output are single UCI lines (strings). */
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
if (new URL(self.location.href).searchParams.has('compute')) {
  importScripts('wasm_exec.js');
  (async () => {
    const go = new Go();
    const response = await fetch(new URL('ngn.wasm', self.location.href));
    if (!response.ok) throw new Error(`ngn.wasm: ${response.status}`);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
    go.run(instance).catch(error => postMessage({ error: String(error) }));
    postMessage({ ready: true });
  })().catch(error => postMessage({ error: String(error) }));
  onmessage = ({ data }) => {
    try {
      const error = ngnSearch(JSON.stringify(data));
      if (error) { postMessage(`info string ${error}`); postMessage('bestmove 0000'); }
    } catch (error) { postMessage({ error: String(error) }); }
  };
} else {
  let child, pending, searching = false, ready = false, best = '0000';
  let position = { fen: START, moves: [] };
  function stop(report = true) {
    const active = searching;
    searching = false; pending = undefined; ready = false;
    child?.terminate(); child = undefined;
    if (active && report) postMessage(`bestmove ${best}`);
  }
  function prepare() {
    if (child) return;
    const current = child = new Worker(new URL('ngn-worker.js?compute', self.location.href));
    current.onmessage = ({ data }) => {
      if (child !== current) return;
      if (data.ready) { ready = true; if (pending) { current.postMessage(pending); pending = undefined; } }
      else if (data.error) { postMessage(`info string Engine failed: ${data.error}`); stop(); }
      else if (typeof data === 'string') {
        const pv = data.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);
        if (pv) best = pv[1];
        if (data.startsWith('bestmove ')) { searching = false; best = data.split(' ')[1]; }
        postMessage(data);
      }
    };
    current.onerror = () => { postMessage('info string Engine failed to load'); stop(); };
  }
  onmessage = ({ data }) => {
    if (typeof data !== 'string') return;
    const words = data.trim().split(/\s+/);
    switch (words[0]) {
      case 'uci': postMessage('id name ngn'); postMessage('id author Bryan Ehrlich'); postMessage('uciok'); break;
      case 'isready': postMessage('readyok'); break;
      case 'ucinewgame': stop(false); position = { fen: START, moves: [] }; break;
      case 'position': {
        stop(false);
        const at = words.indexOf('moves');
        if (words[1] !== 'startpos' && (words[1] !== 'fen' || (at < 0 ? words.length : at) !== 8)) {
          postMessage('info string Invalid position command'); break;
        }
        position = { fen: words[1] === 'startpos' ? START : words.slice(2, 8).join(' '), moves: at < 0 ? [] : words.slice(at + 1) };
        break;
      }
      case 'go': {
        if (searching) stop(false);
        const value = (name, fallback) => { const i = words.indexOf(name); return i < 0 ? fallback : Number(words[i + 1]); };
        const depth = value('depth', 64), millis = value('movetime', 0);
        if (!Number.isInteger(depth) || depth < 1 || depth > 64 || !Number.isFinite(millis) || millis < 0) {
          postMessage('info string Invalid go command'); postMessage('bestmove 0000'); break;
        }
        best = '0000'; searching = true;
        pending = { ...position, depth, millis };
        prepare();
        if (ready) { child.postMessage(pending); pending = undefined; }
        break;
      }
      case 'stop': stop(); break;
      case 'quit': stop(false); close(); break;
    }
  };
}
