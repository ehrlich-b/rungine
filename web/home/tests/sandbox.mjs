// --pack is viewer-only; it never builds or starts an engine.
if (process.argv.includes('--pack')) {
  await import('./pack-sandbox.mjs');
  process.exit(0);
}
// Real NGN, no service or engine mocks, in the desk's opaque-origin frame.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { Chess } from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const layout = process.argv.includes('--layout');
const output = resolve(process.env.HOME_EVIDENCE || '../evidence');
assert(!output.startsWith(process.cwd() + '/'), 'evidence belongs outside checkout');
await mkdir(output, {recursive:true});
const scratch = resolve('../scratch/video');
await mkdir(scratch, {recursive:true});
const pages = new Map(await Promise.all(['index.html','analyze.html'].map(async name => [name,await readFile('web/home/dist/'+name)])));
const sandbox = 'allow-scripts allow-popups';
const server = createServer((request,response) => {
  response.setHeader('Content-Type','text/html');
  response.setHeader('Cache-Control','no-store');
  response.setHeader('X-Content-Type-Options','nosniff');
  if (request.url === '/parent.html') response.end(`<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style><iframe sandbox="${sandbox}" src="/index.html#game=black-marlin&ply=40"></iframe>`);
  else if (pages.has(request.url.slice(1))) response.end(pages.get(request.url.slice(1)));
  else { response.statusCode=404; response.end('Missing'); }
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true});
const report = {sandbox,chromium:browser.version(),errors:[],dialogs:[],requests:[],checks:[],screenshots:[]};
function watch(page) {
  page.on('pageerror',error=>report.errors.push(String(error)));
  page.on('console',message=>{if(message.type()==='error')report.errors.push(message.text());});
  page.on('dialog',dialog=>{report.dialogs.push(dialog.type());dialog.dismiss();});
  page.on('request',request=>{if(/^https?:/.test(request.url()))report.requests.push(request.url());});
}
const frameOf = page => page.frameLocator('iframe');
async function open(page) {
  watch(page);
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
    return {fen:engine.dataset.fen,boardFen:board.dataset.fen,analysisFen:board.dataset.analysisFen,score:document.querySelector('#score').textContent,pv:document.querySelector('#pv').textContent,preview:viewer.shadowRoot.querySelector('[data-ghost]')?.dataset.ghost};
  });
  assert.equal(result.fen,fen); assert.equal(result.boardFen,fen); assert.equal(result.analysisFen,fen);
  assert.match(result.score,/^[+−]\d+\.\d\d$|^−?M\d+$/);
  assert(result.pv.length>0); assert(result.preview?.startsWith(fen), 'PV preview belongs to the shown position');
  return result;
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
 if (!layout) {
  const context=await browser.newContext({viewport:{width:960,height:600},recordVideo:{dir:scratch,size:{width:960,height:600}}});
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
    window.analysisObservations={stale:[],clears:[]};
    const viewer=document.querySelector('rungine-viewer');
    const observe=()=>{
      const board=viewer.shadowRoot.querySelector('[data-fen]');
      const shown=document.querySelector('#engine').dataset.fen;
      if(shown && (shown!==board.dataset.fen || shown!==board.dataset.analysisFen))window.analysisObservations.stale.push({shown,board:board.dataset.fen,analysis:board.dataset.analysisFen});
      const preview=viewer.shadowRoot.querySelector('[data-ghost]')?.dataset.ghost;
      if(preview && !preview.startsWith(board.dataset.fen))window.analysisObservations.stale.push({preview,board:board.dataset.fen});
    };
    new MutationObserver(observe).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});
    new MutationObserver(observe).observe(viewer.shadowRoot,{subtree:true,childList:true,attributes:true,characterData:true});
    viewer.addEventListener('rungine-position',()=>{
      window.analysisObservations.clears.push({score:document.querySelector('#score').textContent,fen:document.querySelector('#engine').dataset.fen||null});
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
  // Cold restarts, stop during initialization and game switches cancel old jobs.
  await frame.locator('#analyze').click();
  await frame.locator('#analyze').click();
  await page.waitForTimeout(100);
  assert.equal(await frame.locator('#score').textContent(),'—');
  await frame.locator('#analyze').click();
  await waitLine(frame,history[42].after);
  await frame.locator('#game').selectOption('berserk');
  const start=new Chess().fen();
  await waitLine(frame,start);
  await frame.locator('#analyze').click();
  const observations=await frame.locator('body').evaluate(()=>window.analysisObservations);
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
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);
 await writeFile(resolve(output,layout?'home-layout.json':'home-engine.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
} finally {await browser.close();await new Promise(done=>server.close(done));}
