import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const browsers = require('@playwright/test');
const browserName = process.argv.find(arg => arg.startsWith('--browser='))?.slice('--browser='.length) ?? 'chromium';
assert(['chromium', 'firefox', 'webkit'].includes(browserName), `Unknown browser: ${browserName}`);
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
let browserTmp;
const report = { authenticNGNReplay: ngn, bundleBytes: (await readFile('web/viewer/rungine-viewer.js')).length, games: [], hostIsolation: null, mateEvaluations: [], scrolling: [], screenshots: [], errors: [], externalRequests: [], dialogs: [] };
assert(report.bundleBytes < 200000);
try {
  // Keep Chromium's Unix socket below its path limit even with a long TMPDIR.
  browserTmp = await mkdtemp('/work/cache/rungine-browser-');
  process.env.TMPDIR = browserTmp;
  // Playwright resolves the selected engine from PLAYWRIGHT_BROWSERS_PATH.
  browser = await browsers[browserName].launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  page.on('pageerror', e => report.errors.push(String(e)));
  page.on('dialog', d => { report.dialogs.push(d.type()); d.dismiss(); });
  page.on('request', r => { if (!r.url().startsWith(origin)) report.externalRequests.push(r.url()); });
  // A classic script must preserve the embedding page's globals, including $.
  await page.goto(origin + '/web/examples/style.css');
  await page.evaluate(() => {
    window.$ = value => `host:${value}`;
    window.RungineViewer = { owner: 'host' };
    window.__hostSnapshot = { dollar: window.$, viewer: window.RungineViewer };
    window.__hostSnapshot.keys = Object.getOwnPropertyNames(window);
  });
  await page.addScriptTag({ url: origin + '/web/viewer/rungine-viewer.js' });
  report.hostIsolation = await page.evaluate(() => ({
    addedGlobals: Object.getOwnPropertyNames(window).filter(key => !window.__hostSnapshot.keys.includes(key)),
    dollarPreserved: window.$ === window.__hostSnapshot.dollar,
    viewerPreserved: window.RungineViewer === window.__hostSnapshot.viewer,
  }));
  assert.deepEqual(report.hostIsolation, { addedGlobals: [], dollarPreserved: true, viewerPreserved: true });
  assert.equal(await page.evaluate(() => window.$('ok')), 'host:ok');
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
    assert.equal(await viewer.locator('.evalbar').getAttribute('title'), 'M0');
    assert.equal(await viewer.locator('.evalbar .white').evaluate(el => el.style.flexBasis), '100%');
    assert.equal(await viewer.locator('.evalbar .black').evaluate(el => el.style.flexBasis), '0%');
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
    // Zero-distance mate follows the checkmated side, even with a misleading
    // explicit sign or result header. Nonzero mate and cp signs stay White-POV.
    for (const [moves, result, score, label, white] of [
      ['1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#', '1-0', '#0', 'M0', '100%'],
      ['1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#', '*', '#-0', 'M0', '100%'],
      ['1. f3 e5 2. g4 Qh4#', '0-1', '#0', '-M0', '0%'],
      ['1. f3 e5 2. g4 Qh4#', '*', '#+0', '-M0', '0%'],
      ['1. e4', '*', '#3', 'M3', '100%'],
      ['1. e4', '*', '#-2', '-M2', '0%'],
    ]) {
      const pgn = `[Result "${result}"]\n\n${moves} {[%eval ${score}]} ${result}`;
      await viewer.evaluate((el, pgn) => el.pgn = pgn, pgn);
      await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
      assert.equal(await viewer.locator('.evalbar').getAttribute('title'), label);
      assert.equal(await viewer.locator('.evalbar .white').evaluate(el => el.style.flexBasis), white);
      assert.equal(await viewer.locator('.evalbar .black').evaluate(el => el.style.flexBasis), white === '100%' ? '0%' : '100%');
      report.mateEvaluations.push({ score, result, label, white });
    }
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
    // Exercise the inner scroll viewport with enough moves to overflow at both
    // responsive widths. No authentic game score is substituted by this fixture.
    await page.goto(origin + '/web/examples/demo/');
    const longPGN = await readFile('web/viewer/tests/fixtures/long.pgn', 'utf8');
    await viewer.evaluate((el, pgn) => { el.removeAttribute('src'); el.pgn = pgn; }, longPGN);
    await viewer.locator('.square').first().waitFor();
    const visibleSelection = async () => {
      await page.waitForFunction(() => {
        const moves = document.querySelector('rungine-viewer').shadowRoot.querySelector('.moves');
        const current = moves?.querySelector('.current');
        if (!current) return false;
        const a = current.getBoundingClientRect(), b = moves.getBoundingClientRect();
        return a.top >= b.top && a.bottom <= b.bottom;
      });
    };
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
      await visibleSelection();
      const bounds = await viewer.locator('.moves').evaluate(el => ({ scrollTop: el.scrollTop, height: el.clientHeight, contentHeight: el.scrollHeight, wrapperScrollTop: el.parentElement.scrollTop }));
      assert(bounds.scrollTop > 0 && bounds.contentHeight > bounds.height);
      assert.equal(bounds.wrapperScrollTop, 0);
      assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '160');
      // Frame the move list in the screenshot; the component itself must only
      // scroll its own content, never jump the embedding page during playback.
      await viewer.locator('.moves').scrollIntoViewIfNeeded();
      const selected = await viewer.locator('.current').boundingBox();
      assert(selected.y >= 0 && selected.y + selected.height <= height);
      await page.screenshot({ path: resolve(output, `scroll-${width}.png`), fullPage: false });
      await viewer.getByRole('button', { name: 'Previous move', exact: true }).click();
      await visibleSelection();
      await viewer.getByRole('button', { name: 'First move', exact: true }).click();
      await viewer.getByRole('button', { name: 'Next move', exact: true }).click();
      await visibleSelection();
      assert.equal(await viewer.locator('.moves').evaluate(el => el.scrollTop), 0);
      report.scrolling.push({ width, finalSelectedPly: 160, ...bounds, firstSelectedVisible: true });
      // Zero, one, eight rows, the 210px viewport limit and overflow; use long
      // participant names in every state at both required capture sizes.
      const headers = longPGN.split('\n\n')[0] + '\n\n';
      for (const [label, count] of [['zero', 0], ['one', 1], ['eight', 8], ['limit', 24], ['many', 80]]) {
        const moves = Array.from({ length: count }, (_, i) => `${i + 1}. ${i % 2 ? 'Ng1 Ng8' : 'Nf3 Nf6'}`).join(' ');
        const pgn = headers + (label === 'one' ? '1. e4' : moves) + ' *';
        await viewer.evaluate((el, pgn) => { el.removeAttribute('src'); el.pgn = pgn; }, pgn);
        await viewer.locator('.square').first().waitFor();
        await page.waitForTimeout(100);
        await page.screenshot({ path: resolve(output, `states-${width}-${label}.png`), fullPage: false });
      }
      await viewer.evaluate((el, pgn) => { el.pgn = pgn; }, longPGN);
      await viewer.locator('.square').first().waitFor();
    }
  }
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      for (const example of (ngn ? ['ngn'] : ['demo'])) {
        await page.goto(`${origin}/web/examples/${example}/`);
        for (const el of await page.locator('rungine-viewer').all()) await el.locator('.square').first().waitFor();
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
  if (!ngn) {
    // Compact embeds also work without the home page's optional color tokens.
    await page.goto('about:blank');
    await page.setContent('<style>body{margin:0;background:#101115;color:#000}rungine-viewer{height:100vh}button{color:red;background:red}</style><rungine-viewer compact pgn="1. e4 e5 *"></rungine-viewer>');
    await page.addScriptTag({ content: await readFile('web/viewer/rungine-viewer.js', 'utf8') });
    const compact = page.locator('rungine-viewer');
    await compact.locator('.square').first().waitFor();
    await compact.getByRole('button', { name: 'Next move', exact: true }).click();
    report.compactThemes = [];
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const [width, height] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({ width, height });
        const styles = await compact.evaluate(el => {
          const style = selector => getComputedStyle(el.shadowRoot.querySelector(selector));
          return {
            homePageToken: getComputedStyle(el).getPropertyValue('--page'),
            text: style('.viewer').color, background: style('.viewer').backgroundColor,
            panel: style('.board-area').backgroundColor, muted: style('.timeline').color,
            playText: style('.play').color, playBackground: style('.play').backgroundColor,
            selectedText: style('.current').color, selectedBackground: style('.current').backgroundColor,
            resultText: style('.result').color, resultBackground: style('.result').backgroundColor,
            accent: style('header').borderTopColor, slider: style('input').accentColor,
          };
        });
        const palette = scheme === 'dark'
          ? { text: 'rgb(232, 238, 227)', background: 'rgb(24, 37, 33)', panel: 'rgb(36, 55, 47)', muted: 'rgb(164, 181, 170)', accent: 'rgb(155, 212, 174)' }
          : { text: 'rgb(32, 46, 44)', background: 'rgb(255, 253, 248)', panel: 'rgb(238, 234, 225)', muted: 'rgb(98, 114, 108)', accent: 'rgb(23, 107, 81)' };
        assert.deepEqual(styles, {
          homePageToken: '', ...palette,
          playText: palette.background, playBackground: palette.text,
          selectedText: palette.accent, selectedBackground: palette.panel,
          resultText: palette.background, resultBackground: palette.accent, slider: palette.accent,
        }, `standalone compact ${width} ${scheme}`);
        assert.equal(await compact.locator('[data-ply]').getAttribute('data-ply'), '1');
        report.compactThemes.push({ scheme, width, height, ...styles });
      }
    }
  }
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.externalRequests, []);
  assert.deepEqual(report.dialogs, []);
  report.browser = { name: browserName, version: browser.version() };
  console.log(JSON.stringify(report, null, 2));
  await writeFile(resolve(output, ngn ? 'ngn-replay.json' : 'browser.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  if (browser) await browser.close();
  if (browserTmp) await rm(browserTmp, { recursive: true, force: true });
  await new Promise(r => server.close(r));
}
