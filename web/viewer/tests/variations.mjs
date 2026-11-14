import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const axePath = require.resolve('axe-core/axe.min.js');
const root = process.cwd();
const output = resolve(process.env.VIEWER_EVIDENCE ?? '../evidence/variations/browser');
await mkdir(output, { recursive: true });
const ngn = process.argv.includes('--ngn');
const requested = ['web/examples/ngn/ngn-vs-black-marlin.pgn', 'web/examples/ngn/ngn-vs-berserk.pgn'];
const fixtures = ngn ? requested : ['web/examples/demo/game.pgn', 'web/viewer/tests/fixtures/special.pgn', 'web/viewer/tests/fixtures/promotion.pgn', 'web/viewer/tests/fixtures/white-promotion.pgn', 'web/viewer/tests/fixtures/500.pgn', 'web/viewer/tests/fixtures/queenside.pgn', 'web/viewer/tests/fixtures/annotations.pgn', 'web/viewer/tests/fixtures/compact.pgn', 'web/viewer/tests/fixtures/bracket-comments.pgn'];
// Missing scores must fail the NGN acceptance, never silently fall back to demos.
const games = fixtures.map(path => ({ path, oracle: JSON.parse(execFileSync('go', ['run', './web/viewer/tests/variation-oracle', path], { encoding: 'utf8', env: { ...process.env, GOFLAGS: '-p=2' } })) }));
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
const report = { authenticNGNReplay: ngn, bundleBytes: (await readFile('web/viewer/rungine-viewer.js')).length, games: [], hostIsolation: null, mateEvaluations: [], annotations: [], branches: [], keyboard: [], scrolling: [], screenshots: [], errors: [], externalRequests: [], dialogs: [] };
assert(report.bundleBytes < 200000);
try {
  // Keep Chromium's Unix socket below its path limit even with a long TMPDIR.
  browserTmp = await mkdtemp('/work/cache/rungine-browser-');
  process.env.TMPDIR = browserTmp;
  // The shared cache's installed Chromium is used explicitly; no browser download.
  browser = await chromium.launch({ headless: true });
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
    const state = viewer.locator('.viewer[data-fen]');
    // Compare every reachable node, including alternatives, with the Go oracle.
    const branches = await viewer.locator('[data-path]').evaluateAll(els => els.map(el => ({ path: JSON.parse(el.dataset.path), fen: el.dataset.nodeFen })));
    assert.deepEqual(branches.sort((a, b) => JSON.stringify(a.path).localeCompare(JSON.stringify(b.path))),
      [...oracle.branches].sort((a, b) => JSON.stringify(a.path).localeCompare(JSON.stringify(b.path))), path);
    report.branches.push({ path, checked: branches.length });
    if (path.endsWith('/bracket-comments.pgn')) {
      assert.equal(await viewer.locator('.root-comment').textContent(), 'Opening\n[diagram]\n[Event "literal <b>text</b>"]\nkept');
      assert((await viewer.locator('.moves').textContent()).includes('After e4\n[diagram]\nkept'));
      assert.equal(await viewer.locator('b').count(), 0);
      report.annotations.push({ bracketedCommentLines: true, headerLikeCommentText: true });
    }
    if (path.endsWith('/500.pgn')) {
      const fens = await viewer.locator('.moves button[data-node-fen]').evaluateAll(els => els.map(el => el.dataset.nodeFen));
      assert.equal(fens.length, 500);
      assert.deepEqual(fens, oracle.positions.slice(1));
      await viewer.evaluate(el => el.goto(500));
      assert.equal(await state.getAttribute('data-ply'), '500');
      report.games.push({ path, plies: 500, positionsChecked: 500 });
      continue;
    }
    for (let ply = 0; ply < oracle.positions.length; ply++) {
      await viewer.locator(`[data-ply="${ply}"]`).waitFor();
      assert.equal(await state.getAttribute('data-fen'), oracle.positions[ply], `${path} ply ${ply}`);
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
    await viewer.locator('[data-path]').filter({ hasText: 'd4' }).first().click();
    assert.equal(await viewer.locator('.evalbar').getAttribute('title'), '');
    await viewer.getByRole('button', { name: 'First move', exact: true }).click();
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
  if (!ngn) {
    const fixture = 'web/viewer/tests/fixtures/variations.pgn';
    const oracle = JSON.parse(execFileSync('go', ['run', './web/viewer/tests/variation-oracle', fixture], { encoding: 'utf8', env: { ...process.env, GOFLAGS: '-p=2' } }));
    const pgn = await readFile(fixture, 'utf8');
    await page.goto(origin + '/web/examples/demo/');
    const viewer = page.locator('rungine-viewer').first();
    await viewer.evaluate((el, text) => { el.removeAttribute('src'); el.pgn = text; }, pgn);
    await viewer.locator('[data-path]').first().waitFor();
    assert.equal(await viewer.locator('[data-path]').count(), oracle.branches.length);
    for (const branch of oracle.branches) {
      await viewer.locator('[data-path]').filter({ hasText: branch.path.at(-1) }).evaluateAll((els, path) => { const el = els.find(e => e.dataset.path === JSON.stringify(path)); if (!el) throw Error('missing branch ' + JSON.stringify(path)); el.click(); }, branch.path);
      await page.waitForTimeout(0);
      assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'), branch.fen, JSON.stringify(branch.path));
    }
    report.branches.push({ path: fixture, checked: oracle.branches.length, clickThrough: true });
    assert.equal(await viewer.locator('b').count(), 0);
    assert((await viewer.locator('.moves').textContent()).includes('<b>safe</b>'));
    assert((await viewer.locator('.moves').textContent()).includes('!'));
    await viewer.getByRole('button', { name: 'Play', exact: true }).focus();
    await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight');
    assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '1');
    await page.keyboard.press('ArrowDown');
    assert.equal(await viewer.locator('.current').getAttribute('data-path'), '["d4"]');
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
    assert.equal(await viewer.locator('.current').getAttribute('data-path'), '["e4"]');
    await page.keyboard.press('End'); assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '10');
    await viewer.evaluate(el => el.goto(2)); assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '2');
    await viewer.evaluate(el => el.setAttribute('orientation', 'black'));
    assert.equal(await viewer.locator('.square').first().getAttribute('data-square'), 'h1');
    await viewer.getByRole('button', { name: 'Flip board' }).click();
    assert.equal(await viewer.locator('.square').first().getAttribute('data-square'), 'a8');
    report.keyboard.push('Home', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'End');
    // Native activation and navigation keys can both disable the focused control.
    // Continue with the opposite arrow without clicking or refocusing anything.
    for (const [button, start, navigationKey, boundary, resume, expected] of [
      ['Previous move', 1, 'ArrowLeft', 0, 'ArrowRight', 1],
      ['First move', 1, 'Home', 0, 'ArrowRight', 1],
      ['Next move', 9, 'ArrowRight', 10, 'ArrowLeft', 9],
      ['Last move', 9, 'End', 10, 'ArrowLeft', 9],
    ]) {
      for (const key of [navigationKey, 'Enter', 'Space']) {
        await viewer.evaluate((el, ply) => el.goto(ply), start);
        const control = viewer.getByRole('button', { name: button, exact: true });
        await control.focus();
        await page.keyboard.press(key);
        assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), String(boundary));
        assert(await control.isDisabled(), `${button}:${key} did not reach its boundary`);
        assert(await viewer.evaluate(el => el.shadowRoot.activeElement === el.shadowRoot.querySelector('.viewer')), `${button}:${key} lost focus`);
        await page.keyboard.press(resume);
        assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), String(expected), `${button}:${key} could not resume`);
        report.keyboard.push(`${button}:${key}:${resume}`);
      }
    }
    // Autoplay must preserve keyboard access when its timer disables a control.
    // Start playback and reach that control using only native keyboard actions.
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const activation of ['Enter', 'Space']) {
        for (const button of ['Next move', 'Last move', 'Pause', 'Outside']) {
          await viewer.evaluate(el => el.pgn = '1.e4 e5 *');
          await viewer.locator('[data-ply="0"]').waitFor();
          await viewer.getByRole('button', { name: 'Play', exact: true }).focus();
          await page.keyboard.press(activation);
          if (button === 'Outside') {
            await page.evaluate(() => {
              const outside = document.createElement('button');
              outside.id = 'autoplay-outside'; outside.textContent = 'Outside';
              document.querySelector('rungine-viewer').after(outside);
            });
          }
          const tabs = { 'Next move': 1, 'Last move': 2, Pause: 0, Outside: 6 + await viewer.locator('input[type="range"]').count() }[button];
          for (let i = 0; i < tabs; i++) await page.keyboard.press('Tab');
          const focused = button === 'Outside' ? page.locator('#autoplay-outside') : viewer.getByRole('button', { name: button, exact: true });
          assert(await focused.evaluate(el => el.getRootNode().activeElement === el), `${button} not focused before autoplay`);
          await viewer.locator('[data-ply="1"]').waitFor();
          assert(await focused.evaluate(el => el.getRootNode().activeElement === el), `${button} lost focus before the boundary`);
          await viewer.locator('[data-ply="2"]').waitFor();
          if (button === 'Next move' || button === 'Last move') {
            assert(await focused.isDisabled());
            assert(await viewer.evaluate(el => el.shadowRoot.activeElement === el.shadowRoot.querySelector('.viewer')), `${width}:${activation}:${button} lost focus at autoplay boundary`);
            await page.keyboard.press('ArrowLeft');
            assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '1');
            await page.keyboard.press('ArrowRight');
            assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'), '2');
          } else {
            assert(await focused.evaluate(el => el.getRootNode().activeElement === el), `${button} focus was stolen by autoplay`);
            await viewer.getByRole('button', { name: 'Play', exact: true }).waitFor();
          }
          if (button === 'Outside') await focused.evaluate(el => el.remove());
          report.keyboard.push(`Autoplay:${width}:${activation}:${button}`);
        }
      }
    }
    // Regressions: attached NAGs, positional glyphs and root comments stay text.
    const annotated = await readFile('web/viewer/tests/fixtures/annotations.pgn', 'utf8');
    await viewer.evaluate((el, pgn) => el.pgn = pgn, annotated);
    await viewer.locator('.root-comment').waitFor();
    assert.equal(await viewer.locator('.root-comment').textContent(), 'Opening <img src=x onerror=alert(1)> & <b>safe</b> text');
    assert.equal(await viewer.locator('img,b').count(), 0);
    const annotations = await viewer.locator('.annotation').allTextContents();
    for (const glyph of ['!', '?', '⩲', '⩱', '!? ∞', '±']) assert(annotations.includes(glyph), glyph);
    report.annotations.push({ attachedNAGs: true, rootText: true, glyphs: annotations });
    for (const text of ['{Only <b>safe</b> & <img src=x onerror=alert(1)>} *', ';Only <b>safe</b> & <img src=x onerror=alert(1)>\n*']) {
      await viewer.evaluate((el, pgn) => el.pgn = pgn, text);
      await viewer.getByRole('button', { name: 'Root', exact: true }).waitFor();
      assert.equal(await viewer.locator('.root-comment').textContent(), 'Only <b>safe</b> & <img src=x onerror=alert(1)>');
      assert.equal(await viewer.locator('img,b').count(), 0);
    }
    report.annotations.push({ commentOnlyPGN: true, semicolonComments: true, escapedMarkup: true });
    await viewer.evaluate((el, text) => el.pgn = text, pgn);
    await viewer.locator('[data-path]').first().waitFor();
    await viewer.getByRole('button', { name: 'Flip board' }).press('Enter');
    assert.equal(await viewer.locator('.square').first().getAttribute('data-square'), 'h1');
    await viewer.getByRole('button', { name: 'Flip board' }).press('Space');
    assert.equal(await viewer.locator('.square').first().getAttribute('data-square'), 'a8');
    report.keyboard.push('Flip:Enter', 'Flip:Space');
    const axeResults = [];
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.addScriptTag({ path: axePath });
      const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('rungine-viewer').shadowRoot)).violations.filter(v => ['serious', 'critical'].includes(v.impact)));
      axeResults.push({ width, violations }); assert.deepEqual(violations, []);
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.screenshot({ path: resolve(output, `../variations-${width}-${scheme}.png`), fullPage: false });
        await viewer.evaluate((el, pgn) => el.pgn = pgn, annotated);
        await viewer.locator('.root-comment').waitFor();
        await page.screenshot({ path: resolve(output, `../annotations-${width}-${scheme}.png`), fullPage: false });
        await viewer.evaluate((el, text) => el.pgn = text, pgn);
        await viewer.locator('[data-path]').first().waitFor();
      }
    }
    await writeFile(resolve(output, '../axe.json'), JSON.stringify(axeResults, null, 2) + '\n');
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
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.externalRequests, []);
  assert.deepEqual(report.dialogs, []);
  report.chromium = browser.version();
  console.log(JSON.stringify(report, null, 2));
  await writeFile(resolve(output, ngn ? 'ngn-replay.json' : 'browser.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  if (browser) await browser.close();
  if (browserTmp) await rm(browserTmp, { recursive: true, force: true });
  await new Promise(r => server.close(r));
}
