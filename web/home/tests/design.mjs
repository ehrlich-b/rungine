// Exercise the actual self-contained pages inside the Desk's opaque-origin frame.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { Chess } from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require = createRequire(new URL('../../../frontend/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const output=resolve('../evidence/redesign'); await mkdir(output,{recursive:true});
assert((await readFile('web/viewer/rungine-viewer.js')).length<200_000);
assert((await readFile('web/home/dist/index.html')).length<=1_200_000);
assert((await readFile('web/home/dist/analyze.html')).length<=7_000_000);
const pages=new Map(await Promise.all(['index.html','analyze.html'].map(async n=>[n,await readFile('web/home/dist/'+n)])));
const server=createServer((req,res)=>{
  res.setHeader('Content-Type','text/html'); res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff');
  if(req.url==='/parent.html') res.end('<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts allow-popups" src="/index.html#game=black-marlin&ply=40"></iframe>');
  else if(pages.has(req.url.slice(1))) res.end(pages.get(req.url.slice(1)));
  else {res.statusCode=404;res.end('Missing');}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin=`http://127.0.0.1:${server.address().port}`;
const report={errors:[],dialogs:[],externalRequests:[],oraclePlies:{},cases:[],checks:{}};
const browser=await chromium.launch({headless:true});
const frameOf=page=>page.frameLocator('iframe');
function watch(page){page.on('pageerror',e=>report.errors.push(String(e)));page.on('dialog',d=>{report.dialogs.push(d.type());d.dismiss();});page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.externalRequests.push(r.url());});}
const norm=fen=>{const f=fen.split(' ');f[3]='-';return f.join(' ')};
try {
 for(const [width,height] of [[1440,900],[390,844],[390,244]]) for(const theme of ['light','dark']) for(const mode of ['replay','analysis']){
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme}); const page=await context.newPage();watch(page);
  await page.goto(origin+'/parent.html');const frame=frameOf(page);await frame.locator('rungine-viewer [data-ply="40"]').waitFor();
  assert.equal(await frame.locator('body').evaluate(()=>self.origin),'null');
  if(mode==='analysis'){await frame.locator('#destination').click();await frame.locator('#engine[data-fen]').waitFor({timeout:10000});}
  const board=await frame.locator('rungine-viewer .grid').boundingBox();
  const minimum=mode==='replay'?({1440:560,844:320,244:150}[width===1440?1440:height]):({1440:560,844:300,244:120}[width===1440?1440:height]);
  assert(board.width>=minimum && board.height>=minimum,`${mode} ${width}x${height} board ${JSON.stringify(board)} < ${minimum}`);
  const bounds=await frame.locator('body').evaluate(el=>({width:el.scrollWidth,height:el.scrollHeight}));assert(bounds.width<=width&&bounds.height<=height,JSON.stringify(bounds));
  for(const sel of ['rungine-viewer .result','rungine-viewer nav','rungine-viewer .moves .current','rungine-viewer .timeline']){const box=await frame.locator(sel).boundingBox();assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${sel}: ${JSON.stringify(box)}`);}
  const viewerBox=await frame.locator('rungine-viewer').boundingBox();const scoreBox=await frame.locator('rungine-viewer .score-label').boundingBox();
  assert(scoreBox&&viewerBox&&scoreBox.y>=viewerBox.y&&scoreBox.y+scoreBox.height<=viewerBox.y+viewerBox.height,`Game score clipped: ${JSON.stringify({scoreBox,viewerBox})}`);
  const screenshot=`${mode}-${width}x${height}-${theme}.png`;await page.screenshot({path:resolve(output,screenshot)});report.cases.push({width,height,theme,mode,board:board.width,screenshot,passed:true});await context.close();
 }
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const page=await context.newPage();await context.addInitScript(() => { const animate=Element.prototype.animate; window.animationCalls=0; Element.prototype.animate=function(...args) { window.animationCalls++; return animate.apply(this,args); }; });watch(page);await page.goto(origin+'/parent.html');const frame=frameOf(page);const viewer=frame.locator('rungine-viewer');await viewer.locator('[data-ply="40"]').waitFor();
 for(const [id,path,expected] of [['black-marlin','web/examples/ngn/ngn-vs-black-marlin.pgn',97],['berserk','web/examples/ngn/ngn-vs-berserk.pgn',153]]){
  const oracle=JSON.parse(execFileSync('go',['run','./web/viewer/tests/oracle',path],{encoding:'utf8',env:{...process.env,GOFLAGS:'-p=2'}}));assert.equal(oracle.positions.length-1,expected);
  await frame.locator('#game').selectOption(id);for(let ply=0;ply<=expected;ply++){await viewer.evaluate((el,p)=>el.ply=p,ply);await viewer.locator(`[data-ply="${ply}"]`).waitFor();assert.equal(norm(await viewer.locator('[data-fen]').getAttribute('data-fen')),norm(oracle.positions[ply]),`${id} ${ply}`);}report.oraclePlies[id]=expected;
 }
 await viewer.getByRole('button',{name:'Play',exact:true}).press('Home');assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'),'0');await viewer.getByRole('button',{name:'Play',exact:true}).press('ArrowRight');assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'),'1');report.checks.keyboard=true;
 await viewer.locator('.moves button:not(.more)').first().click();assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'),'1');report.checks.pointer=true;
 await viewer.locator('#seek').fill('4');assert.equal(await viewer.locator('[data-ply]').getAttribute('data-ply'),'4');await viewer.getByRole('button',{name:'Play',exact:true}).click();await viewer.locator('[data-ply="5"]').waitFor();assert.equal(await viewer.locator('#seek').inputValue(),'5');await viewer.getByRole('button',{name:'Pause',exact:true}).click();report.checks.sliderPlaybackSync=true;
 await frame.locator('#game').selectOption('black-marlin');await viewer.locator('[data-ply="0"]').waitFor();report.checks.gameSwitch=true;
 await viewer.evaluate(el=>el.pgn='');await viewer.getByText('No game loaded.').waitFor();report.checks.empty=true;
 await viewer.evaluate(el=>el.pgn='not a valid game');await viewer.getByRole('alert').waitFor();report.checks.error=true;
 // Delay an actual source response so the loading state can be observed.
 await page.route('**/slow.pgn',async route=>{await new Promise(r=>setTimeout(r,500));await route.fulfill({status:200,body:'[Result "*"]\n\n1. e4 *'});});
 await viewer.evaluate(el=>el.setAttribute('src','/slow.pgn'));await viewer.getByText('Loading game…').waitFor();report.checks.loading=true;await viewer.locator('[data-ply="0"]').waitFor();await viewer.evaluate(el=>el.removeAttribute('src'));
 const long=await readFile('web/viewer/tests/fixtures/long.pgn','utf8');const chess=new Chess();chess.loadPgn(long);const moves=chess.history();const headers=long.split('\n\n')[0]+'\n\n';
 for(const count of [0,1,8,24,25]){const notation=moves.slice(0,count).map((m,i)=>`${i%2===0?Math.floor(i/2)+1+'. ':''}${m}`).join(' ');await viewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0},headers+notation+' *');await viewer.locator('.count').filter({hasText:`0 / ${count}`}).waitFor();assert.match(await viewer.locator('header').innerText(),/White participant with a very long engine build name/);assert.equal(await viewer.locator('.moves button:not(.more)').count(),count===0?1:Math.min(count,24));if(count===25)assert.equal(await viewer.locator('.more').innerText(),'+1 more');await page.screenshot({path:resolve(output,`replay-1440x900-${count}-long-names.png`)});}report.checks.longNames=true;report.checks.moveLimits=true;
 // Long names must not enlarge the compact grid or clip the selected move and controls.
 for(const height of [844,244]){
  const phone=await browser.newContext({viewport:{width:390,height}});const phonePage=await phone.newPage();watch(phonePage);
  await phonePage.goto(origin+'/parent.html');const phoneViewer=frameOf(phonePage).locator('rungine-viewer');await phoneViewer.locator('[data-ply="40"]').waitFor();
  for(const count of [0,1,8,24,25]){
   const notation=moves.slice(0,count).map((m,i)=>`${i%2===0?Math.floor(i/2)+1+'. ':''}${m}`).join(' ');
   await phoneViewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0},headers+notation+' *');
   await phoneViewer.locator('.count').filter({hasText:`0 / ${count}`}).waitFor();
   if(count){await phoneViewer.getByRole('button',{name:'Last move',exact:true}).click();await phoneViewer.locator(`[data-ply="${count}"]`).waitFor();}
   assert.match(await phoneViewer.locator('header div').getAttribute('title'),/White participant with a very long engine build name.*Black participant with a very long engine build name/);
   const selectors=['.grid','.result','nav','.timeline',...(count?['.moves .current']:[])];
   for(const selector of selectors){const box=await phoneViewer.locator(selector).boundingBox();assert(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=391&&box.y+box.height<=height+1,`long names ${height} ${count} ${selector}: ${JSON.stringify(box)}`);}
   const board=await phoneViewer.locator('.grid').boundingBox();assert(board.width>=(height===844?320:150),`long names ${height} ${count} board: ${board.width}`);
   if(count===8)await phonePage.screenshot({path:resolve(output,`replay-390x${height}-long-names.png`)});
   else await phonePage.screenshot({path:resolve(output,`replay-390x${height}-${count}-long-names.png`)});
  }
  await phone.close();
 }
 report.checks.longNamePhoneBounds=true;
 // The public setter must preserve the phone board minimum for real annotations,
 // including the evaluation bar, inside the same opaque-origin home frame.
 const annotatedDemo=await readFile('web/examples/demo/game.pgn','utf8');
 const riverOracle=new Chess();riverOracle.loadPgn(annotatedDemo);const riverHistory=riverOracle.history({verbose:true});
 for(const height of [844,244]) for(const theme of ['light','dark']) {
  const phone=await browser.newContext({viewport:{width:390,height},colorScheme:theme});const phonePage=await phone.newPage();watch(phonePage);
  await phonePage.goto(origin+'/parent.html');const phoneFrame=frameOf(phonePage);const phoneViewer=phoneFrame.locator('rungine-viewer');await phoneViewer.locator('[data-ply="40"]').waitFor();
  await phoneViewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0},annotatedDemo);
  await phoneViewer.locator('.evaluation').waitFor();await phoneViewer.getByRole('button',{name:'Last move',exact:true}).click();
  const board=await phoneViewer.locator('.grid').boundingBox();const minimum=height===844?320:150;
  assert(board && Math.abs(board.width-board.height)<1 && board.width>=minimum,`annotated ${height} ${theme} board: ${JSON.stringify(board)}`);
  for(const selector of ['.grid','.evaluation','.result','nav','.timeline','.moves .current']) {const box=await phoneViewer.locator(selector).boundingBox();assert(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=391&&box.y+box.height<=height+1,`annotated ${height} ${theme} ${selector}: ${JSON.stringify(box)}`);}
  await phoneViewer.locator('.graph').waitFor();
  const riverBox=await phoneViewer.locator('#seek').boundingBox();
  const touch=await phonePage.context().newCDPSession(phonePage);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:riverBox.x+riverBox.width*.15,y:riverBox.y+riverBox.height/2}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:riverBox.x+riverBox.width*.8,y:riverBox.y+riverBox.height/2}]});
  const livePly=Number(await phoneViewer.locator('[data-ply]').getAttribute('data-ply'));
  assert(livePly>12,'touch river scrubs the board before release');
  assert.equal(norm(await phoneViewer.locator('[data-fen]').getAttribute('data-fen')),norm(riverHistory[livePly-1].after),'river FEN oracle');
  const actualPieces=await phoneViewer.locator('[data-square] .piece').evaluateAll(pieces=>Object.fromEntries(pieces.map(p=>[p.closest('[data-square]').dataset.square,p.getAttribute('aria-label')])));
  const expectedPieces=Object.fromEntries(new Chess(riverHistory[livePly-1].after).board().flat().filter(Boolean).map(p=>[p.square,p.color==='w'?p.type.toUpperCase():p.type]));
  assert.deepEqual(actualPieces,expectedPieces,'river visible board oracle');
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert(Number(await phoneViewer.locator('[data-ply]').getAttribute('data-ply'))>12,'touch river scrubs the board live');
  await touch.detach();
  const bounds=await phoneFrame.locator('body').evaluate(el=>({width:el.scrollWidth,height:el.scrollHeight}));assert(bounds.width<=390&&bounds.height<=height,JSON.stringify(bounds));
  await phone.close();
 }
 report.checks.annotatedPhoneBounds=true;report.checks.touchRiver=true;report.checks.riverPositionOracle=true;
 await viewer.evaluate(el=>el.pgn='[Result "*"]\n\n1. e4 {[%eval 0.45] [%clk 0:04:59]} *');await viewer.getByRole('button',{name:'Last move',exact:true}).click();assert.equal(await viewer.locator('[data-clock="w"]').textContent(),'0:04:59');assert.equal(await viewer.locator('[data-eval]').textContent(),'+0.45');report.checks.annotationsPresent=true;
 await viewer.evaluate(el=>el.pgn='[Result "*"]\n\n1. e4 *');await viewer.getByRole('button',{name:'Last move',exact:true}).click();assert.equal(await viewer.locator('[data-clock]').count(),0);assert.equal(await viewer.locator('.graph').count(),0);report.checks.annotationsAbsent=true;
 assert.equal(await frame.locator('body').evaluate(()=>window.animationCalls),0);assert.equal(await viewer.evaluate(el=>el.shadowRoot.getAnimations().length),0);report.checks.reducedMotion=true;
 await context.close();assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);assert.deepEqual(report.externalRequests,[]);
 await writeFile(resolve(output,'journey.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
} finally {await browser.close();await new Promise(done=>server.close(done));}
