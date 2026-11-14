import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output = resolve(process.env.LONG_PACK_EVIDENCE || '../evidence/long-pack');
const html = await readFile(resolve(output, 'index.html'));
const server = createServer((req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(html); });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const report = { errors: [], cases: [] };
await mkdir(resolve(output, 'screenshots'), { recursive: true });
try {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
    page.on('pageerror', e => report.errors.push(String(e)));
    await page.goto(origin);
    const viewer = page.locator('rungine-viewer');
    await viewer.locator('.square').first().waitFor();
    const options = await page.locator('#game option').evaluateAll(options => options.map(o => ({ id: o.value, label: o.textContent })));
    assert.equal(options.length, 8);
    assert(options.every(o => o.label.length > 140), 'actual long pack labels');
    for (const [i, option] of options.entries()) {
      await page.locator('#game').selectOption(option.id);
      await viewer.locator('[data-ply="0"]').waitFor();
      assert.equal(await page.locator('h1').textContent(), option.label);
      for (const selector of ['main>nav', '#game', '#destination', 'rungine-viewer .grid', 'rungine-viewer nav', '.identity h1']) {
        const box = await page.locator(selector).boundingBox();
        assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
          `${width}/${i}/${selector}: ${JSON.stringify(box)}`);
      }
      const headingBox = await page.locator('.identity h1').boundingBox();
      const viewerBox = await viewer.boundingBox();
      assert(headingBox.y + headingBox.height <= viewerBox.y + 1, `heading overlaps board: ${JSON.stringify({headingBox, viewerBox})}`);
      const dims = await page.locator('body').evaluate(el => ({ width: el.scrollWidth, height: el.scrollHeight }));
      assert(dims.width <= width && dims.height <= height, JSON.stringify(dims));
      assert.equal(await page.locator('#destination').innerText(), 'Analyze');
      assert.equal(new URL(await page.locator('#destination').getAttribute('href'), origin).pathname, '/analyze.html');
      const heading = await page.locator('.identity h1').evaluate(el => ({ overflow: getComputedStyle(el).overflowX, scroll: el.scrollWidth, width: el.clientWidth }));
      assert(heading.scroll <= heading.width || heading.overflow === 'hidden', 'heading text must stay within its row: ' + JSON.stringify(heading));
    }
    await page.screenshot({ path: resolve(output, `screenshots/${width}-eight-games.png`) });
    // The existing compact viewer has a 24-move limit and an inline +N more.
    const long = await readFile('web/viewer/tests/fixtures/long.pgn', 'utf8');
    const tags = long.split('\n\n')[0] + '\n\n';
    for (const count of [0, 1, 8, 24, 25]) {
      const notation = Array.from({ length: Math.ceil(count / 2) }, (_, i) => `${i + 1}. ${i % 2 ? 'Ng1 Ng8' : 'Nf3 Nf6'}`).join(' ').split(' ').slice(0, count + Math.ceil(count / 2)).join(' ');
      await viewer.evaluate((el, pgn) => { el.pgn = pgn; el.ply = 0; }, tags + notation + ' *');
      await viewer.locator('.count').filter({ hasText: `0 / ${count}` }).waitFor();
      assert.equal(await viewer.locator('.moves button:not(.more)').count(), count === 0 ? 1 : Math.min(count, 24));
      if (count === 25) assert.equal(await viewer.locator('.more').innerText(), '+1 more');
      const board = await viewer.locator('.grid').boundingBox();
      assert(board && board.x >= 0 && board.y >= 0 && board.x + board.width <= width + 1 && board.y + board.height <= height + 1);
      const file = `screenshots/${width}-${count}.png`;
      await page.screenshot({ path: resolve(output, file) });
      report.cases.push({ width, height, games: options.length, moveCount: count, board, screenshot: file });
    }
    await page.close();
  }
  assert.deepEqual(report.errors, []);
  await writeFile(resolve(output, 'layout.json'), JSON.stringify(report, null, 2) + '\n');
  console.log('PASS: eight long labels at 390x844 and 1440x900, board/selector/Analyze bounds, 0/1/8/24/25 moves');
} finally { await browser.close(); await new Promise(done => server.close(done)); }
