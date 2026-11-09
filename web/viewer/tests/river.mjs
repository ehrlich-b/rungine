// Fixed compressed scale: y = 50 - 42*tanh(cp/200). A half-pawn swing
// near equality stays >= 4 px tall, even with a +32.87-pawn endpoint.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, writeFile, mkdir, stat} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {Chess} from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const {chromium} = require('@playwright/test');
const out = resolve('../evidence/river');
await mkdir(out, {recursive:true});
const pages = new Map(await Promise.all(['index.html','analyze.html'].map(async name => ['/'+name, await readFile('web/home/dist/'+name)])));
const server = createServer((req,res) => {
  res.setHeader('Content-Type','text/html');
  res.end(pages.get(req.url.split('#')[0]) ?? 'Missing');
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true});
const report = {scale:'y = 50 - 42*tanh(cp/200); fixed, White POV; mate at either extreme', cases:[], errors:[], dialogs:[], externalRequests:[]};
const watch = page => {
  page.on('pageerror',e => report.errors.push(String(e)));
  page.on('dialog',d => {report.dialogs.push(d.type());d.dismiss();});
  page.on('request',r => {if(!r.url().startsWith(origin) && !/^(blob:|data:)/.test(r.url()))report.externalRequests.push(r.url());});
};
const annotated = await readFile('web/examples/ngn/ngn-vs-black-marlin-annotated.pgn','utf8');
const corpus = await readFile('web/games/ngn-screen-2026-10-19/games.pgn','utf8');
assert(corpus.includes(annotated.trim()), 'sample annotations are the original recorded game');
const chess = new Chess(); chess.loadPgn(annotated);
const original = new Chess(); original.loadPgn(await readFile('web/examples/ngn/ngn-vs-black-marlin.pgn','utf8'));
assert.deepEqual(chess.history(),original.history(), 'annotated sample preserves every original move');
const history = chess.history({verbose:true}), comments = new Map(chess.getComments().map(c => [c.fen,c.comment]));
const expected = ply => {
  const value = comments.get(ply ? history[ply-1].after : history[0].before)?.match(/\[%eval\s+([^\]]+)\]/)?.[1];
  if(!value) return '—';
  if(value.startsWith('#')) return `${Number(value.slice(1))<0?'-':''}M${Math.abs(Number(value.slice(1)))}`;
  return `${Number(value)>=0?'+':''}${Number(value).toFixed(2)}`;
};
try {
  for(const [width,height] of [[1440,900],[390,844]]) for(const theme of ['light','dark']) {
    const context = await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce'});
    const page = await context.newPage(); watch(page);
    await page.goto(origin+'/analyze.html#game=black-marlin&ply=40');
    const viewer = page.locator('rungine-viewer');
    await viewer.locator('[data-ply="40"]').waitFor();
    await page.locator('#engine[data-fen]').waitFor({timeout:20000});
    await page.locator('#analyze').click();
    assert.equal(await page.locator('#engine-label').innerText(),'Engine now');
    assert.match(await page.locator('#depth').innerText(),/^Depth \d+$/);
    assert.equal(await page.locator('#status').innerText(),'Stopped');
    const label = viewer.locator('.timeline label');
    assert.equal(await label.locator(':scope > span').first().innerText(),'Evaluation');
    assert.equal(await label.locator('.score-label').getAttribute('aria-label'),'Game evaluation');
    assert.equal(await viewer.locator('[data-eval]').innerText(),expected(40));
    const scoreBefore = await viewer.locator('[data-eval]').innerText();
    // Even a different, deeper live result cannot replace the game's number.
    await viewer.evaluate(el => el.analysis = {fen:el.shadowRoot.querySelector('[data-fen]').dataset.fen,cp:999,depth:20,mate:null,pv:[],san:[]});
    assert.equal(await viewer.locator('[data-eval]').innerText(),scoreBefore);
    await viewer.evaluate(el => el.analysis = null);
    const dots = await viewer.locator('.point').evaluateAll(nodes => nodes.map(n => ({y:+n.getAttribute('cy')})));
    assert(dots.length>80 && Math.max(...dots.map(p=>p.y))-Math.min(...dots.map(p=>p.y))>40,'sample has a visible game-wide shape');
    const colors = await viewer.locator('.white-advantage,.black-advantage').evaluateAll(nodes => nodes.map(n=>({class:n.getAttribute('class'),fill:getComputedStyle(n).fill,opacity:getComputedStyle(n).opacity,clip:n.getAttribute('clip-path')})));
    assert.notDeepEqual(colors[0],colors[1]);
    assert.notEqual(colors[0].fill,colors[1].fill);
    for(const c of colors) assert(c.clip.includes(c.class.startsWith('white')?'-white':'-black'));
    const labelBox = await label.boundingBox(), graphBox = await viewer.locator('.graph').boundingBox();
    assert(graphBox.width>150 && graphBox.x>=labelBox.x+labelBox.width+8,'label and value have their own space');
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight));
    const screenshot = `sample-${width}x${height}-${theme}.png`;
    await page.screenshot({path:resolve(out,screenshot)});
    // Exercise the actual range input, checking the value and FEN against PGN data.
    for(const ply of [8,20,40,70,96,97]) {
      await viewer.locator('#seek').fill(String(ply));
      await viewer.locator(`[data-ply="${ply}"]`).waitFor();
      assert.equal(await viewer.locator('[data-eval]').innerText(),expected(ply));
      assert.equal(await viewer.locator('[data-fen]').getAttribute('data-fen'),history[ply-1].after);
    }
    // A small fixture isolates the scale from a near-mate outlier.
    await viewer.evaluate(el => {el.pgn='1. e4 {[%eval 0.00]} e5 {[%eval 0.50]} 2. Nf3 {[%eval -0.50]} Nc6 {[%eval 32.87]} *';el.ply=2;});
    await viewer.locator('[data-ply="2"]').waitFor();
    const ys = await viewer.locator('.point').evaluateAll(nodes => nodes.map(n=>+n.getAttribute('cy')));
    const swingPx = (ys[0]-ys[1])*graphBox.height/100;
    assert(swingPx>=4,`half-pawn swing is visible: ${swingPx}px`);
    assert(ys[1]<50 && ys[2]>50 && ys[3]>=8 && ys[3]<9,'White above zero, Black below, large scores compressed');
    // Gaps stay disconnected and a missing selected score is explicit.
    await viewer.evaluate(el => {el.pgn='1. e4 {[%eval 0.50]} e5 2. Nf3 {[%eval -0.50]} *';el.ply=2;});
    await viewer.locator('[data-ply="2"]').waitFor();
    assert.equal(await viewer.locator('.trace').count(),2);
    assert.equal(await viewer.locator('[data-eval]').innerText(),'—');
    // Unannotated games remain honest, even after a local engine result arrives.
    await viewer.evaluate(el => {el.pgn='1. e4 e5 *';el.ply=1;});
    await viewer.locator('[data-ply="1"]').waitFor();
    await viewer.evaluate(el => el.analysis={fen:el.shadowRoot.querySelector('[data-fen]').dataset.fen,cp:50,mate:null,depth:8,pv:[],san:[]});
    assert.equal(await viewer.locator('.no-evals').innerText(),'No game evaluations');
    assert.equal(await viewer.locator('.graph, .trace').count(),0);
    await viewer.locator('#seek').fill('2');
    await viewer.locator('[data-ply="2"]').waitFor();
    report.cases.push({width,height,theme,screenshot,points:dots.length,halfPawnSwingPx:swingPx,scrubPlies:[8,20,40,70,96,97],fills:colors.slice(0,2),emptyAndGaps:true,scoreSources:true});
    await context.close();
  }
  if(process.argv.includes('--record')) {
    const scratch = resolve('../video-scratch'); await mkdir(scratch,{recursive:true});
    const context = await browser.newContext({viewport:{width:1440,height:900},colorScheme:'dark',recordVideo:{dir:scratch,size:{width:1440,height:900}}});
    const page = await context.newPage(); watch(page); const video=page.video();
    await page.goto(origin+'/index.html#game=black-marlin&ply=40');
    const viewer = page.locator('rungine-viewer');await viewer.locator('[data-ply="40"]').waitFor();
    const started=Date.now(),box=await viewer.locator('#seek').boundingBox();
    await page.waitForTimeout(1000);
    await page.mouse.move(box.x+box.width*.4,box.y+box.height/2);await page.mouse.down();
    for(let i=0;i<180;i++) {
      await page.mouse.move(box.x+8+(box.width-16)*(.48+.4*Math.sin(i/23)),box.y+box.height/2);
      await page.waitForTimeout(60);
    }
    await page.mouse.up();
    await viewer.locator('#seek').fill('40');
    // Leave a recording tail so delayed Chromium video frames still cover
    // the full twenty-second excerpt; ffmpeg trims the retained clip below.
    await page.waitForTimeout(Math.max(0,24000-(Date.now()-started)));
    await context.close();
    const clip = resolve(out,'scrub-vp9.webm');
    execFileSync('/work/cache/ms-playwright/ffmpeg-1013/ffmpeg-linux',['-y','-i',await video.path(),'-t','20','-c:v','libvpx-vp9','-b:v','400k','-minrate','400k','-maxrate','400k','-threads','2','-deadline','good','-cpu-used','4',clip],{stdio:'pipe'});
    const media = await browser.newPage();await media.setContent('<video></video>');
    const bytes=await readFile(clip);
    await media.locator('video').evaluate((v,data)=>v.src='data:video/webm;base64,'+data,bytes.toString('base64'));
    await media.waitForFunction(()=>document.querySelector('video').readyState>=2);
    const metadata=await media.locator('video').evaluate(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight}));
    assert(metadata.duration>=19 && metadata.duration<=21);
    assert((await stat(clip)).size>=600000 && (await stat(clip)).size<=1500000);
    assert(bytes.includes(Buffer.from('V_VP9')));
    report.clip={path:'scrub-vp9.webm',codec:'VP9',bytes:bytes.length,...metadata};await media.close();
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);assert.deepEqual(report.externalRequests,[]);
  await writeFile(resolve(out,process.argv.includes('--record')?'media.json':'checks.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
} finally {await browser.close();await new Promise(done=>server.close(done));}
