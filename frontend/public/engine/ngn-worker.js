/* UCI lines over postMessage. One Go engine per game; the supervisor bounds
 * cancellation even while synchronous Wasm cannot process worker messages. */
const url = new URL(self.rungineEngineURL || self.location.href);
const asset = name => new URL(name, url).href;
if (url.searchParams.has('compute')) {
  importScripts(asset('wasm_exec.js'), asset('ngn-simd.js'));
  (async () => {
    const go = new Go();
    const bytes = await Promise.all(['ngn.wasm', 'ngn-simd.wasm'].map(async name => {
      const response = await fetch(asset(name));
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      return response.arrayBuffer();
    }));
    const instance = await instantiateNGN(go, ...bytes);
    go.run(instance).catch(error => postMessage({ error: String(error) }));
    ngnCooperative(url.searchParams.has('cooperative'));
    postMessage({ ready: true });
  })().catch(error => postMessage({ error: String(error) }));
  onmessage = ({ data }) => {
    try {
      if (data === 'stop') { ngnStop(); return; }
      const error = ngnCommand(data);
      if (error) {
        postMessage(`info string ${error}`);
        if (data.startsWith('go')) postMessage('bestmove 0000');
      }
    } catch (error) { postMessage({ error: String(error) }); }
  };
} else {
  importScripts(asset('chess-rules.js'));
  let child, childBlob, ready = false, searching = false, best = '0000', pending = [], stopTimer;
  let position = 'position startpos';
  function legalFallback(command) {
    const words = command.trim().split(/\s+/);
    const game = words[1] === 'startpos' ? new ChessRules.Chess() : new ChessRules.Chess(words.slice(2, 8).join(' '));
    const at = words.indexOf('moves');
    if (at >= 0) for (const move of words.slice(at + 1)) {
      game.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
    }
    const move = game.moves({ verbose: true })[0];
    return move ? move.from + move.to + (move.promotion || '') : '0000';
  }
  let fallback = legalFallback(position);
  const options = new Map();
  // Opt-in callback yields preserve the hash when cancellation reaches the
  // child. Production terminates immediately after the measured NPS tradeoff.
  const cooperative = url.searchParams.has('cooperative');
  function releaseBlob() { if (childBlob) URL.revokeObjectURL(childBlob); childBlob = undefined; }
  function stop(report = true) {
    const active = searching;
    searching = false;
    clearTimeout(stopTimer);
    if (active) {
      child?.terminate(); releaseBlob(); child = undefined; ready = false; pending = [];
      if (report) postMessage(`bestmove ${best}`);
    }
  }
  function prepare() {
    if (child) return;
    const computeURL = asset(`ngn-worker.js?compute${cooperative ? '&cooperative' : ''}`);
    let source = computeURL;
    if (self.rungineEngineURL) {
      source = childBlob = URL.createObjectURL(new Blob([
        `self.rungineEngineURL = ${JSON.stringify(computeURL)}; importScripts(${JSON.stringify(asset('ngn-worker.js'))});`,
      ], { type: 'text/javascript' }));
    }
    const current = child = new Worker(source);
    current.onmessage = ({ data }) => {
      if (child !== current) return;
      releaseBlob();
      if (data.ready) {
        ready = true;
        for (const command of options.values()) current.postMessage(command);
        for (const command of pending) current.postMessage(command);
        pending = [];
      } else if (data.error) {
        postMessage(`info string Engine failed: ${data.error}`);
        stop(); current.terminate(); child = undefined; ready = false; pending = [];
      } else if (typeof data === 'string') {
        const pv = data.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);
        if (pv && (!data.includes('multipv ') || data.includes('multipv 1 '))) best = pv[1];
        if (data.startsWith('bestmove ')) { searching = false; best = data.split(' ')[1]; clearTimeout(stopTimer); }
        postMessage(data);
      }
    };
    current.onerror = () => {
      if (child !== current) return;
      postMessage('info string Engine failed to load'); stop(); releaseBlob();
      current.terminate(); child = undefined; ready = false; pending = [];
    };
  }
  function send(command) {
    prepare();
    if (ready) child.postMessage(command); else pending.push(command);
  }
  onmessage = ({ data }) => {
    if (typeof data !== 'string') return;
    const words = data.trim().split(/\s+/);
    switch (words[0]) {
      case 'position':
        stop(false);
        try {
          const next = legalFallback(data);
          position = data; fallback = next;
        } catch (error) { postMessage(`info string Invalid position: ${error}`); }
        break;
      case 'go':
        // Never reuse a PV from another position or return a null move merely
        // because the child has not completed its first iteration yet.
        stop(false); best = fallback; searching = true;
        send(position); send(data); break;
      case 'stop':
        if (cooperative && ready && searching) {
          child.postMessage('stop'); stopTimer = setTimeout(() => stop(), 50);
        } else stop();
        break;
      case 'isready':
        // UCI readiness during a search must not wait for bestmove. Idle
        // readiness remains a fence after queued option changes.
        if (searching && ready) postMessage('readyok');
        else if (searching) pending.unshift(data);
        else send(data);
        break;
      case 'setoption': {
        stop(false);
        const at = words.indexOf('value');
        const key = words.slice(2, at < 0 ? undefined : at).join(' ').toLowerCase();
        // Initialize before storing: startup replays prior options exactly once.
        send(data); options.set(key, data); break;
      }
      case 'ucinewgame':
        stop(false); position = 'position startpos'; fallback = legalFallback(position); send(data); break;
      case 'quit': stop(false); child?.terminate(); releaseBlob(); close(); break;
      default: send(data);
    }
  };
}
