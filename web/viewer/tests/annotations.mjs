import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const entries = JSON.parse(await readFile(process.argv[2], 'utf8'));
const output = process.argv[3];
const browser = await chromium.launch({headless: true, executablePath: '/work/cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args: ['--no-sandbox']});
const page = await browser.newPage({viewport:{width:1440,height:1000}});
const errors = [], dialogs = [];
page.on('pageerror', error => errors.push(String(error)));
page.on('dialog', dialog => { dialogs.push(dialog.type()); dialog.dismiss(); });
try {
  await page.setContent('<style>body{margin:0;padding:12px} rungine-viewer{display:block;max-width:700px;margin:auto}</style><rungine-viewer></rungine-viewer>');
  await page.addScriptTag({path: resolve('web/viewer/rungine-viewer.js')});
  const report = [];
  for (const entry of entries) {
    await page.locator('rungine-viewer').evaluate((el, pgn) => el.pgn = pgn, entry.pgn);
    await page.locator('rungine-viewer').locator('[data-ply="0"]').waitFor();
    const result = await page.evaluate(async expected => {
      const root = document.querySelector('rungine-viewer').shadowRoot;
      const normalize = fen => { const f = fen.split(' '); f[3] = '-'; return f.join(' '); };
      const value = selector => root.querySelector(selector)?.textContent ?? null;
      for (let i = 0; i < expected.length; i++) {
        const position = root.querySelector('[data-ply]');
        const actual = {fen: position.dataset.fen, eval: value('[data-eval]'), w: value('[data-clock="w"]'), b: value('[data-clock="b"]'), emt: value('[data-emt]')};
        const want = expected[i];
        if (Number(position.dataset.ply) !== i || normalize(actual.fen) !== normalize(want.fen) || ['eval','w','b','emt'].some(k => actual[k] !== want[k])) return {i,actual,want};
        if (i + 1 < expected.length) {
          root.querySelector('[aria-label="Next move"]').click();
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      return null;
    }, entry.positions);
    assert.equal(result, null, `${entry.id}: ${JSON.stringify(result)}`);
    // Seek backwards to a scored position and verify the graph itself navigates.
    const index = entry.positions.findIndex((p, i) => i > 0 && p.eval && p.w && p.b);
    if (index > 0) {
      await page.locator('rungine-viewer').locator(`.graph-point[aria-label^="Move ${index}:"]`).evaluate(el => el.click());
      assert.equal(await page.locator('rungine-viewer').locator('[data-ply]').getAttribute('data-ply'), String(index));
      for (const side of ['w','b']) { const clock = page.locator('rungine-viewer').locator(`[data-clock="${side}"]`); assert.equal(await clock.count() ? await clock.textContent() : null, entry.positions[index][side]); }
    } else if (!entry.positions.some(p => p.eval || p.w || p.b || p.emt)) {
      assert.equal(await page.locator('rungine-viewer').locator('.graph, .annotations').count(), 0);
    }
    if (entry.id === 'fixture-21') {
      for (const [move, y] of [[2, '0%'], [4, '100%']]) assert.equal(await page.locator('rungine-viewer').locator(`.graph-point[aria-label^="Move ${move}:"]`).evaluate(el => el.style.getPropertyValue('--y')), y);
      await page.locator('rungine-viewer').locator('.graph-point[aria-label^="Move 1:"]').click();
      assert.equal(await page.locator('rungine-viewer').locator('[data-ply]').getAttribute('data-ply'), '1');
    }
    report.push({id: entry.id, plies: entry.positions.length - 1});
  }
  // A one-ply graph must keep its endpoint hit target inside the viewport.
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height:1100});
    await page.locator('rungine-viewer').evaluate(el => el.pgn = '1. e4 {[%eval 0.25]} *');
    await page.locator('rungine-viewer').locator('.count').filter({hasText:'0 / 1'}).waitFor();
    await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
    const single = page.locator('rungine-viewer').locator('.graph-point[aria-label^="Move 1:"]');
    assert.equal(await single.evaluate(el => getComputedStyle(el, '::after').content), '""');
    await single.click();
    assert.equal(await page.locator('rungine-viewer').locator('[data-ply]').getAttribute('data-ply'), '1');
  }
  // Realistic full game, long names, and midgame labels and values.
  const sample = entries[0].pgn.replace(/\[White "[^"]+"\]/, '[White "A very long white engine name for layout"]')
    .replace(/\[Black "[^"]+"\]/, '[Black "A very long black engine name for layout"]');
  await page.locator('rungine-viewer').evaluate((el, pgn) => el.pgn = pgn, sample);
  await page.locator('rungine-viewer').locator('[data-ply="0"]').waitFor();
  await page.locator('rungine-viewer').locator('.graph-point[aria-label^="Move 30:"]').evaluate(el => el.click());
  for (const scheme of ['light','dark']) for (const width of [390,1440]) {
    await page.emulateMedia({colorScheme:scheme, reducedMotion:'reduce'});
    await page.setViewportSize({width,height:1100});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({path:resolve(output, `annotations-${width}-${scheme}.png`),fullPage:true});
  }
  assert.deepEqual(errors, []); assert.deepEqual(dialogs, []);
  await writeFile(resolve(output, 'annotation-replay.json'), JSON.stringify({games:report, errors, dialogs, chromium:browser.version()},null,2)+'\n');
  console.log(JSON.stringify({games:report.length, positions:report.reduce((n,g)=>n+g.plies+1,0), errors, dialogs}));
} finally { await browser.close(); }
