// UCI transport shared by the native and Wasm measurement tools.
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { resolve } from 'node:path';
import '../frontend/public/engine/ngn-simd.js';

export async function wasmWorker(wasm, simd) {
  globalThis.crypto ??= webcrypto;
  const goroot = execFileSync('go', ['env', 'GOROOT'], { encoding: 'utf8' }).trim();
  createRequire(import.meta.url)(resolve(goroot, 'lib/wasm/wasm_exec.js'));
  globalThis.postMessage = line => process.stdout.write(line + '\n');
  const go = new Go();
  const instance = simd ? await instantiateNGN(go, readFileSync(wasm), readFileSync(simd)) :
    (await WebAssembly.instantiate(readFileSync(wasm), go.importObject)).instance;
  go.run(instance).catch(error => { console.error(error); process.exit(1); });
  const reader = createInterface({ input: process.stdin });
  reader.on('line', command => {
    if (command === 'quit') process.exit(0);
    const error = ngnCommand(command);
    if (error) { console.error(error); process.exit(1); }
  });
}

export function engine({ wasm, native, simd, cpuProfile }) {
  const args = [...(cpuProfile ? ['--cpu-prof', `--cpu-prof-dir=${cpuProfile}`, '--cpu-prof-name=ngn.cpuprofile'] : []),
    import.meta.filename, '--worker', resolve(wasm || '.'), ...(simd ? [resolve(simd)] : [])];
  const child = spawn(native ? resolve(native) : process.execPath, native ? [] : args,
    { stdio: ['pipe', 'pipe', 'inherit'] });
  const reader = createInterface({ input: child.stdout });
  let pending;
  reader.on('line', line => {
    if (!pending) return;
    pending.lines.push(line);
    if (line.startsWith(pending.until)) {
      const p = pending; pending = undefined; clearTimeout(p.timer);
      p.resolve({ lines: p.lines, elapsedMs: performance.now() - p.start });
    }
  });
  child.on('exit', code => {
    if (pending) { clearTimeout(pending.timer); pending.reject(new Error(`engine exited ${code}`)); pending = undefined; }
  });
  child.on('error', error => pending?.reject(error));
  return {
    run(commands, until = 'bestmove ') {
      if (pending) throw new Error('overlapping UCI requests');
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { child.kill(); reject(new Error(`UCI timeout: ${commands}`)); }, 300000);
        pending = { lines: [], until, start: performance.now(), resolve, reject, timer };
        child.stdin.write(commands.join('\n') + '\n');
      });
    },
    async close() {
      if (child.exitCode !== null) return;
      const done = new Promise(resolve => child.once('exit', resolve));
      child.stdin.end('quit\n'); await done; reader.close();
    },
  };
}

export function summary({ lines, elapsedMs }) {
  const info = lines.findLast(line => /^info depth /.test(line)) || '';
  const number = key => Number(info.match(new RegExp(`\\b${key} (\\d+)`))?.[1] || 0);
  const bestmove = lines.findLast(line => line.startsWith('bestmove '))?.split(' ')[1];
  if (!bestmove || !number('nodes')) throw new Error(`missing search result: ${lines.join('\n')}`);
  // The adapter reports completed-depth nodes, not necessarily the entire timed
  // search. Use its matching UCI time for NPS; retain wall time independently.
  return { bestmove, score: info.match(/score ((?:cp|mate) -?\d+)/)?.[1], depth: number('depth'),
    nodes: number('nodes'), timeMs: number('time'), nps: number('nps'), elapsedMs, info };
}

if (process.argv[2] === '--worker') await wasmWorker(process.argv[3], process.argv[4]);
