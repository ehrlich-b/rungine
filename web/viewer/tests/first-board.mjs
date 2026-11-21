import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { parseArgs } from 'node:util';

const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const engines = require('@playwright/test');
const { values } = parseArgs({ options: { browser: { type: 'string' }, samples: { type: 'string', default: '5' } } });
const browsers = values.browser ? [values.browser] : ['chromium', 'firefox', 'webkit'];
const samples = Number(values.samples);
assert(browsers.every(name => ['chromium', 'firefox', 'webkit'].includes(name)), 'Unknown browser');
assert(Number.isSafeInteger(samples) && samples > 0, '--samples must be a positive integer');
const cache = process.env.PLAYWRIGHT_BROWSERS_PATH;
assert(cache && cache !== '0', 'Set PLAYWRIGHT_BROWSERS_PATH to an existing browser cache; no downloads are performed');
const root = process.cwd();
const output = process.env.FIRST_BOARD_EVIDENCE ?? '../evidence/cross-browser.json';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.pgn': 'text/plain' };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const full = resolve(root, '.' + path);
    assert(full.startsWith(root + sep));
    const body = await readFile(full);
    res.writeHead(200, { 'Content-Type': mime[extname(full)] ?? 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Missing'); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const report = {
  viewport: { width: 390, height: 844 },
  fixture: 'web/examples/ngn/index.html',
  method: 'Navigation start to a complete first board (64 squares, 32 pieces, positive bounds), followed by two animation frames; fresh browser contexts, local HTTP, browser process reused, no warmup or discarded samples.',
  scope: 'Local samples per cached engine; no broad browser performance or strength claim.',
  cache: resolve(cache), browsers: {},
};
let failed = false;
let browserTmp;
const previousTmpdir = process.env.TMPDIR;
try {
  // A relative path can keep Chromium's Unix socket within its length limit.
  const tempRoot = tmpdir();
  const relativeTempRoot = relative(root, tempRoot) || '.';
  browserTmp = await mkdtemp(join(relativeTempRoot.length < tempRoot.length ? relativeTempRoot : tempRoot, 'fb-'));
  process.env.TMPDIR = browserTmp;
  for (const name of browsers) {
    const executable = engines[name].executablePath();
    const result = report.browsers[name] = { executable, samplesMs: [] };
    if (!executable.startsWith(resolve(cache) + sep)) {
      result.status = 'unsupported'; result.error = 'Executable is outside the requested cache'; failed = true; continue;
    }
    try { await access(executable); }
    catch (error) { result.status = 'missing'; result.error = String(error); failed = true; continue; }
    let browser;
    try {
      browser = await engines[name].launch({ headless: true, executablePath: executable });
      result.version = browser.version();
      for (let sample = 0; sample < samples; sample++) {
        const context = await browser.newContext({ viewport: report.viewport });
        try {
          const page = await context.newPage();
          const errors = [], external = [];
          page.on('pageerror', error => errors.push(String(error)));
          page.on('request', request => { if (!request.url().startsWith(origin)) external.push(request.url()); });
          await page.addInitScript(() => {
            const check = () => {
              const board = document.querySelector('rungine-viewer')?.shadowRoot?.querySelector('.board');
              if (board?.querySelectorAll('.square').length === 64 && board.querySelectorAll('.piece').length === 32 && board.getBoundingClientRect().width > 0) {
                requestAnimationFrame(() => requestAnimationFrame(() => { window.__firstBoardMs = performance.now(); }));
              } else requestAnimationFrame(check);
            };
            requestAnimationFrame(check);
          });
          await page.goto(origin + '/web/examples/ngn/');
          await page.waitForFunction(() => Number.isFinite(window.__firstBoardMs), null, { timeout: 15000 });
          const ms = await page.evaluate(() => window.__firstBoardMs);
          assert(ms > 0);
          assert.deepEqual(errors, []); assert.deepEqual(external, []);
          result.samplesMs.push(ms);
        } finally { await context.close(); }
      }
      const sorted = [...result.samplesMs].sort((a, b) => a - b);
      const middle = Math.floor(samples / 2);
      result.medianMs = samples % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
      result.status = 'passed';
    } catch (error) {
      result.error = String(error);
      result.status = name === 'webkit' && /error while loading shared libraries|Host system is missing dependencies/.test(result.error) ? 'unavailable-system-libraries' : 'failed';
      failed ||= result.status !== 'unavailable-system-libraries';
    } finally { if (browser) await browser.close(); }
  }
} finally {
  if (previousTmpdir === undefined) delete process.env.TMPDIR;
  else process.env.TMPDIR = previousTmpdir;
  await new Promise(done => server.close(done));
  if (browserTmp) await rm(browserTmp, { recursive: true, force: true });
  if (output !== '-') {
    await mkdir(resolve(output, '..'), { recursive: true });
    await writeFile(output, JSON.stringify(report, null, 2) + '\n');
  }
  console.log(JSON.stringify(report, null, 2));
}
if (failed) process.exitCode = 1;
