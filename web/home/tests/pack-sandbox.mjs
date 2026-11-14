// Full build-to-frame replay, with an independent Go rules oracle and no engine.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output = resolve(process.env.HOME_EVIDENCE || '../evidence');
assert(output !== process.cwd() && !output.startsWith(process.cwd() + '/'), 'evidence belongs outside checkout');
await mkdir(output, {recursive:true});
await mkdir('../scratch', {recursive:true});
const scratch = await mkdtemp(resolve('../scratch/sandbox-'));
const run = (command, args) => execFileSync(command, args, {encoding:'utf8', env:{...process.env,GOMAXPROCS:'2',GOFLAGS:'-p=2'}, stdio:['ignore','pipe','pipe']});
// This third game supplements the authentic pair and reproduces the parent bug.
run('python3', ['tools/spectator_pack.py', '--game', 'web/home/tests/fixtures/alice-bob.pgn',
  'web/home/tests/fixtures/alice-bob.json', '--output', scratch+'/alice-pack']);
run('python3', ['web/home/build.py', '--spectator-pack', scratch+'/alice-pack']);
const aliceHTML = await readFile('web/home/dist/index.html');
assert(aliceHTML.includes(Buffer.from('<span id="player">Alice</span>')));
assert(!aliceHTML.includes(Buffer.from('<h1>NGN')));
run('python3', ['web/home/prepare_preview.py', '--output', resolve(output,'preview')]);
const preview = await readFile(resolve(output,'preview/index.html'));
const manifest = JSON.parse(await readFile(resolve(output,'preview/pack/manifest.json'),'utf8'));
assert.equal(manifest.games.length, 2);
const oraclePath = scratch+'/oracle';
run('go', ['build','-p','2','-o',oraclePath,'./web/viewer/tests/oracle']);
const games = [];
for (const record of manifest.games) {
  const pgnPath = resolve(output,'preview/pack',record.pgn);
  const bytes = await readFile(pgnPath);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), record.contentSha256);
  assert(record.sourceEvidence, 'authentic source hash must be packaged');
  const oracle = JSON.parse(run(oraclePath,[pgnPath]));
  const id = createHash('sha256').update(JSON.stringify([record.runId,record.sourceGameId])).digest('hex');
  assert.equal(oracle.positions.length-1, oracle.tags.Black.includes('Berserk') ? 153 : 97);
  games.push({id,oracle,sourceSha256:record.contentSha256});
}
const sandbox = 'allow-scripts allow-popups';
const headers = {'Content-Type':'text/html','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const server = createServer((req,res) => {
  res.writeHead(req.url.startsWith('/parent?') || ['/index.html','/alice.html'].includes(req.url) ? 200 : 404, headers);
  if (req.url.startsWith('/parent?')) {
    const src = new URL(req.url,'http://localhost').searchParams.get('src');
    res.end(`<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style><iframe sandbox="${sandbox}" src="${src.replaceAll('&','&amp;')}"></iframe>`);
  } else if (req.url === '/index.html') res.end(preview);
  else if (req.url === '/alice.html') res.end(aliceHTML);
  else res.end('Missing');
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true});
const report = {sandbox,headers,chromium:browser.version(),errors:[],dialogs:[],requests:[],games:[],bookmarks:[],screenshots:[],states:[]};
const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
// An external request fails immediately, rather than contacting a provider.
await context.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
context.on('page', page => {
  page.on('pageerror',e=>report.errors.push(String(e)));
  page.on('dialog',d=>{report.dialogs.push(d.type());d.dismiss();});
  page.on('request',r=>report.requests.push(r.url()));
});
const page = await context.newPage();
async function open(src) {
  const responses=[];
  const listener=r=>responses.push(r);
  page.on('response',listener);
  await page.goto(origin+'/parent?src='+encodeURIComponent(src));
  const frame=page.frameLocator('iframe');
  await frame.locator('rungine-viewer .square').first().waitFor();
  page.off('response',listener);
  assert.equal(await frame.locator('body').evaluate(()=>self.origin),'null');
  assert.equal(await page.locator('iframe').getAttribute('sandbox'),sandbox);
  for (const response of responses) {
    const h=response.headers();
    assert.equal(h['content-type'],'text/html');
    assert.equal(h['x-content-type-options'],'nosniff');
    assert(!('access-control-allow-origin' in h));
  }
  assert.equal(responses.length,2,'only parent and standalone HTML loaded');
  return frame;
}
try {
  let frame=await open('/index.html');
  let viewer=frame.locator('rungine-viewer');
  const loaded=report.requests.length;
  assert.equal(await frame.locator('#game option').count(),2);
  assert.equal(await frame.locator('#engine, #destination').count(),0,'viewer-only page');
  for (const {id,oracle,sourceSha256} of games) {
    await frame.locator('#game').selectOption(id);
    await viewer.getByRole('button',{name:'Last move',exact:true}).click();
    const plies=oracle.positions.length-1;
    await viewer.locator(`[data-ply="${plies}"]`).waitFor();
    const finalFEN=await viewer.locator('[data-fen]').getAttribute('data-fen');
    assert.equal(finalFEN,oracle.positions.at(-1),'exact terminal FEN from independent Go oracle');
    assert.equal(await frame.locator('#player').textContent(),oracle.tags.White);
    assert.equal(await frame.locator('#rival').textContent(),oracle.tags.Black);
    await viewer.locator('#seek').fill('40');
    await viewer.locator('[data-ply="40"]').waitFor();
    assert.equal(await viewer.locator('#seek').inputValue(),'40');
    assert.equal(await frame.locator('body').evaluate(()=>location.hash),`#game=${id}&ply=40`);
    report.games.push({id,white:oracle.tags.White,black:oracle.tags.Black,plies,finalFEN,oracleFinalFEN:oracle.positions.at(-1),sourceSha256});
  }
  assert.equal(report.requests.length,loaded,'switching and seeking make no requests');
  for (const {id,oracle} of games) {
    const bookmark=`/index.html#game=${id}&ply=40`;
    frame=await open(bookmark); viewer=frame.locator('rungine-viewer');
    await viewer.locator('[data-ply="40"]').waitFor();
    assert.equal(await frame.locator('#game').inputValue(),id);
    // Go records double-push en-passant targets even when no capture is legal.
    const normalize=fen=>{const fields=fen.split(' ');fields[3]='-';return fields.join(' ');};
    assert.equal(normalize(await viewer.locator('[data-fen]').getAttribute('data-fen')),normalize(oracle.positions[40]));
    assert.equal(await viewer.locator('#seek').inputValue(),'40');
    report.bookmarks.push({bookmark,ply:40,oracleFEN:oracle.positions[40]});
  }
  const afterBookmarks=report.requests.length;
  const long=await readFile('web/viewer/tests/fixtures/long.pgn','utf8');
  const tags=long.split('\n\n')[0]+'\n\n';
  for (const width of [390,1440]) {
    const height=Math.round(width*10/16);
    await page.setViewportSize({width,height});
    for (const count of [0,1,8,24,25]) {
      const notation=count===1?'1. e4':Array.from({length:Math.ceil(count/2)},(_,i)=>`${i+1}. ${i%2?'Ng1 Ng8':'Nf3 Nf6'}`).join(' ').split(' ').slice(0,count+Math.ceil(count/2)).join(' ');
      await viewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0;},tags+notation+' *');
      await viewer.locator('.count').filter({hasText:`0 / ${count}`}).waitFor();
      assert.match(await viewer.locator('header').innerText(),/White participant with a very long engine build name/);
      assert.equal(await viewer.locator('.moves button:not(.more)').count(),count===0?1:Math.min(count,24));
      if(count===25)assert.equal(await viewer.locator('.more').innerText(),'+1 more');
      const dims=await frame.locator('body').evaluate(el=>({w:innerWidth,h:innerHeight,sw:el.scrollWidth,sh:el.scrollHeight}));
      assert(dims.sw<=width && dims.sh<=height,JSON.stringify(dims));
      for (const selector of ['.grid','nav','.moves','.timeline']) {
        const box=await viewer.locator(selector).boundingBox();
        assert(box && box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=height+1,`${selector}: ${JSON.stringify(box)}`);
      }
      const file=`pack-states/${width}-${count}.png`;
      await mkdir(resolve(output,'pack-states'),{recursive:true});
      await page.screenshot({path:resolve(output,file)});
      report.screenshots.push(file); report.states.push({width,height,count});
    }
  }
  assert.equal(report.requests.length,afterBookmarks,'layout and pagination need no requests');
  frame=await open('/alice.html');viewer=frame.locator('rungine-viewer');
  const afterAlice=report.requests.length;
  assert.equal(await frame.locator('#player').textContent(),'Alice');
  assert.equal(await frame.locator('#rival').textContent(),'Bob');
  assert.equal((await frame.locator('h1').textContent()).replace(/\s+/g,' ').trim(),'Alice × Bob');
  assert.equal(await frame.locator('#game option').textContent(),'Alice × Bob');
  assert.match(await viewer.locator('header').textContent(),/Alice.*Bob/);
  for (const [width,height] of [[390,844],[1440,900]]) {
    await page.setViewportSize({width,height});
    const file=`pack-states/${width}-alice-bob.png`;
    await page.screenshot({path:resolve(output,file)});
    report.screenshots.push(file);
  }
  await viewer.getByRole('button',{name:'Last move',exact:true}).click();
  await viewer.locator('[data-ply="2"]').waitFor();
  await page.waitForTimeout(150);
  assert.equal(report.requests.length,afterAlice);
  report.identityRegression={white:'Alice',black:'Bob',heading:'Alice × Bob'};
  assert.equal(report.requests.length,8,'four loads each request only the parent and page');
  assert(report.requests.every(url=>url.startsWith(origin)));
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);
  report.extraNetworkRequests=[];
  await writeFile(resolve(output,'home-pack.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
} finally {await context.close();await browser.close();await new Promise(done=>server.close(done));}
