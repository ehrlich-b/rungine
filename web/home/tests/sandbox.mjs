// --pack is viewer-only; it never builds or starts an engine.
if (process.argv.includes('--pack')) {
  await import('./pack-sandbox.mjs');
  process.exit(0);
}
// Real NGN, no service or engine mocks, in the desk's opaque-origin frame.
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { Chess } from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
import { assertGalleryResponse, observeAnalysis, sandbox, serveHome, watchPage } from './sandbox-support.mjs';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const layout = process.argv.includes('--layout');
const output = resolve(process.env.HOME_EVIDENCE || '../evidence');
assert(!output.startsWith(process.cwd() + '/'), 'evidence belongs outside checkout');
await mkdir(output, {recursive:true});
const scratch = resolve('../scratch/video');
await mkdir(scratch, {recursive:true});
const parent = '<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style>' +
  `<iframe sandbox="${sandbox}" src="/index.html#game=black-marlin&ply=40"></iframe>`;
const {server, origin} = await serveHome('/parent.html', parent);
let browser;
const report = {sandbox,errors:[],consoleErrors:[],dialogs:[],requests:[],http404s:[],checks:[],journeys:[],screenshots:[]};
const frameOf = page => page.frameLocator('iframe');
async function open(page) {
  watchPage(page, report);
  await page.goto(origin+'/parent.html');
  let frame=frameOf(page);
  await frame.locator('rungine-viewer [data-ply="40"]').waitFor();
  assert.equal(await frame.locator('#destination').getAttribute('href'),origin+'/analyze.html#game=black-marlin&ply=40');
  const clickedAt=Date.now();
  await frame.locator('#destination').click();
  await frame.locator('#analyze').waitFor();
  await frame.locator('rungine-viewer [data-ply="40"]').waitFor();
  assert.equal(page.url(),origin+'/parent.html','navigation stays inside the frame');
  assert.equal(await frame.locator('body').evaluate(()=>self.origin),'null');
  return {frame,clickedAt};
}
async function waitLine(frame,fen) {
  await frame.locator('#engine[data-fen]').waitFor({timeout:6000}).catch(async error => {
    console.error('engine state', await frame.locator('body').evaluate(() => ({status:document.querySelector('#status').textContent,fen:document.querySelector('rungine-viewer').shadowRoot.querySelector('[data-fen]').dataset.fen,workers:window.workerLives})));
    throw error;
  });
  // Viewer rendering and eased score updates settle after the engine message.
  await frame.locator('rungine-viewer [data-ghost]').waitFor({state:'attached'});
  await frame.locator('#score').filter({hasText:/^[+−]\d+\.\d\d$|^−?M\d+$/}).waitFor();
  const result = await frame.locator('body').evaluate(() => {
    const viewer=document.querySelector('rungine-viewer');
    const board=viewer.shadowRoot.querySelector('[data-fen]');
    const engine=document.querySelector('#engine');
    return {fen:engine.dataset.fen,boardFen:board.dataset.fen,analysisFen:board.dataset.analysisFen,score:document.querySelector('#score').textContent,pv:document.querySelector('#pv span')?.textContent,preview:viewer.shadowRoot.querySelector('[data-ghost]')?.dataset.ghost};
  });
  assert.equal(result.fen,fen); assert.equal(result.boardFen,fen); assert.equal(result.analysisFen,fen);
  assert.match(result.score,/^[+−]\d+\.\d\d$|^−?M\d+$/);
  assert(result.pv.length>0); assert(result.preview?.startsWith(fen), 'PV preview belongs to the shown position');
  const position = new Chess(fen);
  for (const san of result.pv.split(' ')) position.move(san, {strict: true});
  return result;
}

