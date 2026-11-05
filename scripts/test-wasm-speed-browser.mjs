#!/usr/bin/env node
// Small production-worker loading check against the built static assets.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from '../frontend/node_modules/playwright/index.mjs';
const root = resolve(import.meta.dirname, '../frontend/dist/build');
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
    if (!path.startsWith(root + '/')) { res.writeHead(403).end(); return; }
    res.setHeader('Content-Type', ({ '.js': 'text/javascript', '.wasm': 'application/wasm', '.html': 'text/html' })[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  const lines = await page.evaluate(() => new Promise((resolve, reject) => {
    const worker = new Worker('/engine/ngn-worker.js'), lines = [];
    const timer = setTimeout(() => { worker.terminate(); reject(new Error('worker timeout: ' + lines.join('\n'))); }, 30000);
    worker.onerror = e => { clearTimeout(timer); worker.terminate(); reject(new Error(e.message)); };
    worker.onmessage = ({ data }) => {
      lines.push(data);
      if (data === 'readyok') { worker.postMessage('position startpos'); worker.postMessage('go depth 4'); }
      if (typeof data === 'string' && data.startsWith('bestmove ')) {
        clearTimeout(timer); worker.terminate(); resolve(lines);
      }
    };
    worker.postMessage('uci'); worker.postMessage('isready');
  }));
  assert(lines.some(l => /^info depth 4 .*nodes [1-9]/.test(l)), lines.join('\n'));
  assert(lines.some(l => /^bestmove [a-h][1-8][a-h][1-8]/.test(l)));
  const result = { passed: true, headless: true, staticAssets: true, lines };
  await writeFile(resolve(process.env.NGN_EVIDENCE || '../evidence', 'browser-smoke.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
} finally { await browser?.close(); await new Promise(resolve => server.close(resolve)); }
