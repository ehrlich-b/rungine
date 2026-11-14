import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {gunzipSync} from "node:zlib";
import {compareSummary,readSummary} from "./summary.mjs";
const require=createRequire(new URL("../../../frontend/package.json",import.meta.url));
const {chromium}=require("@playwright/test");
const {Chess}=require("chess.js");
const output=resolve("../evidence");await mkdir(output,{recursive:true});
const pages=new Map(await Promise.all(["index.html","analyze.html"].map(async n=>[n,await readFile("web/home/dist/"+n,"utf8")])));
const index=JSON.parse(await readFile("web/games/ngn-screen-2026-10-19/index.json","utf8"));
const texts=(await readFile("web/games/ngn-screen-2026-10-19/games.pgn","utf8")).split(/(?=^\[Event )/m).map(s=>s.trim()).filter(Boolean);
const galleryAsset=await readFile('web/home/dist/gallery.js','utf8');
const corpus=JSON.parse(gunzipSync(Buffer.from(JSON.parse(galleryAsset.slice('window.ngnGalleryData='.length).trim().replace(/;$/, '')),'base64')));
for(const html of pages.values()){
 const encoded=html.match(/<script id="gallery-data" type="application\/octet-stream">([^<]+)<\/script>/)[1];
 const data=JSON.parse(gunzipSync(Buffer.from(encoded,"base64")));
 assert.equal(data.games.length,320);
 for(const [i,g] of data.games.entries()){assert.equal(g.id,index[i].id);assert.equal(g.pgn ?? corpus.games[i].pgn,texts[i]);assert.equal(g.result,index[i].result);}
}
const server=createServer((req,res)=>{
 if(req.url==='/gallery.js'){res.setHeader('Content-Type','text/javascript');res.end(galleryAsset);return;}
 res.setHeader("Content-Type","text/html");
 if(req.url==="/parent")res.end(`<link rel="icon" href="data:,"><style>html,body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts allow-popups" src="/analyze.html#game=Berserk+12-00-black&ply=10"></iframe>`);
 else {const html=pages.get(req.url.split("?")[0].slice(1));res.statusCode=html?200:404;res.end(html||"Missing");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin=`http://127.0.0.1:${server.address().port}`;
const report={games:320,pgnBytesPreserved:true,errors:[],dialogs:[],external:[],cases:[]};
const browser=await chromium.launch({headless:true});
try{
 // Replay loads annotated games from its companion script even in an opaque frame.
 const replay=await browser.newPage();
 replay.on('pageerror',e=>report.errors.push(String(e)));
 await replay.goto(origin+'/parent');
 const replayFrame=replay.frameLocator('iframe');
 await replayFrame.locator('body').evaluate(()=>location.href='index.html#game=Berserk+12-00-black&ply=10');
 const replayViewer=replayFrame.locator('rungine-viewer');
 await replayViewer.locator('[data-ply="10"]').waitFor();
 assert.equal(await replayFrame.locator('body').evaluate(()=>self.origin),'null');
 assert.equal(await replayFrame.locator('body').evaluate(()=>window.gallery.games.length),320);
 const replayChess=new Chess();replayChess.loadPgn(texts[index.findIndex(g=>g.id==='Berserk 12-00-black')]);
 assert.equal(await replayViewer.locator('[data-fen]').getAttribute('data-fen'),replayChess.history({verbose:true})[9].after);
 // Selecting a second game uses the same loaded corpus and preserves every annotation.
 const replayId=index[0].id;
 await replayFrame.locator('#game').selectOption(replayId);
 await replayViewer.locator('[data-ply="0"]').waitFor();
 assert.equal(await replayViewer.evaluate(el=>el.pgn),texts[0]);
 await replayViewer.getByRole('button',{name:'Next move',exact:true}).click();
 assert.match(await replayFrame.locator('#destination').getAttribute('href'),/ply=1/);
 assert.equal(await replayFrame.locator('script[src="gallery.js"]').count(),1);
 report.replay={opaqueOrigin:true,deepLink:true,annotatedPGNs:true,corpusRequests:1};
 await replay.close();
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce",colorScheme:"light"});
  page.on("pageerror",e=>report.errors.push(String(e)));page.on("dialog",d=>{report.dialogs.push(d.type());d.dismiss()});
  page.on("request",r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith("blob:")&&!r.url().startsWith("data:"))report.external.push(r.url())});
  await page.goto(origin+"/parent");const frame=page.frameLocator("iframe");
  await frame.locator("rungine-viewer [data-ply=\"10\"]").waitFor();
  await frame.locator("#engine[data-fen]").waitFor({timeout:20000});
  const totals=await frame.locator("body").evaluate(()=>window.gallery.totals);compareSummary(totals,320,await readSummary());
  assert.equal(await frame.locator("body").evaluate(()=>self.origin),"null");
  await frame.locator("#analyze").click();
  await frame.locator("#browse").click();assert.equal(await frame.locator(".game").count(),8);assert.equal(await frame.locator("#more").innerText(),"+312 more");
  await frame.locator("#more").click();assert.equal(await frame.locator(".game").count(),16);
  await frame.locator("#result").selectOption("Loss");
  assert.equal(await frame.locator("#count").textContent(),String(Object.values(totals).reduce((n,t)=>n+t.Loss,0)));
  const lossId=await frame.locator(".game").first().getAttribute("data-game-id");
  await frame.locator(".game").first().click();
  const pgn=texts[index.findIndex(g=>g.id===lossId)],chess=new Chess();chess.loadPgn(pgn);const history=chess.history({verbose:true});
  const viewer=frame.locator("rungine-viewer");await viewer.locator("[data-ply=\"0\"]").waitFor();
  for(let i=0;i<10;i++)await viewer.getByRole("button",{name:"Next move",exact:true}).click();
  assert.equal(await viewer.locator("[data-fen]").getAttribute("data-fen"),history[9].after);
  await frame.locator("#analyze").click();await frame.locator("#engine[data-fen]").waitFor({timeout:20000});
  assert.equal(await frame.locator("#engine").getAttribute("data-fen"),history[9].after);
  await frame.locator("#pv span").filter({hasText:/\S/}).waitFor();
  await frame.locator("#analyze").click();assert.match(await frame.locator("#depth").innerText(),/Depth [1-9]/);
  assert.notEqual(await frame.locator("#score").innerText(),"—");
  if(width===390){
    const height=await frame.locator('body').evaluate(()=>document.documentElement.scrollHeight);
    await page.locator('iframe').evaluate((el,height)=>el.style.height=height+'px',height);
  }
  await frame.locator('body').evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:resolve(output,`home-${width}.png`),fullPage:true});
  report.cases.push({width,game:lossId,ply:10,fen:history[9].after,depth:await frame.locator("#depth").innerText(),score:await frame.locator("#score").innerText(),screenshot:`home-${width}.png`,visibleGames:await frame.locator(".game").count()});
  assert.equal(await frame.locator("body").evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  // Bounded gallery volumes use explicit long-name fixtures after the real game capture.
  for(const count of [0,1,8,9]){
    await frame.locator('body').evaluate((body,count)=>{
      const games=window.gallery.games;
      window.galleryFixtureSeed ??= structuredClone(games[0]);
      const seed=window.galleryFixtureSeed;
      games.splice(0,games.length,...Array.from({length:count},(_,i)=>({...seed,id:`fixture-${i}-white`,label:`Long opponent engine development build ${i+1}`})));
      document.querySelector('#result').value='';
      document.querySelector('#result').dispatchEvent(new Event('change'));
    },count);
    assert.equal(await frame.locator('.game').count(),Math.min(count,8),JSON.stringify(await frame.locator('body').evaluate(()=>({games:window.gallery.games,count:document.querySelector('#count').textContent,filters:[...document.querySelectorAll('.filters select')].map(s=>s.value)}))));
    if(count===9)assert.equal(await frame.locator('#more').innerText(),'+1 more');
    if(count)assert.match(await frame.locator('.game').first().innerText(),/Long opponent engine development build/);
    await page.screenshot({path:resolve(output,`gallery-${width}-${count}.png`),fullPage:true});
  }
  await page.close();
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.dialogs,[]);assert.deepEqual(report.external,[]);
 await writeFile(resolve(output,"gallery.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