async function galleryJourney(width, id, pgn, history) {
  const context = await browser.newContext({viewport: {width, height: 900}});
  try {
    await observeAnalysis(context);
    const page = await context.newPage();
    watchPage(page, report);
    await page.goto(origin + '/parent.html');
    const frame = frameOf(page);
    const body = frame.locator('body');
    const viewer = frame.locator('rungine-viewer');
    const board = viewer.locator('[data-fen]');
    const browse = frame.getByRole('button', {name: 'Games · 320', exact: true});
    const row = frame.locator(`.game[data-game-id="${id}"]`);
    const destination = frame.locator('#destination');
    const nextMove = viewer.getByRole('button', {name: 'Next move', exact: true});
    const galleryURL = origin + '/gallery.js';
    const ply = 10;
    const fen = history[ply - 1].after;
    const resumedFen = history[ply].after;
    const url = (file, move) => origin + '/' + file +
      '#' + new URLSearchParams({game: id, ply: String(move)});

    assert.equal(await body.evaluate(() => self.origin), 'null');
    await browse.click();
    await row.waitFor();
    assert.equal(await frame.locator('#count').innerText(), '320');
    const corpusResponse = page.waitForResponse(galleryURL);
    await row.click();
    await assertGalleryResponse(corpusResponse);
    await viewer.locator('[data-ply="0"]').waitFor();
    assert.equal(await viewer.evaluate(el => el.pgn), pgn);
    assert.equal(await frame.locator('#game').inputValue(), id);
    assert.equal(await row.getAttribute('aria-current'), 'true');
    await browse.click();
    await viewer.locator(`button[data-node-fen="${fen}"]`).click();
    assert.equal(await board.getAttribute('data-ply'), String(ply));
    assert.equal(await board.getAttribute('data-fen'), fen);
    assert.equal(await destination.getAttribute('href'), url('analyze.html', ply));
    const requestsBeforeAnalyze = report.requests.length;
    await frame.getByRole('link', {name: 'Analyze', exact: true}).click();
    await frame.getByRole('button', {name: 'Stop', exact: true}).waitFor();
    assert.equal(await body.evaluate(() => self.origin), 'null');
    assert.equal(await frame.locator('#game').inputValue(), id);
    assert.equal(await destination.getAttribute('href'), url('index.html', ply));
    const line = await waitLine(frame, fen);
    assert.deepEqual(report.requests.slice(requestsBeforeAnalyze), [url('analyze.html', ply).split('#')[0]]);

    await frame.getByRole('button', {name: 'Stop', exact: true}).click();
    assert.equal(await frame.locator('#status').innerText(), 'Stopped');
    const stoppedScore = await frame.locator('#score').innerText();
    assert.match(stoppedScore, /^[+−]\d+\.\d\d$|^−?M\d+$/);
    assert.equal(await frame.locator('#engine').getAttribute('data-fen'), fen);
    await nextMove.click();
    assert.equal(await board.getAttribute('data-fen'), resumedFen);
    assert.equal(await frame.locator('#status').innerText(), 'Ready');
    assert.equal(await frame.locator('#engine').getAttribute('data-fen'), null);
    assert.equal(await frame.locator('#score').innerText(), '—');
    assert.equal(await frame.locator('#pv').innerText(), '');
    const stale = await body.evaluate(() => window.staleAnalysis);
    assert.deepEqual(stale, []);

    assert.equal(await destination.getAttribute('href'), url('index.html', ply + 1));
    const replayCorpusResponse = page.waitForResponse(galleryURL);
    await frame.getByRole('link', {name: 'Games', exact: true}).click();
    await assertGalleryResponse(replayCorpusResponse);
    await viewer.locator(`[data-ply="${ply + 1}"][data-fen="${resumedFen}"]`).waitFor();
    assert.equal(await frame.locator('#game').inputValue(), id);
    assert.equal(await viewer.evaluate(el => el.pgn), pgn);
    assert.equal(await body.evaluate(() => self.origin), 'null');
    assert.equal(page.url(), origin + '/parent.html');
    await nextMove.click();
    assert.equal(await board.getAttribute('data-fen'), history[ply + 1].after);
    await browse.click();
    assert.equal(await row.getAttribute('aria-current'), 'true');
    report.journeys.push({width, game: id, ply, ...line, stoppedScore, resumedPly: ply + 1,
      resumedFen, replayPly: ply + 2, galleryResponses: 2, stale, opaqueOrigin: true});
  } finally {
    await context.close();
  }
}
async function bounds(frame,width,height) {
  const dimensions=await frame.locator('body').evaluate(el=>({width:innerWidth,height:innerHeight,scrollWidth:el.scrollWidth,scrollHeight:el.scrollHeight}));
  assert(dimensions.scrollWidth<=width && dimensions.scrollHeight<=height,JSON.stringify(dimensions));
  for (const selector of ['rungine-viewer .board','rungine-viewer .moves','rungine-viewer nav','#engine','#analyze']) {
    const rect=await frame.locator(selector).boundingBox();
    assert(rect && rect.x>=0 && rect.y>=0 && rect.x+rect.width<=width+1 && rect.y+rect.height<=height+1,`${selector} ${JSON.stringify(rect)}`);
  }
  const board=await frame.locator('rungine-viewer .grid').boundingBox();
  assert(board.width>=96 && board.height>=96, 'board remains legible in the short frame');
  const color=await frame.locator('#engine').evaluate(el=>getComputedStyle(el).backgroundColor);
  return {...dimensions,color};
}
try {
 browser = await chromium.launch({headless:true});
 report.chromium = browser.version();
 if (!layout) {
  const context=await browser.newContext({viewport:{width:960,height:600},recordVideo:{dir:scratch,size:{width:960,height:600}}});
  await observeAnalysis(context);
  await context.addInitScript(() => {
    const define = customElements.define.bind(customElements);
    customElements.define = (name, cls, options) => {
      if (name === 'rungine-viewer') {
        const setter = Object.getOwnPropertyDescriptor(cls.prototype, 'analysis').set;
        Object.defineProperty(cls.prototype, 'analysis', {set(value) {window.lastEngineLine=value;setter.call(this,value);}});
      }
      return define(name, cls, options);
    };
    // Observe actual worker lifetime, without substituting its implementation.
    const NativeWorker=Worker;
    window.workerLives=[];
    window.Worker=class extends NativeWorker {
      constructor(...args) {super(...args);this.life={url:String(args[0]),created:performance.now(),terminated:null};window.workerLives.push(this.life);}
      terminate() {this.life.terminated=performance.now();return super.terminate();}
    };
  });
  const page=await context.newPage();
  const {frame,clickedAt}=await open(page);
  const requestsAtLoad=report.requests.length;
  assert.equal(await frame.locator('#destination').getAttribute('href'),origin+'/index.html#game=black-marlin&ply=40');
  await frame.locator('body').evaluate(() => {
    window.analysisClears=[];
    const viewer=document.querySelector('rungine-viewer');
    viewer.addEventListener('rungine-position',()=>{
      window.analysisClears.push({score:document.querySelector('#score').textContent,fen:document.querySelector('#engine').dataset.fen||null});
    });
  });
  const pgn=await readFile('web/examples/ngn/ngn-vs-black-marlin.pgn','utf8');
  const game=new Chess();game.loadPgn(pgn);
  const history=game.history({verbose:true});
  const position=history[39].after;
  const first=await waitLine(frame,position);
  const timing=Date.now()-clickedAt;
  assert(timing>0 && timing<6000,`${timing} ms`);
  report.checks.push({name:'ply40-home-link-click-to-score-pv-preview',elapsedMs:timing,...first});
  await page.waitForTimeout(300);
  for (const ply of [41,42,43]) {
    await frame.getByRole('button',{name:'Next move',exact:true}).click();
    await frame.locator(`rungine-viewer [data-ply="${ply}"]`).waitFor();
    if (ply===41 || ply===43) report.checks.push({name:'retarget',ply,...await waitLine(frame,history[ply-1].after)});
  }
  const stop=await frame.locator('body').evaluate(() => {
    const start=performance.now();const retained={pv:document.querySelector('#pv').textContent,line:window.lastEngineLine};document.querySelector('#analyze').click();
    const workers=window.workerLives;
    return {elapsedMs:performance.now()-start,workers:workers.map(life=>({...life})),stopped:workers.every(life=>life.terminated!==null),retained,depth:document.querySelector('#depth').textContent,status:document.querySelector('#status').textContent,score:document.querySelector('#score').textContent,pv:document.querySelector('#pv').textContent};
  });
  assert(stop.elapsedMs<100 && stop.stopped);
  const line=stop.retained.line;
  const expected=line.mate!==null?`${line.mate<0?'−':''}M${Math.abs(line.mate)}`:`${line.cp>=0?'+':'−'}${(Math.abs(line.cp)/100).toFixed(2)}`;
  assert.equal(stop.score,expected);assert.equal(stop.depth,`Depth ${line.depth}`);assert.equal(stop.status,'Stopped');
  assert.equal(stop.pv,stop.retained.pv);assert(stop.pv.length>0);
  report.checks.push({name:'stop',...stop});
  await page.waitForTimeout(150);
  assert.equal(await frame.locator('#score').textContent(),stop.score);
  assert.equal(await frame.locator('#depth').textContent(),stop.depth);
  // Stop in the same browser task as restart, before any worker can answer.
  const startup = await frame.locator('#analyze').evaluate(button => {
    const status = document.querySelector('#status');
    button.click();
    const starting = status.textContent;
    button.click();
    return {starting, stopped: status.textContent};
  });
  assert.deepEqual(startup,{starting:'Starting…',stopped:'Stopped'});
  await page.waitForTimeout(100);
  assert.equal(await frame.locator('#score').textContent(),'—');
  await frame.locator('#analyze').click();
  await waitLine(frame,history[42].after);
  await frame.locator('#game').selectOption('berserk');
  const start=new Chess().fen();
  await waitLine(frame,start);
  await frame.locator('#analyze').click();
  const observations=await frame.locator('body').evaluate(()=>({stale:window.staleAnalysis,clears:window.analysisClears}));
  assert.deepEqual(observations.stale,[]);
  assert(observations.clears.length>=4);
  for(const clear of observations.clears)assert.deepEqual(clear,{score:'—',fen:null});
  assert.equal(report.requests.length-requestsAtLoad,0,'no network requests after Analyze page load');
  report.networkRequestsAfterLoad=report.requests.slice(requestsAtLoad);
  report.observations=observations;
  await frame.locator('#destination').click();
  await frame.locator('rungine-viewer [data-ply="0"]').waitFor();
  assert.equal(await frame.locator('#game').inputValue(),'berserk');
  assert.equal(page.url(),origin+'/parent.html');
  report.checks.push({name:'return-to-game',game:'berserk',ply:0});
  const video=page.video();
  await context.close();await video.saveAs(resolve(output,'analyze.webm'));
  report.video='analyze.webm';

  const id = 'Berserk 12-00-black';
  const corpus = await readFile('web/games/ngn-screen-2026-10-19/games.pgn', 'utf8');
  const screenPgn = corpus.split(/(?=^\[Event )/m).find(pgn => pgn.includes(`[GameId "${id}"]`)).trim();
  const screenGame = new Chess();
  screenGame.loadPgn(screenPgn);
  const screenHistory = screenGame.history({verbose: true});
  for (const width of [390, 1440]) await galleryJourney(width, id, screenPgn, screenHistory);
 } else {
  const long=await readFile('web/viewer/tests/fixtures/long.pgn','utf8');
  const chess=new Chess();chess.loadPgn(long);const moves=chess.history();
  const headers=long.split('\n\n')[0]+'\n\n';
  for(const theme of ['light','dark'])for(const width of [390,1440]) {
    const height=Math.round(width*10/16);
    const context=await browser.newContext({viewport:{width,height},colorScheme:theme});
    const page=await context.newPage();const {frame,clickedAt}=await open(page);
    const fen=await frame.locator('rungine-viewer [data-fen]').getAttribute('data-fen');
    await waitLine(frame,fen);
    const dimensions=await bounds(frame,width,height);
    assert.equal(dimensions.color,theme==='dark'?'rgb(23, 25, 30)':'rgb(250, 250, 246)');
    let file=`frame-${width}-${theme}.png`;
    await page.screenshot({path:resolve(output,file)});report.screenshots.push(file);
    await frame.locator('#analyze').click();
    for(const count of [0,1,8,24,25]) {
      const notation=moves.slice(0,count).map((move,i)=>`${i%2===0?Math.floor(i/2)+1+'. ':''}${move}`).join(' ');
      await frame.locator('rungine-viewer').evaluate((viewer,pgn)=>{viewer.pgn=pgn;viewer.ply=0;},headers+notation+' *');
      await frame.locator(`rungine-viewer .count`).filter({hasText:`0 / ${count}`}).waitFor();
      assert.match(await frame.locator('rungine-viewer header').innerText(),/White participant with a very long engine build name/);
      const shown=await frame.locator('rungine-viewer .moves button:not(.more)').count();
      assert.equal(shown,count===0?1:Math.min(24,count));
      if(count>24)assert.equal(await frame.locator('rungine-viewer .moves .more').innerText(),'+1 more');
      await bounds(frame,width,height);
      file=`analyze-${width}-${theme}-moves-${count}.png`;
      await page.screenshot({path:resolve(output,file)});report.screenshots.push(file);
      report.checks.push({width,height,theme,moves:count,visible:shown});
    }
    await context.close();
  }
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.consoleErrors,[]);
 assert.deepEqual(report.dialogs,[]);assert.deepEqual(report.http404s,[]);
 assert(report.requests.every(url => new URL(url).origin === origin), 'requests stay on loopback');
 await writeFile(resolve(output,layout?'home-layout.json':'home-engine.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
} finally {await browser?.close();await new Promise(done=>server.close(done));}
