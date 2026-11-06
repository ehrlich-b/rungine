import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const html = await readFile('web/home/dist/index.html');
const fixture = await readFile('web/viewer/tests/fixtures/long.pgn', 'utf8');
const headers = fixture.split('\n\n')[0] + '\n\n';
const server = createServer((req, res) => {
  res.writeHead(200, {'Content-Type':'text/html', 'Cache-Control':'private', 'X-Content-Type-Options':'nosniff'});
  res.end(req.url === '/parent' ? '<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts allow-popups" src="/index.html"></iframe>' : html);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({headless:true, executablePath:'/work/cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args:['--no-sandbox']});
const output = resolve('../evidence/states');
await mkdir(output, {recursive:true});
try {
  for (const width of [1440,390]) {
    const height = Math.round(width*10/16);
    const page = await browser.newPage({viewport:{width,height}});
    await page.goto(`http://127.0.0.1:${server.address().port}/parent`);
    const frame = page.frameLocator('iframe');
    const viewer = frame.locator('rungine-viewer');
    for (const [label, count] of [['zero',0],['one',1],['eight',8],['limit',24]]) {
      const moves = count === 1 ? '1. e4' : Array.from({length:count}, (_,i) => `${i+1}. ${i%2 ? 'Ng1 Ng8' : 'Nf3 Nf6'}`).join(' ');
      await viewer.evaluate((el,pgn) => { el.pgn = pgn; }, headers + moves + ' *');
      await viewer.locator('.square').first().waitFor();
      const plies = count === 1 ? 1 : count*2;
      await assert.equal(await viewer.locator('.count').innerText(), `0 / ${plies}`);
      assert.match(await viewer.locator('header').innerText(), /White participant with a very long engine build name/);
      assert.match(await viewer.locator('header').innerText(), /Black participant with a very long engine build name/);
      const dims = await frame.locator('body').evaluate(el => ({w:innerWidth,h:innerHeight,sw:el.scrollWidth,sh:el.scrollHeight}));
      assert(dims.sw <= dims.w && dims.sh <= dims.h, JSON.stringify(dims));
      for (const selector of ['.board','nav','.result','.moves']) {
        const box = await viewer.locator(selector).boundingBox();
        assert(box && box.x >= 0 && box.y >= 0 && box.x+box.width <= width+1 && box.y+box.height <= height+1, `${label} ${selector}: ${JSON.stringify(box)}`);
      }
      const moveButtons = viewer.locator('.moves button:not(.more)');
      assert.equal(await moveButtons.count(), plies === 0 ? 1 : Math.min(plies, 24));
      const more = viewer.locator('.moves .more');
      if (plies > 24) {
        assert.equal(await more.innerText(), `+${plies - 24} more`);
        const first = await moveButtons.first().innerText();
        await more.click();
        assert.notEqual(await moveButtons.first().innerText(), first);
        assert((await moveButtons.count()) <= 24);
        await viewer.getByRole('button', {name:'Last move'}).click();
        assert.equal(await viewer.locator('.moves .current').count(), 1);
        await viewer.getByRole('button', {name:'First move'}).click();
      } else assert.equal(await more.count(), 0);
      const board = await viewer.locator('.board').boundingBox();
      const nav = await viewer.locator('nav').boundingBox();
      assert(board.y + board.height <= nav.y + 1, `board overlaps playback: ${label}`);
      await page.screenshot({path:resolve(output, `${width}-${label}.png`)});
      console.log(`${width} ${label}: ${plies} plies, long names, controls and board visible`);
    }
    await page.close();
  }
} finally { await browser.close(); await new Promise(r => server.close(r)); }
