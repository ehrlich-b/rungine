import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {Chess} from '../../../frontend/node_modules/chess.js/dist/esm/chess.js';
const require=createRequire(new URL('../../../frontend/package.json',import.meta.url));
const {chromium}=require('@playwright/test');
const out=resolve('../evidence/motion');await mkdir(out,{recursive:true});
const pages=new Map(await Promise.all(['index.html','analyze.html'].map(async n=>['/'+n,await readFile('web/home/dist/'+n)])));
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(pages.get(req.url.split('#')[0])??'Missing');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true});const report={errors:[],dialogs:[],externalRequests:[],checks:{}};
const fixture=await readFile('web/viewer/tests/fixtures/river-engine.pgn','utf8');const chess=new Chess();chess.loadPgn(fixture);const history=chess.history({verbose:true});
const watch=p=>{p.on('pageerror',e=>report.errors.push(String(e)));p.on('dialog',d=>{report.dialogs.push(d.type());d.dismiss();});p.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.externalRequests.push(r.url());});};
try{
 const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();watch(page);await page.goto(origin+'/index.html');const viewer=page.locator('rungine-viewer');await viewer.locator('[data-ply]').waitFor();
 await viewer.evaluate((el,pgn)=>{el.pgn=pgn;el.ply=0},fixture);await viewer.locator('.graph').waitFor();
 assert.equal(await viewer.locator('.point').count(),97);assert(await viewer.locator('.swing').count()>0);report.checks.realScoresAndSwings=true;
 const frameTimes=async action=>{
  await page.evaluate(()=>{window.times=[];window.lastFrame=performance.now();window.measure=true;const tick=t=>{if(!window.measure)return;window.times.push(t-window.lastFrame);window.lastFrame=t;requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  await action();const times=await page.evaluate(()=>{window.measure=false;return window.times.slice(2)});const sorted=times.toSorted((a,b)=>a-b);const p95=sorted[Math.floor(sorted.length*.95)];assert(times.length>=100);assert(p95<20,`p95 ${p95}ms`);return{frames:times.length,p95Ms:p95,maxMs:Math.max(...times)};
 };
 report.playback=await frameTimes(async()=>{await viewer.getByRole('button',{name:'Play',exact:true}).click();await page.waitForTimeout(2400);await viewer.getByRole('button',{name:'Pause',exact:true}).click()});
 const box=await viewer.locator('#seek').boundingBox();report.scrubbing=await frameTimes(async()=>{await page.mouse.move(box.x+10,box.y+box.height/2);await page.mouse.down();for(let i=0;i<120;i++){await page.mouse.move(box.x+8+(box.width-16)*(Math.sin(i/15)+1)/2,box.y+box.height/2);await page.waitForTimeout(18)}await page.mouse.up()});
 const seek=async ply=>{await viewer.evaluate((el,n)=>el.ply=n,ply);await viewer.locator(`[data-ply="${ply}"]`).waitFor()};
 await seek(0);await seek(50);assert.equal(await viewer.evaluate(el=>el.shadowRoot.getAnimations({subtree:true}).filter(a=>a.effect.target.classList.contains('piece')).length),0);report.checks.longSeekNoQueue=true;
 // An actual capture glides the arriving piece and contracts the victim.
 const capture=history.findIndex(m=>m.captured)+1;await seek(capture-1);await page.waitForTimeout(300);await seek(capture);
 const captureAnimations=await viewer.evaluate(el=>el.shadowRoot.getAnimations({subtree:true}).map(a=>({target:a.effect.target.className,frames:a.effect.getKeyframes()})));
 assert(captureAnimations.some(a=>String(a.target).includes('capture')));assert(captureAnimations.some(a=>a.frames.some(f=>String(f.transform).includes('translate('))));report.checks.captureGlide=true;
 const check=history.findIndex(m=>m.san.includes('+')||m.san.includes('#'))+1;await seek(check);assert(await viewer.locator('.square.check').count());report.checks.checkPulse=true;
 await page.goto(origin+'/analyze.html#game=black-marlin&ply=40');await page.locator('#engine[data-fen]').waitFor({timeout:15000});await viewer.locator('[data-ghost]').waitFor();const before=await viewer.locator('[data-fen]').getAttribute('data-fen');
 const ghostA=await viewer.locator('[data-ghost]').getAttribute('data-ghost');await page.waitForTimeout(1000);assert.notEqual(await viewer.locator('[data-ghost]').getAttribute('data-ghost'),ghostA);report.checks.pvPlays=true;
 await page.locator('#analyze').click();assert.equal(await viewer.locator('[data-ghost]').count(),0);await page.locator('#pv').hover();await viewer.locator('[data-ghost]').waitFor();report.checks.hoverPreview=true;
 await viewer.getByRole('button',{name:'Next move',exact:true}).click();assert.equal(await viewer.locator('[data-analysis-fen]').count(),0);assert.equal(await viewer.locator('[data-ghost]').count(),0);assert.equal(await page.locator('#engine[data-fen]').count(),0);
 await viewer.evaluate((el,fen)=>el.analysis={fen,depth:1,cp:20,mate:null,pv:['e2e4'],san:['e4']},before);assert.equal(await viewer.locator('[data-analysis-fen]').count(),0);report.checks.staleResultRejected=true;
 await context.close();
 const reduced=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const rp=await reduced.newPage();watch(rp);await rp.goto(origin+'/analyze.html');const rv=rp.locator('rungine-viewer');await rp.locator('#engine[data-fen]').waitFor({timeout:15000});assert.equal(await rv.locator('[data-ghost]').count(),0);await rv.getByRole('button',{name:'Next move',exact:true}).click();assert.equal(await rv.evaluate(el=>el.shadowRoot.getAnimations({subtree:true}).length),0);await reduced.close();report.checks.reducedMotion=true;
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);assert.deepEqual(report.externalRequests,[]);
 await writeFile(resolve(out,'checks.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
