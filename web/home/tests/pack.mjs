import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output = resolve(process.env.HOME_EVIDENCE || '../evidence');
const report = JSON.parse(await readFile(resolve(output, 'home-pack.json'), 'utf8'));
const pages = new Map(await Promise.all(['authentic','hostile','default'].map(async name =>
  [`/${name}.html`, await readFile(resolve(output, `pack-${name}.html`))])));
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (req.url.startsWith('/parent?')) res.end(`<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe sandbox="allow-scripts allow-popups" src="/${req.url.split('?')[1]}.html"></iframe>`);
  else if (pages.has(req.url)) res.end(pages.get(req.url));
  else { res.statusCode = 404; res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true});
const checks = {errors:[], dialogs:[], requests:[], games:[], screenshots:[]};
await mkdir(resolve(output, 'pack-states'), {recursive:true});
try {
  for (const mode of ['authentic','hostile','default']) {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror', e => checks.errors.push(String(e)));
    page.on('dialog', d => { checks.dialogs.push(d.type()); d.dismiss(); });
    page.on('request', r => checks.requests.push(r.url()));
    await page.goto(`${origin}/parent?${mode}`);
    const frame = page.frameLocator('iframe');
    const viewer = frame.locator('rungine-viewer');
    await viewer.locator('.square').first().waitFor();
    assert.equal(await frame.locator('body').evaluate(() => self.origin), 'null');
    const afterLoad = checks.requests.length;
    const options = await frame.locator('#game option').evaluateAll(options => options.map(o => ({id:o.value,label:o.textContent})));
    assert.equal(options.length, mode === 'hostile' ? 1 : mode === 'default' ? 322 : 2);
    for (const option of mode === 'default' ? options.slice(0, 2) : options) {
      await frame.locator('#game').selectOption(option.id);
      await viewer.getByRole('button', {name:'Last move',exact:true}).click();
      const plies = mode === 'hostile' ? 1 : option.label.includes('Berserk') ? 153 : 97;
      await viewer.locator(`[data-ply="${plies}"]`).waitFor();
      assert(option.label.endsWith(await frame.locator('#rival').textContent()));
      assert.equal(await viewer.locator('.square').count(), 64);
      checks.games.push({mode,label:option.label,plies});
      if (mode === 'hostile') {
        assert.equal(option.label, 'NGN × ' + report.hostileText);
        assert.equal(await frame.locator('#rival').textContent(), report.hostileText);
        assert((await viewer.locator('header').textContent()).includes(report.hostileText));
        assert.equal(await frame.locator('body').evaluate(() => globalThis.injected), undefined);
        assert.equal(await frame.locator('#rival b, #game script').count(), 0);
      }
      await viewer.locator('#seek').fill('1');
      await viewer.locator('[data-ply="1"]').waitFor();
      assert.equal(await viewer.locator('#seek').inputValue(), '1');
      assert((await frame.locator('body').evaluate(() => location.hash)).includes('ply=1'));
    }
    if (mode === 'authentic') {
      const long = await readFile('web/viewer/tests/fixtures/long.pgn', 'utf8');
      const headers = long.split('\n\n')[0] + '\n\n';
      for (const width of [390,1440]) {
        await page.setViewportSize({width,height:Math.round(width*10/16)});
        for (const count of [0,1,8,24]) {
          const moves = Array.from({length:Math.ceil(count/2)}, (_,i) => `${i+1}. ${i%2 ? 'Ng1 Ng8' : 'Nf3 Nf6'}`).join(' ');
          const pgn = count === 1 ? '1. e4' : moves;
          await viewer.evaluate((el,pgn) => {el.pgn=pgn;el.ply=0;}, headers+pgn+' *');
          await viewer.locator('.count').filter({hasText:`0 / ${count}`}).waitFor();
          assert((await viewer.locator('.moves button:not(.more)').count()) <= 24);
          const dims = await frame.locator('body').evaluate(el => ({w:innerWidth,h:innerHeight,sw:el.scrollWidth,sh:el.scrollHeight}));
          assert(dims.sw<=dims.w && dims.sh<=dims.h, JSON.stringify(dims));
          const name = `pack-states/${width}-${count}.png`;
          await page.screenshot({path:resolve(output,name)});
          checks.screenshots.push(name);
        }
      }
    }
    await page.waitForTimeout(100);
    assert.equal(checks.requests.length, afterLoad, 'no requests after initial load, switching or seeking');
    await page.close();
  }
  assert.deepEqual(checks.errors, []);
  assert.deepEqual(checks.dialogs, []);
  assert(checks.requests.every(url => url.startsWith(origin)), 'loopback requests only');
  await writeFile(resolve(output, 'home-pack-browser.json'), JSON.stringify(checks, null, 2)+'\n');
  console.log(JSON.stringify(checks,null,2));
} finally { await browser.close(); await new Promise(done => server.close(done)); }
