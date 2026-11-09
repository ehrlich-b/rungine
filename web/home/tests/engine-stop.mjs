import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const html = await readFile('web/home/dist/analyze.html');
const server = createServer((req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(html); });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({headless: true});
try {
  const page = await browser.newPage();
  await page.addInitScript(() => {
    const original = customElements.define.bind(customElements);
    customElements.define = (name, cls, options) => {
      if (name === 'rungine-viewer') {
        const setter = Object.getOwnPropertyDescriptor(cls.prototype, 'analysis').set;
        Object.defineProperty(cls.prototype, 'analysis', {set(value) { window.lastEngineLine = value; setter.call(this, value); }});
      }
      return original(name, cls, options);
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/analyze.html#game=black-marlin&ply=40`);
  await page.waitForFunction(() => window.lastEngineLine?.depth >= 6, null, {timeout: 30000});
  // Capture the retained result and stop in the same task, before another worker message can arrive.
  const result = await page.evaluate(() => {
    document.querySelector('#analyze').click();
    return window.lastEngineLine;
  });
  const expected = result.mate !== null ? `${result.mate < 0 ? '−' : ''}M${Math.abs(result.mate)}` : `${result.cp >= 0 ? '+' : '−'}${(Math.abs(result.cp) / 100).toFixed(2)}`;
  await page.waitForFunction(expected => document.querySelector('#score').textContent === expected, expected, {timeout: 500});
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#score').textContent(), expected);
  assert.equal(await page.locator('#status').textContent(), 'Stopped');
  assert.equal(await page.locator('#engine-label').textContent(), 'Engine now');
  assert.equal(await page.locator('#depth').textContent(), `Depth ${result.depth}`);
  console.log(JSON.stringify({depth: result.depth, cp: result.cp, mate: result.mate, expected, score: await page.locator('#score').textContent()}));
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
