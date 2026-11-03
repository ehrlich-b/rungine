import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const root = process.cwd();
const output = resolve(process.env.VIEWER_EVIDENCE ?? '../evidence/browser');
await mkdir(output, { recursive: true });
const ngn = process.argv.includes('--ngn');
const requested = ['web/examples/ngn/ngn-vs-black-marlin.pgn', 'web/examples/ngn/ngn-vs-berserk.pgn'];
const fixtures = ngn ? requested : ['web/examples/demo/game.pgn', 'web/viewer/tests/fixtures/special.pgn', 'web/viewer/tests/fixtures/promotion.pgn', 'web/viewer/tests/fixtures/white-promotion.pgn'];
// Missing scores must fail the NGN acceptance, never silently fall back to demos.
const games = fixtures.map(path => ({ path, oracle: JSON.parse(execFileSync('go', ['run', './web/viewer/tests/oracle', path], { encoding: 'utf8', env: { ...process.env, GOFLAGS: '-p=2' } })) }));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.pgn': 'text/plain', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const full = resolve(root, '.' + path);
    if (!full.startsWith(root + sep)) throw new Error('outside root');
    const data = await readFile(full);
    res.writeHead(200, { 'Content-Type': mime[extname(full)] ?? 'application/octet-stream' }); res.end(data);
  } catch { res.writeHead(404); res.end('Missing'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
const report = { authenticNGNReplay: ngn, bundleBytes: (await readFile('web/viewer/rungine-viewer.js')).length, games: [], screenshots: [], errors: [], externalRequests: [], dialogs: [] };
assert(report.bundleBytes < 200000);
try {
  // The shared cache's installed Chromium is used explicitly; no browser download.
  browser = await chromium.launch({ headless: true, executablePath: '/work/cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  page.on('pageerror', e => report.errors.push(String(e)));
  page.on('dialog', d => { report.dialogs.push(d.type()); d.dismiss(); });
  page.on('request', r => { if (!r.url().startsWith(origin)) report.externalRequests.push(r.url()); });
  await page.goto(origin + (ngn ? '/web/examples/ngn/' : '/web/examples/demo/'));
  const viewer = page.locator('rungine-viewer').first();
  await viewer.locator('[data-fen]').waitFor();
  await viewer.locator('.square').first().waitFor();
  // Go retains a FEN target after all double pushes; chess.js canonicalizes it.
  // Ignore that field only for position comparison; compare both final FENs
  // verbatim as well when the final move is not a double pawn push.
  const normalized = fen => { const fields = fen.split(' '); fields[3] = '-'; return fields.join(' '); };
  for (const [index, { path, oracle }] of games.entries()) {
    // Authentic replay exercises each example's own URL wiring.
    const viewer = page.locator('rungine-viewer').nth(ngn ? index : 0);
    if (ngn) {
      await viewer.locator('.square').first().waitFor();
      assert.equal(await viewer.getAttribute('src'), path.split('/').at(-1));
    } else {
      await viewer.evaluate((el, src) => { el.removeAttribute('src'); el.pgn = ''; el.setAttribute('src', '/' + src); }, path);
      await viewer.locator('.square').first().waitFor();
    }
    const state = viewer.locator('[data-fen]');
    for (let ply = 0; ply < oracle.positions.length; ply++) {
      await viewer.locator(`[data-ply="${ply}"]`).waitFor();
      assert.equal(normalized(await state.getAttribute('data-fen')), normalized(oracle.positions[ply]), `${path} ply ${ply}`);
      // Cross-check all 64 actual squares and pieces, not just exposed metadata.
      const pieces = await viewer.locator('.square').evaluateAll(squares => squares.map(square => square.querySelector('.piece')?.getAttribute('aria-label') ?? null));
      const board = oracle.positions[ply].split(' ')[0].replaceAll('/', '');
      const expected = [...board].flatMap(c => /[1-8]/.test(c) ? Array(Number(c)).fill(null) : [c]);
      assert.deepEqual(pieces, expected, `${path} rendered board ply ${ply}`);
      if (ply + 1 < oracle.positions.length) await viewer.getByRole('button', { name: 'Next move', exact: true }).click();
    }
    const final = await state.getAttribute('data-fen');
    assert.equal(final, oracle.positions.at(-1), `exact final FEN ${path}`);
    assert.equal(await viewer.getByRole('button', { name: 'Next move', exact: true }).isDisabled(), true);
    await viewer.getByRole('button', { name: 'First move', exact: true }).click();
    assert.equal(await state.getAttribute('data-ply'), '0');
    await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
    await viewer.getByRole('button', { name: 'Previous move', exact: true }).click();
    assert.equal(await state.getAttribute('data-ply'), String(oracle.positions.length - 2));
    report.games.push({ path, plies: oracle.positions.length - 1, finalFEN: final, oracleFinalFEN: oracle.positions.at(-1), renderedSquaresChecked: oracle.positions.length * 64 });
  }
  if (!ngn) {
    // Inline PGN, mainline vs variation, malformed PGN, XSS, property updates.
    await viewer.evaluate(el => { el.removeAttribute('src'); el.pgn = '[White "<img src=x onerror=alert(1)>"]\n[Result "1-0"]\n\n1. e4 {[%eval -0.45]} (1. d4 d5) e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# {[%eval #0]} 1-0'; });
    await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
    assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '7');
    assert.equal(await viewer.locator('img').count(), 0);
    assert.equal(await viewer.locator('.result').textContent(), '1-0');
    await viewer.getByRole('button', { name: 'Play', exact: true }).click();
    await viewer.getByRole('button', { name: 'Pause', exact: true }).waitFor();
    await page.waitForFunction(() => document.querySelector('rungine-viewer').shadowRoot.querySelector('[data-ply]').dataset.ply === '7' && document.querySelector('rungine-viewer').shadowRoot.querySelector('button.play').getAttribute('aria-label') === 'Play');
    await viewer.getByRole('button', { name: 'First move', exact: true }).click();
    await viewer.getByRole('button', { name: 'Next move', exact: true }).click();
    assert.equal(await viewer.locator('.evalbar').getAttribute('title'), '-0.5');
    await viewer.getByRole('button', { name: 'Play', exact: true }).press('End');
    assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '7');
    await viewer.getByRole('button', { name: 'Play', exact: true }).press('Home');
    await viewer.getByRole('button', { name: 'Play', exact: true }).click();
    await page.waitForFunction(() => Number(document.querySelector('rungine-viewer').shadowRoot.querySelector('[data-ply]').dataset.ply) >= 1);
    await viewer.getByRole('button', { name: 'Pause', exact: true }).click();
    const paused = await viewer.locator('[data-ply]').getAttribute('data-ply');
    await page.waitForTimeout(850);
    assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), paused);
    // Isolated instances and host CSS: the second game is still at its start.
    assert.equal(await page.locator('rungine-viewer').nth(1).locator('[data-ply]').getAttribute('data-ply'), '0');
    await viewer.evaluate(el => { el.pgn = '1. e9 *'; });
    await viewer.getByRole('alert').waitFor();
    await viewer.evaluate(el => el.setAttribute('src', '/missing-game.pgn'));
    await viewer.getByRole('alert').filter({ hasText: 'Unable to load' }).waitFor();
    await viewer.evaluate(el => { el.removeAttribute('src'); el.pgn = ''; });
    await viewer.getByRole('status').filter({ hasText: 'No game' }).waitFor();
    // Template inline input and attribute update.
    await page.evaluate(() => { const el = document.createElement('rungine-viewer'); el.id = 'template-test'; el.innerHTML = '<template>1. d4 d5 *</template>'; document.body.append(el); });
    const extra = page.locator('#template-test');
    await extra.locator('.square').first().waitFor();
    await extra.getByRole('button', { name: 'Last move', exact: true }).click();
    assert.equal(await extra.locator('[data-ply]').getAttribute('data-ply'), '2');
    await extra.evaluate(el => el.setAttribute('pgn', '1. c4 *'));
    await extra.getByRole('button', { name: 'Last move', exact: true }).click();
    assert.equal(await extra.locator('[data-ply]').getAttribute('data-ply'), '1');
    await extra.evaluate(el => el.remove());
    // Zero, one and overflowing move list, with long participant names.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin + '/web/examples/demo/');
    for (const [label, pgn] of [['zero', '[White "White participant with a very long engine build name"]\n[Black "Black participant with a very long engine build name"]\n\n*'], ['one', '1. e4 *'], ['many', await readFile('web/examples/demo/game.pgn', 'utf8')]]) {
      await viewer.evaluate((el, pgn) => { el.removeAttribute('src'); el.pgn = pgn; }, pgn);
      await page.waitForTimeout(100);
      await page.screenshot({ path: resolve(output, `states-390-${label}.png`), fullPage: false });
    }
  }
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      for (const example of (ngn ? ['ngn'] : ['demo', 'ngn'])) {
        await page.goto(`${origin}/web/examples/${example}/`);
        if (example === 'demo' || ngn) {
          for (const el of await page.locator('rungine-viewer').all()) await el.locator('.square').first().waitFor();
        }
        else await page.getByText('No game loaded.').first().waitFor();
        await page.waitForTimeout(100);
        await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth, null, { timeout: 5000 }).catch(async error => { console.log(await page.locator('rungine-viewer').first().evaluate(el => ({ host: el.getBoundingClientRect().toJSON(), viewer: el.shadowRoot.querySelector('.viewer').getBoundingClientRect().toJSON(), board: el.shadowRoot.querySelector('.board')?.getBoundingClientRect().toJSON(), nav: el.shadowRoot.querySelector('nav')?.getBoundingClientRect().toJSON(), body: document.body.scrollWidth }))); throw error; });
        const colors = await page.locator('rungine-viewer').first().locator('.viewer').evaluate(el => getComputedStyle(el).backgroundColor);
        assert.equal(colors, scheme === 'dark' ? 'rgb(24, 37, 33)' : 'rgb(255, 253, 248)');
        const name = `${example}-${width}-${scheme}.png`;
        await page.screenshot({ path: resolve(output, name), fullPage: false });
        report.screenshots.push(name);
      }
    }
  }
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.externalRequests, []);
  assert.deepEqual(report.dialogs, []);
  report.chromium = browser.version();
  console.log(JSON.stringify(report, null, 2));
  await writeFile(resolve(output, ngn ? 'ngn-replay.json' : 'browser.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  if (browser) await browser.close();
  await new Promise(r => server.close(r));
}
