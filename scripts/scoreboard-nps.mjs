import assert from 'node:assert/strict';
import { engine, summary } from './ngn-runner.mjs';

const adapter = engine({
  wasm: 'frontend/public/engine/ngn.wasm',
  simd: 'frontend/public/engine/ngn-simd.wasm',
});
try {
  await adapter.run(['uci'], 'uciok');
  await adapter.run(['setoption name OwnBook value false', 'isready'], 'readyok');
  const result = summary(await adapter.run(['position startpos', 'go depth 5']));
  assert(result.depth === 5 && result.nps > 0, result.info);
  console.log(result.nps);
} finally {
  await adapter.close();
}
