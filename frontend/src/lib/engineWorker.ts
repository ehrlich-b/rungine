/** An opaque sandbox may run a blob worker but cannot construct a URL worker. */
export function engineWorker(): Worker {
  const url = new URL(`${import.meta.env.BASE_URL}engine/ngn-worker.js`, window.location.href).href;
  try { return new Worker(url); }
  catch (error) {
    if (!(error instanceof DOMException) || error.name !== 'SecurityError') throw error;
    const blob = URL.createObjectURL(new Blob([
      `self.rungineEngineURL = ${JSON.stringify(url)}; importScripts(${JSON.stringify(url)});`,
    ], { type: 'text/javascript' }));
    try {
      const worker = new Worker(blob);
      worker.addEventListener('message', () => URL.revokeObjectURL(blob), { once: true });
      worker.addEventListener('error', () => URL.revokeObjectURL(blob), { once: true });
      const terminate = worker.terminate.bind(worker);
      worker.terminate = () => { URL.revokeObjectURL(blob); terminate(); };
      return worker;
    } catch (e) { URL.revokeObjectURL(blob); throw e; }
  }
}
