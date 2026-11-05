import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';

const positions = [
  { name: 'white back rank mate', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', bestmove: 'd1d8' },
  { name: 'black back rank mate', fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', bestmove: 'd8d1' },
  { name: 'only legal check evasion', fen: '4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1', bestmove: 'e1e2' },
];

for (const position of positions) test(`UCI worker bestmove: ${position.name}`, async ({ page }) => {
  await page.goto('/#/analyze');
  const lines = await page.evaluate(async ({ fen }) => {
    return new Promise<string[]>((resolve, reject) => {
      const worker = new Worker('/engine/ngn-worker.js');
      const lines: string[] = [];
      const timeout = setTimeout(() => { worker.terminate(); reject(new Error(lines.join('\n'))); }, 20000);
      worker.onerror = e => reject(new Error(e.message));
      worker.onmessage = ({ data }) => {
        lines.push(data);
        if (data.startsWith('bestmove ')) { clearTimeout(timeout); worker.postMessage('quit'); resolve(lines); }
      };
      worker.postMessage('uci'); worker.postMessage('isready');
      worker.postMessage(`position fen ${fen}`); worker.postMessage('go depth 4');
    });
  }, position);
  expect(lines).toContain('uciok'); expect(lines).toContain('readyok');
  expect(lines.at(-1)).toBe(`bestmove ${position.bestmove}`);
  expect(lines.some(line => /^info depth \d+ .*score (cp|mate) -?\d+ .* pv /.test(line))).toBeTruthy();
  const game = new Chess(position.fen);
  game.move({ from: position.bestmove.slice(0, 2), to: position.bestmove.slice(2, 4) });
  if (position.name.includes('mate')) expect(game.isCheckmate()).toBeTruthy();
  await test.info().attach('uci-transcript', { body: lines.join('\n'), contentType: 'text/plain' });
});

test('cooperative UCI stop retains the Wasm child and can restart', async ({ page }) => {
  let wasmLoads = 0;
  page.on('request', request => { if (request.url().endsWith('/engine/ngn.wasm')) wasmLoads++; });
  await page.goto('/#/analyze');
  const result = await page.evaluate(async () => {
    const worker = new Worker('/engine/ngn-worker.js?cooperative');
    const wait = (command: string, predicate: (line: string) => boolean) => new Promise<string>(resolve => {
      worker.onmessage = ({ data }) => { if (predicate(data)) resolve(data); };
      worker.postMessage(command);
    });
    worker.postMessage('position startpos');
    await wait('go infinite', line => line.startsWith('info depth 1 '));
    await wait('isready', line => line === 'readyok');
    const at = performance.now();
    const stopped = await wait('stop', line => line.startsWith('bestmove '));
    const elapsed = performance.now() - at;
    worker.postMessage('position fen 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1');
    const restarted = await wait('go depth 3', line => line.startsWith('bestmove '));
    worker.postMessage('quit');
    return { stopped, elapsed, restarted };
  });
  expect(result.elapsed).toBeLessThan(100);
  expect(result.stopped).toMatch(/^bestmove [a-h][1-8][a-h][1-8]/);
  expect(result.restarted).toBe('bestmove d1d8');
  expect(wasmLoads).toBe(1); // Cooperative stop retained the initialized child.
  await test.info().attach('stop-timing', { body: JSON.stringify(result), contentType: 'application/json' });
});

test('UCI options and ranked MultiPV lines use real Wasm', async ({ page }) => {
  await page.goto('/#/analyze');
  const result = await page.evaluate(async () => {
    const worker = new Worker('/engine/ngn-worker.js');
    const lines: string[] = [];
    return new Promise<string[]>((resolve, reject) => {
      const timer = setTimeout(() => { worker.terminate(); reject(new Error(lines.join('\n'))); }, 20000);
      worker.onmessage = ({ data }) => {
        lines.push(data);
        if (data === 'uciok') {
          worker.postMessage('setoption name Hash value 8');
          worker.postMessage('setoption name MultiPV value 3');
          worker.postMessage('ucinewgame');
          worker.postMessage('position startpos');
          worker.postMessage('go depth 3');
        }
        if (data.startsWith('bestmove ')) {
          clearTimeout(timer); worker.terminate(); resolve(lines);
        }
      };
      worker.postMessage('uci');
    });
  });
  for (const name of ['Hash', 'Threads', 'Move Overhead', 'OwnBook', 'EvalFile', 'UseNNUE', 'MultiPV']) {
    expect(result.some(line => line.startsWith(`option name ${name} type `))).toBeTruthy();
  }
  const rows = result.filter(line => line.startsWith('info depth 3 '));
  expect(rows.map(line => Number(line.match(/multipv (\d+)/)![1]))).toEqual([1, 2, 3]);
  expect(new Set(rows.map(line => line.split(' pv ')[1].split(' ')[0])).size).toBe(3);
  const scores = rows.map(line => Number(line.match(/score cp (-?\d+)/)![1]));
  expect(scores[0]).toBeGreaterThanOrEqual(scores[1]);
  expect(scores[1]).toBeGreaterThanOrEqual(scores[2]);
});

test('completed searches reuse Wasm until an active search is cancelled', async ({ page, context }) => {
  const loads: string[] = [];
  context.on('request', request => {
    if (new URL(request.url()).pathname.endsWith('/ngn.wasm')) loads.push(request.url());
  });
  await page.goto('/#/analyze');
  const result = await page.evaluate(async positions => {
    const worker = new Worker('/engine/ngn-worker.js');
    const wait = (command: string, prefix: string) => new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timed out: ${command}`)), 15000);
      worker.onmessage = ({ data }) => {
        if (data.startsWith(prefix)) { clearTimeout(timer); resolve(data); }
      };
      worker.postMessage(command);
    });
    try {
      const moves = [];
      for (const position of positions) {
        worker.postMessage(`position fen ${position.fen}`);
        moves.push(await wait('go depth 3', 'bestmove '));
      }
      worker.postMessage('position startpos');
      await wait('go infinite', 'info depth 1 ');
      await wait('stop', 'bestmove ');
      worker.postMessage(`position fen ${positions[0].fen}`);
      const restarted = await wait('go depth 3', 'bestmove ');
      return { moves, restarted };
    } finally { worker.postMessage('quit'); }
  }, positions);
  expect(result.moves).toEqual(positions.map(p => `bestmove ${p.bestmove}`));
  expect(result.restarted).toBe(`bestmove ${positions[0].bestmove}`);
  // One initial load for all completed searches, then one after cancellation.
  expect(loads).toHaveLength(2);
  await test.info().attach('worker-reuse', { body: JSON.stringify({ ...result, loads }), contentType: 'application/json' });
});

test('stop during loading cancels the pending search', async ({ page }) => {
  await page.route('**/engine/ngn.wasm', route => route.abort());
  await page.goto('/#/analyze');
  const lines = await page.evaluate(() => new Promise<string[]>(resolve => {
    const worker = new Worker('/engine/ngn-worker.js'), lines: string[] = [];
    worker.onmessage = ({ data }) => { lines.push(data); if (data.startsWith('bestmove ')) { worker.postMessage('quit'); resolve(lines); } };
    worker.postMessage('position fen 4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1');
    worker.postMessage('go infinite'); worker.postMessage('stop');
  }));
  expect(lines).toContain('bestmove e1e2');
});

test('immediate stop after a completed search keeps a legal current-position move', async ({ page }) => {
  await page.goto('/#/analyze');
  const results = await page.evaluate(async () => {
    const worker = new Worker('/engine/ngn-worker.js');
    const run = (commands: string[], until = 'bestmove ') => new Promise<{ lines: string[], elapsed: number }>((resolve, reject) => {
      const lines: string[] = [], at = performance.now();
      const timer = setTimeout(() => reject(new Error(lines.join('\n'))), 20000);
      worker.onmessage = ({ data }) => {
        lines.push(data);
        if (data.startsWith(until)) { clearTimeout(timer); resolve({ lines, elapsed: performance.now() - at }); }
      };
      for (const command of commands) worker.postMessage(command);
    });
    try {
      await run(['uci', 'isready'], 'readyok');
      await run(['position startpos', 'go depth 2']);
      const results = [];
      for (let i = 0; i < 3; i++) {
        const position = 'position fen 4k3/8/8/8/8/8/4q3/3RK3 w - - 0 1';
        results.push(await run([position, 'go infinite', 'stop']));
        results.push(await run(['go depth 2']));
        results.push(await run(['go infinite', 'stop']));
      }
      return results;
    } finally { worker.terminate(); }
  });
  for (let i = 0; i < results.length; i++) {
    expect(results[i].lines.at(-1)).toBe('bestmove e1e2');
    if (i % 3 !== 1) expect(results[i].elapsed).toBeLessThan(100);
  }
  await test.info().attach('immediate-stop', { body: JSON.stringify(results), contentType: 'application/json' });
});
